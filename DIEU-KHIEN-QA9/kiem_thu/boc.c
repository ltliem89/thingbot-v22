#include "../robot_logic.c"

static const Output *out;
void reset_robot(uint32_t ms) { robot_init(ms); out=&r.out; }
void tick(uint32_t ms,int keys,uint32_t axes,int link) {
    Pad p={(Link)link,(uint16_t)keys,axes,axes>>8,axes>>16,axes>>24};
    out=robot_step(ms,p);
}
double get_value(int i) {
    if(i<4) return out->motor[i];
    if(i<9) return out->angle[i-4];
    if(i==9) return out->state;
    if(i==10) return out->buzzer;
    return out->link;
}
int frame(int mode,int ack) {
    uint8_t data[9]={255,mode,ack,255,255,255,255,255,255};
    return robot_check(data);
}