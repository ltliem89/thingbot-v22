#pragma once
/* TinyCC đi kèm Bun trên Windows thiếu bộ tiêu đề chuẩn. */
#if defined(__TINYC__) && defined(_WIN32)
typedef unsigned char uint8_t;
typedef unsigned short uint16_t;
typedef unsigned int uint32_t;
#else
#include <stdint.h>
#endif
#include "cau_hinh.h"
#ifdef __cplusplus
extern "C" {
#endif
typedef enum { BOOT, DISARMED, ARMED, STOP_LATCH } State;
typedef enum { VALID, NO_RECEIVER, WRONG_MODE, BAD_FRAME, NO_SAMPLE } Link;
 /* Mặt nạ giống PS2X_lib.h, bit 1 khi bấm. */
enum { SELECT_KEY=1, STICK_L=2, STICK_R=4, START_KEY=8,
       NORTH=16, EAST=32, SOUTH=64, WEST=128, BTN_L2=256, BTN_R2=512,
       BTN_L1=1024, BTN_R1=2048, TRI=4096, ROUND_KEY=8192, CROSS_KEY=16384, BOX=32768 };
typedef struct { Link link; uint16_t keys; uint8_t ly,rx,lx,ry; } Pad;
typedef struct {
    State state;
    Link link;
    float motor[4], angle[5]; /* Góc thật sau bù và giới hạn */
    int buzzer;
} Output;
/* Một robot duy nhất. Gọi cả khi chưa có mẫu mới. */
void robot_init(uint32_t now);
const Output *robot_step(uint32_t now, Pad pad);
Link robot_check(const uint8_t raw[9]);
#ifdef __cplusplus
}
#endif