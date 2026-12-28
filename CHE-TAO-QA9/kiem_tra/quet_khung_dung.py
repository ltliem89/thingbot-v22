import build123d as bd
OLD = ("mount_M1", "mount_M2", "mount_M3", "mount_S", "elev_rail_", "f1_pulley_", "bslo_shaft", "route_W", "wire", "wheel_", "chassis_", "qa7_flag", "qa9_P1", "ubec",
       "qa9_P4", "f1_u_post_3", "qa77_front", "s1_chute", "s1_opp", "f1_u_trough_channel", "f1_u_post_1", "f1_belt_", "f1_s3_rocker")
def solid(o):
    c = lambda v: bd.Vector(v[2], v[0], v[1])
    return bd.Plane(origin=c(o["c"]), x_dir=c(o["x"]), z_dir=c(o["x"]).cross(c(o["y"]))).location * bd.Box(*[max(v, .1) for v in o["s"]])
