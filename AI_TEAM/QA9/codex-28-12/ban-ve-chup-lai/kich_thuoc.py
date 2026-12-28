"""NƠI DUY NHẤT nhập kích thước linh kiện mua (mm). Đo hàng thật bằng thước kẹp, sửa ở đây rồi chạy lại các file src/*.py.
Mọi số dưới đây đang là GIẢ ĐỊNH, chưa đo trên hàng thật."""
# MG996R
MG_L, MG_W = 40.7, 19.9                   # thân
MG_EAR, MG_P1, MG_P2 = 54.5, 49.5, 10.0   # chiều dài tai, tâm lỗ dọc, tâm lỗ ngang
MG_OFF = 10.2                             # trục lệch khỏi tâm thân
# SG90
SG_L, SG_W = 22.8, 12.2
SG_EAR, SG_P = 32.5, 27.8
SG_OFF = 5.6
# Đĩa horn nhôm 25T
HORN_D, HORN_PCD = 26.0, 14.0
# Động cơ TT 1:90
TT_W, TT_AX, TT_END = 18.8, 11.0, 31.5    # dày hộp số, tâm trục tới đầu gần, tới đầu nối thân động cơ
TT_HOLE_U, TT_HOLE_N = 18.5, 8.65         # tâm hai lỗ M3 so với trục ra
CPL_D, CPL_L = 11.4, 14.0                 # khớp nối trục dẹt 5,4x3,7 sang Ø5
# Ổ bi
B625_D, B625_W = 16.0, 5.0
B606_D, B606_W = 17.0, 6.0
# Ống nhôm Ø10x1 và cột leo ống vuông
TUBE_D = 10.0
MAST = 22.0
# Bo ThingBot, công tắc, bộ thu PS2
PCB_X, PCB_Y = 50.0, 68.0                 # tâm bốn lỗ bo
SW_L, SW_W = 19.4, 13.2                   # lỗ lắp công tắc bập bênh
# Caster
CAS_DX, CAS_DY = 28.0, 22.0               # tâm lỗ đế
