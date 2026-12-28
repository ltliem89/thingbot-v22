from build123d import *
import os, math
out=os.path.expanduser("~/workspace/goals/fanroc-2026-2027-management-web/files/thingbot-v22-robot-that-28-12/robot-that/coupon/khop-coupon")
parts={}
# mortise female: slot depth 6.4 in 8 plate, pin holes round+slot
with BuildPart() as p:
    Box(70,36,8,align=(Align.CENTER,Align.CENTER,Align.MIN))
    with Locations(Location((0,0,8))):
        Box(24.8,3.4,6.4,align=(Align.CENTER,Align.CENTER,Align.MAX),mode=Mode.SUBTRACT)
    with Locations(Location((-20,12,0))):
        Cylinder(4.15/2,8,align=(Align.CENTER,Align.CENTER,Align.MIN),mode=Mode.SUBTRACT)
    with Locations(Location((20,12,0))):
        Box(5.0,4.2,8,align=(Align.CENTER,Align.CENTER,Align.MIN),mode=Mode.SUBTRACT)
parts['C7-mong-am']=p.part
# male: base 4 + tenon 6 high (total10), pin holes
with BuildPart() as p:
    Box(70,36,4,align=(Align.CENTER,Align.CENTER,Align.MIN))
    with Locations(Location((0,0,4))):
        Box(24,3.0,6,align=(Align.CENTER,Align.CENTER,Align.MIN))
    with Locations(Location((-20,12,0))):
        Cylinder(4.15/2,4,align=(Align.CENTER,Align.CENTER,Align.MIN),mode=Mode.SUBTRACT)
    with Locations(Location((20,12,0))):
        Box(5.0,4.2,4,align=(Align.CENTER,Align.CENTER,Align.MIN),mode=Mode.SUBTRACT)
parts['C7-mong-duong']=p.part
# insert through boss
with BuildPart() as p:
    Box(70,24,4,align=(Align.CENTER,Align.CENTER,Align.MIN))
    for i,d in enumerate([4.0,4.1,4.2]):
        x=-24+i*24
        with Locations(Location((x,0,4))):
            Cylinder(8.5/2,8,align=(Align.CENTER,Align.CENTER,Align.MIN))
        with Locations(Location((x,0,0))):
            Cylinder(d/2,12,align=(Align.CENTER,Align.CENTER,Align.MIN),mode=Mode.SUBTRACT)
parts['C0-insert-M3']=p.part
# hex nut pockets
with BuildPart() as p:
    Box(56,28,10,align=(Align.CENTER,Align.CENTER,Align.MIN))
    for i,(af,hole) in enumerate([(5.8,3.4),(7.3,4.5)]):
        x=-15+i*30
        with Locations(Location((x,0,10))):
            Cylinder(af/math.sqrt(3),2.8,align=(Align.CENTER,Align.CENTER,Align.MAX),mode=Mode.SUBTRACT)
        # rotate hex? cylinder 6-sided via RegularPolygon extrude subtract approximated by cylinder segments not possible; use Box rotated cuts
        with Locations(Location((x,0,0))):
            Cylinder(hole/2,10,align=(Align.CENTER,Align.CENTER,Align.MIN),mode=Mode.SUBTRACT)
parts['C0-dai-oc-kep']=p.part
# snap pair: beam + partner lip plate
with BuildPart() as p:
    Box(36,18,4,align=(Align.CENTER,Align.CENTER,Align.MIN))
    with Locations(Location((-15,0,4))):
        Box(15,1.8,8,align=(Align.MIN,Align.CENTER,Align.MIN))
    with Locations(Location((0,0,12))):
        Box(2,1.8,1.0,align=(Align.MIN,Align.CENTER,Align.MAX))
parts['C7-ngam-PETG']=p.part
with BuildPart() as p:
    Box(36,18,4,align=(Align.CENTER,Align.CENTER,Align.MIN))
    with Locations(Location((2,0,4))):
        Box(3,10,9,align=(Align.MIN,Align.CENTER,Align.MIN))
    with Locations(Location((2,0,11))):
        Box(3,10,2,align=(Align.MIN,Align.CENTER,Align.MAX),mode=Mode.SUBTRACT)
parts['C7-ngam-doi-tac']=p.part
for n,part in parts.items():
    export_stl(part,f"{out}/{n}.stl"); export_step(part,f"{out}/{n}.step")
    print(n,round(part.volume,1),[round(v,2) for v in part.bounding_box().size],part.is_valid)
