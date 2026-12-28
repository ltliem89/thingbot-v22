#include "robot_logic.h"

enum { CHUTE, CLAW, GATE, ARM, PAWL };
enum { IDLE, OPENING, HOLDING, RETURNING };
typedef struct { float offset, sign, low, high, speed; } Calibration;
static const Calibration cal[5] = CALIBRATION;
static const int levels[] = LEVELS;
typedef struct {
    Output out;
    Pad pad;
    uint32_t boot, tick, good, center, start, reverse, release, hold, moved, still;
    int centered, started, expired, reversing, releasing, cycle, active[2];
    int level, owner;
    float pos[5], goal[5];
} Robot;
static Robot r;

Link robot_check(const uint8_t raw[9]) {
    int i;
    for (i=0;i<9 && raw[i]==255;i++) {}
    if (i==9) return NO_RECEIVER;
    if (raw[1]!=0x73 && raw[1]!=0x79) return WRONG_MODE;
    return raw[2]==0x5a ? VALID : BAD_FRAME;
}

static float mag(float x) { return x<0 ? -x : x; }
static float limit(float x,float lo,float hi) { return x<lo ? lo : x>hi ? hi : x; }
static float approach(float x,float goal,float step) {
    if (mag(goal-x)<=step) return goal;
    return x+(goal>x ? step : -step);
}
static const Output *result(void) {
    int i;
    for (i=0;i<5;i++)
        r.out.angle[i]=limit(cal[i].offset+cal[i].sign*r.pos[i],cal[i].low,cal[i].high);
    return &r.out;
}
void robot_init(uint32_t now) {
    const int home[]={FOLDED,GRIP,BLOCK_BALL,ARM_IN,LOCKED};
    int i;
    Robot zero={0};
    r=zero;
    r.boot=r.tick=r.good=r.still=r.moved=now;
    r.out.link=NO_SAMPLE;
    r.level=r.owner=-1;
    for(i=0;i<5;i++) r.goal[i]=r.pos[i]=home[i];
    result();
}
static void stop(void) {
    int i;
    r.out.state=STOP_LATCH;
    for(i=0;i<4;i++) r.out.motor[i]=0;
    for(i=0;i<5;i++) r.goal[i]=r.pos[i];
    r.goal[PAWL]=LOCKED;
    r.goal[GATE]=BLOCK_BALL;
    r.cycle=IDLE;
    r.centered=r.reversing=r.releasing=r.active[0]=r.active[1]=0;
}
static float axis(int v) {
    int x=v-STICK_CENTER;
    return x/(float)(x<0 ? STICK_CENTER : 255-STICK_CENTER);
}
static float stick(int i,float x) {
    r.active[i]=mag(x)>=(r.active[i]?DEAD_OUT:DEAD_IN);
    return r.active[i]?x:0;
}
static float wheel(float old,float x,float dt) {
    x=limit(x,-1,1);
    if (x) x=x*(1-MIN_PWM)+(x>0?MIN_PWM:-MIN_PWM);
    if (old*x<0) x=0;
    return approach(old,x,dt*(mag(x)>mag(old)?ACCEL:BRAKE));
}
/* Chỉ một MG996R thay đổi góc. Chờ ổn định trước khi giao tải. */
static int settled(uint32_t now) { return now-r.moved>=SETTLE_MS; }
static void move_servos(uint32_t now,float dt) {
    int i, heavy=-1;
    if(r.pos[PAWL]!=r.goal[PAWL]) heavy=PAWL;
    else if(r.pos[CHUTE]!=r.goal[CHUTE]) heavy=CHUTE;
    else if(r.pos[ARM]!=r.goal[ARM]) heavy=ARM;
    for(i=0;i<5;i++) {
        if(r.pos[i]==r.goal[i]) continue;
        if(i!=CLAW && i!=GATE) {
            if(i!=heavy || (r.owner!=i && !settled(now))) continue;
            r.owner=i;
            r.moved=now;
        }
        r.pos[i]=approach(r.pos[i],r.goal[i],cal[i].speed*dt);
    }
}
static void feed(uint32_t now,int request) {
    if(r.cycle==IDLE && request && r.level>=0 &&
       r.pos[CHUTE]==levels[r.level] && r.goal[CHUTE]==r.pos[CHUTE] &&
       settled(now) && r.pos[GATE]==BLOCK_BALL) {
        r.cycle=OPENING;
        r.goal[GATE]=DROP_BALL;
    } else if(r.cycle==OPENING && r.pos[GATE]==DROP_BALL) {
        r.cycle=HOLDING;
        r.hold=now;
    } else if(r.cycle==HOLDING && now-r.hold>=HOLD_BALL_MS) {
        r.cycle=RETURNING;
        r.hold=now;
        r.goal[GATE]=BLOCK_BALL;
    } else if(r.cycle==RETURNING && r.pos[GATE]==BLOCK_BALL &&
              now-r.hold>=CLOSE_BALL_MS) r.cycle=IDLE;
}
static void operate(uint32_t now,float dt,unsigned press) {
    unsigned k=r.pad.keys;
    float *m=r.out.motor;
    float f=stick(0,-axis(r.pad.ly)), t=stick(1,axis(r.pad.rx));
    float norm=mag(f)+mag(t);
    float scale=((k&BTN_L1)?SLOW:1.f)/(norm>1?norm:1);
    int i, idle, ready, climb=k&BTN_L2;
    const unsigned directions[]={WEST,NORTH,EAST,SOUTH};
    if(r.cycle!=IDLE) f=t=0;
    m[0]=wheel(m[0],(f+t)*scale*TRIM_LEFT,dt);
    m[1]=wheel(m[1],(f-t)*scale*TRIM_RIGHT,dt);
    if(m[0] || m[1] || f || t) r.still=now;
    idle=now-r.still>=SETTLE_MS;

    if(!(k&BTN_R1) || !(k&CROSS_KEY)) r.reversing=0;
    else if(press&CROSS_KEY) { r.reversing=1; r.reverse=now; }
    if(now-r.reverse>=REVERSE_MS) r.reversing=0;
    m[2]=!(k&BTN_R1)?0:!(k&CROSS_KEY)?INTAKE:r.reversing?-UNJAM:0;
    m[3]=0;
    if(r.cycle==IDLE) {
        if(press&STICK_L) { r.level=-1; r.goal[CHUTE]=FOLDED; }
        else if(!climb) for(i=0;i<4;i++) if((press&directions[i]) && levels[i]!=NO_LEVEL) {
            r.level=i;
            r.goal[CHUTE]=levels[i];
            break;
        }
    }
    /* Tam giác: gập <-> đưa tới. L1 + tam giác: đưa tới <-> cắm.
       Từ tư thế cắm luôn nâng lên trước, không gập thẳng. */
    if(press&TRI) {
        if(r.goal[ARM]==ARM_SEAT) r.goal[ARM]=ARM_UP;
        else if(k&BTN_L1) { if(r.goal[ARM]==ARM_UP) r.goal[ARM]=ARM_SEAT; }
        else r.goal[ARM]=r.goal[ARM]==ARM_UP?ARM_IN:ARM_UP;
    }
    if(press&BOX) r.goal[CLAW]=GRIP;
    else if((press&ROUND_KEY) && r.pos[ARM]==ARM_SEAT && r.goal[ARM]==ARM_SEAT && settled(now))
        r.goal[CLAW]=LET_GO;
    feed(now,idle && (press&BTN_R2));
    ready=CLIMB_ENABLED && climb && idle && !m[2] && r.out.link==VALID &&
          r.pos[CHUTE]==FOLDED && r.goal[CHUTE]==FOLDED && r.pos[ARM]==r.goal[ARM];
    if(ready && (k&STICK_R) && (k&SOUTH) && !(k&NORTH)) {
        if(!r.releasing && r.good==now) { r.releasing=1; r.release=now; }
    } else r.releasing=0;
    /* Cuốn cho cóc hết tải, giữ cuốn đến khi cóc nhả xong rồi mới tắt tời. */
    r.goal[PAWL]=LOCKED;
    if(r.releasing && r.good-r.release>=RELEASE_MS) {
        if(r.good-r.release>=RELEASE_MS+UNLOAD_MS) r.goal[PAWL]=RELEASED;
        if(r.pos[PAWL]!=RELEASED || !settled(now)) m[3]=WINCH;
    }
    if(ready && (k&NORTH) && !(k&SOUTH) && settled(now) && r.pos[PAWL]==LOCKED)
        m[3]=WINCH;
}
const Output *robot_step(uint32_t now,Pad p) {
    uint32_t elapsed=now-r.tick, match=now-r.start;
    float dt=(elapsed>LOSS_MS?LOSS_MS:elapsed)*.001f;
    unsigned press=0;
    int gap=now-r.good>LOSS_MS;
    r.tick=now;
    if(p.link!=NO_SAMPLE) r.out.link=p.link;
    if(r.started) {
        r.out.buzzer=(match-ALERT1<BEEP_MS || match-ALERT2<BEEP_MS);
        if(AUTO_STOP && match>=END_MS) r.expired=1;
    }
    /* Xét khoảng trống trước khi cập nhật mốc gói tốt. */
    if(gap || (p.link!=VALID && p.link!=NO_SAMPLE)) r.centered=0;
    if(gap && r.out.state==ARMED) stop();
    if(p.link==VALID) {
        press=p.keys & ~r.pad.keys;
        r.pad=p;
        r.good=now;
    }
    if(r.out.state==BOOT) {
        if(now-r.boot<BOOT_MS) return result();
        r.out.state=DISARMED;
    }
    if(r.expired || (p.link==VALID && (p.keys&SELECT_KEY))) stop();
    else if(r.out.state!=ARMED && p.link==VALID) {
        if(mag(axis(p.ly))>DEAD_OUT || mag(axis(p.rx))>DEAD_OUT ||
           mag(axis(p.lx))>DEAD_OUT || mag(axis(p.ry))>DEAD_OUT) r.centered=0;
        else if(!r.centered) { r.centered=1; r.center=now; }
        else if((press&START_KEY) && now-r.center>=CENTER_MS &&
                r.pos[PAWL]==LOCKED && r.pos[GATE]==BLOCK_BALL) {
            r.out.state=ARMED;
            if(!r.started) { r.started=1; r.start=now; }
        }
    } else if(r.out.state==ARMED) operate(now,dt,press);
    move_servos(now,dt);
    return result();
}