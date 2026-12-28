#include <Arduino.h>
#include <Wire.h>
#include <PS2X_lib.h>
#include <esp_task_wdt.h>
#include "robot_logic.h"

static PS2X ps2x;
static QueueHandle_t samples;
static const uint8_t ab[4][2]=MOTOR_AB, channels[5]=SERVO_CHANNELS;
static uint16_t previous[16];
static uint32_t powerOn;

// PCA9685: ghi trực tiếp để tắt đồng loạt ngay cả trước khi bật tự tăng địa chỉ.
static bool regWrite(uint8_t reg,uint8_t value) {
    // Nhiễu động cơ có thể làm hỏng một lần truyền, nên thử lại trước khi báo lỗi.
    for(int n=0;n<I2C_TRIES;n++) {
        Wire.beginTransmission(PCA_ADDR);
        Wire.write(reg);
        Wire.write(value);
        if(Wire.endTransmission()==0) return true;
    }
    return false;
}
static void failSafe() {
    regWrite(0xfd,0x10);
    ESP.restart();
    for(;;) {}
}
static void beginPWM() {
    Wire.begin(SDA_QA,SCL_QA);
    if(!regWrite(0xfd,0x10) || !regWrite(0x00,0x30)) failSafe();
    // ALL_LED: xóa cả bit bật liên tục và các bộ đếm cũ trong khi ngủ.
    for(int i=0xfa;i<=0xfc;i++) if(!regWrite(i,0)) failSafe();
    if(!regWrite(0xfe,(OSC_HZ+2048UL*PWM_HZ)/(4096UL*PWM_HZ)-1)
       || !regWrite(0x00,0x20)) failSafe();
    delay(1);
    if(!regWrite(0x00,0xa0)) failSafe();
}
static void pwm(uint8_t channel,uint16_t duty) {
    if(previous[channel]==duty) return;
    uint16_t off=duty?duty:4096;
    bool ok=false;
    for(int n=0;n<I2C_TRIES && !ok;n++) {
        Wire.beginTransmission(PCA_ADDR);
        Wire.write(6+4*channel);
        Wire.write((uint8_t)0);
        Wire.write((uint8_t)0);
        Wire.write((uint8_t)off);
        Wire.write((uint8_t)(off>>8));
        ok=Wire.endTransmission()==0;
    }
    if(!ok) failSafe();
    previous[channel]=duty;
}
static void applyOutput(const Output &o,uint32_t now) {
    for(int i=0;i<4;i++) {
        int forward=o.motor[i]>=0;
        pwm(ab[i][!forward],0);
        pwm(ab[i][forward],(uint16_t)(fabsf(o.motor[i])*4095+.5f));
    }
    // Đưa S5, S1, S4 vào vị trí ban đầu lần lượt, không biết góc khi mất điện.
    for(int i=0;i<5;i++) {
        if(o.state==BOOT && now-powerOn<(i==0?INITIAL_MS:i==3?2*INITIAL_MS:0)) continue;
        float us=US_MIN+(US_MAX-US_MIN)*o.angle[i]/180.f;
        pwm(channels[i],(uint16_t)(us*PWM_HZ*4096/1000000.f+.5f));
    }
    pwm(BUZZER_CHANNEL,o.buzzer?2048:0);
}
// Thư viện có thể thử lại nhiều lần. Vòng chính vẫn canh thời gian mất gói.
static void receiver(void *) {
    ps2x.config_gamepad(PS_CLK, PS_CMD, PS_CS, PS_DAT, false, false);
    for(;;) {
        ps2x.read_gamepad();
        uint8_t raw[9];
        for(int i=0;i<9;i++) raw[i]=ps2x.Analog(i);
        Pad p={robot_check(raw),(uint16_t)~(raw[3]|(raw[4]<<8)),
               raw[PSS_LY],raw[PSS_RX],raw[PSS_LX],raw[PSS_RY]};
        xQueueOverwrite(samples,&p);
        delay(POLL_MS);
    }
}
void setup() {
    beginPWM();
    powerOn=millis();
    robot_init(powerOn);
    Serial.begin(SERIAL_BAUD);
    esp_task_wdt_config_t cfg={};
    cfg.timeout_ms=WDT_MS;
    cfg.trigger_panic=true;
    esp_err_t err=esp_task_wdt_init(&cfg);
    if(err==ESP_ERR_INVALID_STATE) err=esp_task_wdt_reconfigure(&cfg);
    if(err!=ESP_OK || (esp_task_wdt_status(NULL)!=ESP_OK &&
                       esp_task_wdt_add(NULL)!=ESP_OK)) failSafe();
    samples=xQueueCreate(1,sizeof(Pad));
    if(!samples || xTaskCreate(receiver,"PS2",4096,NULL,1,NULL)!=pdPASS) failSafe();
}
void loop() {
    Pad p={NO_SAMPLE,0,0,0,0,0};
    xQueueReceive(samples,&p,0);
    uint32_t now=millis();
    const Output &o=*robot_step(now,p);
    applyOutput(o,now);
    static int state=-1,link=-1;
    static const char *names[]={"BOOT","DISARMED","ARMED","STOP_LATCH"};
    static const char *links[]={"OK","Không có đầu thu (FF)","Sai analog","Gói lỗi","Chờ"};
    if(state!=o.state || link!=o.link) {
        state=o.state;
        link=o.link;
        Serial.printf("%s | PS2 %s\n",names[state],links[link]);
    }
    ESP_ERROR_CHECK(esp_task_wdt_reset());
    delay(CONTROL_MS);
}