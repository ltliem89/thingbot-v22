#pragma once
/* [ĐÃ BIẾT] DE-BAI.md, core_generator.ts, ThingBlock_ThingBotExtended.h.
   A,B theo thứ tự M1..M4. Tiến cấp PWM cho B.
   Động cơ nào quay ngược thì đổi chỗ hai số trong cặp của nó. */
#define MOTOR_AB {{2,3},{4,5},{7,6},{1,0}}
#define SERVO_CHANNELS {12,11,10,9,8}
#define BUZZER_CHANNEL 14
#define SDA_QA 8
#define SCL_QA 9
#define PWM_HZ 50
#define OSC_HZ 27000000UL
/* [ĐÃ BIẾT] ps2_generator.ts, PS2X_lib.cpp */
#define PS_CLK 6
#define PS_CMD 2
#define PS_CS 10
#define PS_DAT 7
/* [ĐÃ BIẾT] DE-BAI.md, thời gian tính bằng ms. */
#define BOOT_MS 10000u
#define CENTER_MS 300u
#define LOSS_MS 150u
#define REVERSE_MS 500u
#define RELEASE_MS 1000u
/* [GIẢ ĐỊNH, PHẢI ĐO] Cuốn cho cóc hết tải trước khi S5 gạt nhả. */
#define UNLOAD_MS 500u
#define ALERT1 130000u
#define ALERT2 150000u
#define END_MS 180000u
#ifndef AUTO_STOP
#define AUTO_STOP 0
#endif
#define DEAD_IN .08f
#define DEAD_OUT .06f
#define ACCEL 2.f
#define BRAKE 3.f
#define SLOW .15f
/* Máng S1 theo CHE-TAO-QA9/src/xa_bong.py: góc là độ dốc so với phương ngang,
   dương là chúc xuống, -90 là gập thẳng đứng. */
#define FOLDED (-90)
#define BLOCK_BALL 40
#define DROP_BALL (-40)
/* Tay cờ S4 theo tay_co.py: 0 là nằm ngang ra trước, dương là lên. */
#define ARM_IN 154
#define ARM_UP 6.5f
#define ARM_SEAT (-6.2f)
/* Cóc S5 theo leo_dien.py. */
#define LOCKED 0
#define RELEASED 14.5f
/* Leo còn KHÓA: 0 thì tời M4 và lệnh nhả cóc không chạy.
   Chỉ đặt 1 sau khi thử tải có dây bảo hiểm. */
#ifndef CLIMB_ENABLED
#define CLIMB_ENABLED 0
#endif

/* [MÔ PHỎNG, PHẢI THỬ BÓNG THẬT] Dốc máng có chụp cứng, theo
   CHE-TAO-QA9/NHAP-CHUA-GUI-IN/README.md (khay thu thấp hơn rulo, có vít cữ).
   Đang được kiểm lại, có thể còn đổi.
   Muốn tắt nút của một mức thì đặt mức đó bằng NO_LEVEL. */
#define NO_LEVEL 999
#define SLOPE_FIRE 68      /* ô Chữa Cháy (cam), mũi xe vào trong ô khoảng 100 mm */
#define SLOPE_R1 62        /* hạ máng trước, tiến chậm tới khi vít cữ ở chụp chạm vách Rãnh 2 */
#define SLOPE_R2 36        /* từ chỗ tì của Rãnh 3 lùi khoảng 31 mm */
#define SLOPE_R3 28        /* tiến tới khi hai vít cữ trên khay thu tì chân núi */
/* Trái, lên, phải, xuống ứng với cam, R1, R2, R3. */
#define LEVELS {SLOPE_FIRE,SLOPE_R1,SLOPE_R2,SLOPE_R3}
#define GRIP 55
#define LET_GO 5
/* S1 quét 158 độ (-90 đến 68), gần hết tầm của MG996R 180 độ: servo 10 đến 168.
   S4 quét 160,2 độ: gập 170,1, đưa tới 22,6, cắm 9,9. S5: khóa 90, nhả 75,5.
   Bù và chiều của S4, S5 suy từ bản vẽ, coi servo tăng góc thì quay ngược
   chiều kim đồng hồ khi nhìn vào trục. Phải thử khi chưa lắp tay.
   [GIẢ ĐỊNH, PHẢI ĐO] S1..S5, mỗi hàng là bù, dấu, min, max, độ/giây. */
#define CALIBRATION { {100,1,8,172,75}, {60,1,15,165,120}, \
                      {90,1,30,150,600}, {16.1f,1,8,172,75}, {90,-1,72,94,90} }
/* Theo core_generator.ts: 102..512 đếm ở 50 Hz là 0,5..2,5 ms cho 0..180 độ. */
#define US_MIN 500
#define US_MAX 2500
#define SETTLE_MS 150u
#define INITIAL_MS 1500u
/* Mô phỏng VIEC-4: S3 quét chậm thì dễ nhả hai bóng, nên ra lệnh nhanh bằng
   servo. Mở tổng 0,62 s (quét 0,13 + giữ 0,49), rồi chặn ít nhất 0,72 s. */
#define HOLD_BALL_MS 490u
#define CLOSE_BALL_MS 720u
#define TRIM_LEFT 1.f
#define TRIM_RIGHT 1.f
#define MIN_PWM .12f
#define INTAKE .8f
#define UNJAM .6f
#define WINCH .7f
#define STICK_CENTER 128
#define BEEP_MS 600u
#define CONTROL_MS 5
#define POLL_MS 10
#define WDT_MS 1000
#define PCA_ADDR 0x40
#define I2C_TRIES 3
#define SERIAL_BAUD 115200