/**
 * Dựng hình học 3D QA7.5 cho cụm trước S1/S3 (trên nền QA7.4, GIỮ NGUYÊN ống tròn nhôm OND16×1):
 *  - Kế thừa nguyên vẹn ống OND16×1 (X60 Z62 Y[11,241.33]), 2 đầu âm tròn Ø16.3/Ø22.3, đế X[43,76] Z[44,80],
 *    4×M3 sàn (48,72)×(49,75), ống lót cong & tai ngoài gối đối diện f1_s1_opp_bearing.
 *  - S3: dịch 2 vít rãnh về Y=298.68 (Z=67.4/95.4), mở rộng cục bộ tai S3_bracket xuống Y=293.68,
 *    mở rộng cục bộ ray S3_adjust_rail lên Y=303.68 (cắt mép trong Z né S3_body Z[70,92.8] +0.20 mm), lỗ Ø3.4 thật!
 *  - Cầu đỡ f1_u_post_3: PETG liền chân cột X[84,125] Y[46,62] Z[55.25,61.75] (rộng 6.5, cao 16),
 *    2 lỗ Ø3.4 thật xuyên X tại Y=50,58 Z=58.5, bệ cục bộ trùm chân cột 5×5 Z[57,62],
 *    2×M3×50 đầu trụ Ø5.5 ở X=80 & đai ốc tự hãm tại X=125 (KHÔNG dùng long đen Ø7).
 */
import * as THREE from 'three';
import { QA75_SPEC } from '../domain/qa75FrontMount';
import { buildQa74FrontMountAssembly } from './qa74FrontMountBuilder';
import type { Qa73Materials } from './qa73FrontMountBuilder';

/** Tạo tấm phẳng đứng YZ (dày theo X) có lỗ tròn Ø3.4 xuyên thật theo trục X */
function createPerforatedPlateYZ(
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  zMin: number,
  zMax: number,
  holesYZ: { y: number; z: number; r: number }[],
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string,
  role: 'printed' | 'fastener' = 'printed'
) {
  const cy = (yMin + yMax) / 2;
  const cz = (zMin + zMax) / 2;
  const hh = (yMax - yMin) / 2;
  const hd = (zMax - zMin) / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hd, -hh);
  shape.lineTo(hd, -hh);
  shape.lineTo(hd, hh);
  shape.lineTo(-hd, hh);
  shape.closePath();

  for (const h of holesYZ) {
    const p = new THREE.Path();
    // rotateY(-PI/2): local shape +X -> world -Z, local +Y -> world +Y, local +Z (depth) -> world -X
    // Wait: let's double check exact sign using rotateY(+PI/2)!
    // rotateY(+PI/2): (x, y, z) -> (z, y, -x) => shape X -> world -Z, shape +Z (depth) -> world +X
    // So to put a hole at world (y, z), pass shape X = -(z - cz), shape Y = (y - cy)!
    p.absarc(-(h.z - cz), h.y - cy, h.r, 0, Math.PI * 2, true);
    shape.holes.push(p);
  }

  const thickX = xMax - xMin;
  const geo = track(
    new THREE.ExtrudeGeometry(shape, { depth: thickX, bevelEnabled: false, curveSegments: 20 })
  );
  geo.rotateY(Math.PI / 2); // local +Z depth [0..thickX] -> world +X [0..thickX]
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(xMin, cy, cz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  mesh.userData.qa75Role = role;
  return mesh;
}

/** Tạo bu-lông M3×50 đầu trụ Ø5.5 (KHÔNG long đen Ø7) + đai ốc tự hãm 5.5AF */
function createM3SocketNylocX(
  parent: THREE.Object3D,
  railInnerX: number, // 80.0 (đầu trụ Ø5.5 ở phía trong -X)
  bridgeOuterX: number, // 125.0 (đai ốc tự hãm ở phía ngoài +X)
  boltLen: number, // 50.0
  y: number,
  z: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string
) {
  const grp = new THREE.Group();
  grp.name = name;
  grp.position.set(0, y, z);
  grp.userData.qa75Role = 'fastener';

  // Đầu trụ Ø5.5 (h=3.0) áp trực tiếp X=80.0 -> X[77.0, 80.0]
  const head = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.75, 2.75, 3.0, 18)),
    mat
  );
  head.rotation.z = -Math.PI / 2;
  head.position.x = railInnerX - 1.5;

  // Thân ren Ø3.0 dài 50.0 mm -> X[80.0, 130.0]
  const stem = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.5, 1.5, boltLen, 12)),
    mat
  );
  stem.rotation.z = -Math.PI / 2;
  stem.position.x = railInnerX + boltLen / 2;

  // Đai ốc tự hãm (nyloc) lục giác 5.5AF (đường kính góc 6.35 -> R=3.175), dày 4.0 mm -> X[125.0, 129.0]
  const nut = new THREE.Mesh(
    track(new THREE.CylinderGeometry(3.175, 3.175, 4.0, 6)),
    mat
  );
  nut.rotation.z = -Math.PI / 2;
  nut.position.x = bridgeOuterX + 2.0;

  grp.add(head, stem, nut);
  parent.add(grp);
  return grp;
}

function addBoxMesh(
  parent: THREE.Object3D,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  zMin: number,
  zMax: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string,
  role: 'printed' | 'boughtTube' | 'fastener' = 'printed'
) {
  const m = new THREE.Mesh(
    track(new THREE.BoxGeometry(xMax - xMin, yMax - yMin, zMax - zMin)),
    mat
  );
  m.position.set((xMin + xMax) / 2, (yMin + yMax) / 2, (zMin + zMax) / 2);
  m.castShadow = true;
  m.receiveShadow = true;
  m.name = name;
  m.userData.qa75Role = role;
  parent.add(m);
  return m;
}

/**
 * Xây dựng cụm thử QA7.5 kế thừa toàn bộ phần ống tròn OND16×1 & 2 đầu âm từ QA7.4,
 * nâng cấp S3 (Y=298.68 + tai/ray mở rộng cục bộ có lỗ Ø3.4 thật) và thêm cầu PETG f1_u_post_3 + 2×M3×50.
 */
export function buildQa75FrontMountAssembly(
  s1PivotY: number,
  s3PivotY: number,
  mats: Qa73Materials,
  track: <T extends { dispose: () => void }>(d: T) => T
): THREE.Group {
  // Kế thừa trực tiếp toàn bộ ống OND16×1, 2 đầu âm tròn, đế sàn, 4×M3 sàn, ống lót cong & tai gối đối diện từ QA7.4
  const root = buildQa74FrontMountAssembly(s1PivotY, s3PivotY, mats, track);
  root.name = 'qa75_front_S1S3_group';

  // Gắn tag qa75Role cho toàn bộ phần kế thừa từ QA7.4
  root.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.qa74Role) {
      o.userData.qa75Role = o.userData.qa74Role;
    }
  });

  // Thay cụm S3 riser của QA7.4 bằng cụm S3 QA7.5 (tâm vít Y=298.68, mở rộng cục bộ tai/ray có lỗ Ø3.4 thật)
  const oldS3Unit = root.getObjectByName('qa74_s3_riser_unit');
  if (oldS3Unit) root.remove(oldS3Unit);
  for (const oldBoltName of ['qa74_s3_slot_bolt_rear', 'qa74_s3_slot_bolt_front']) {
    const b = root.getObjectByName(oldBoltName);
    if (b) root.remove(b);
  }

  const S3 = QA75_SPEC.s3;
  const s1BrkTopY = s1PivotY + 13.95; // 269.23
  const s3RailBotY = s3PivotY - 16.1; // 289.18
  const s3RailTopY = s3RailBotY + 12.0; // 301.18

  const s3Unit = new THREE.Group();
  s3Unit.name = 'qa75_s3_riser_unit';
  addBoxMesh(s3Unit, 57.2, 61.55, s1BrkTopY, s3RailBotY, 62.0, 100.8, mats.frame, track, 'qa75_s3_riser_body');
  addBoxMesh(s3Unit, 57.2, 58.55, s3RailBotY, s3RailTopY, 62.0, 100.8, mats.frame, track, 'qa75_s3_riser_back_flange');

  for (const bz of S3.slotBoltZ) {
    const isRear = bz < 80;
    const tag = isRear ? 'rear' : 'front';
    const railZRange = isRear ? S3.railPadRearZ : S3.railPadFrontZ;

    // 1) Mở rộng cục bộ RAY S3_adjust_rail lên Y=303.68 (dải Y[293.68, 303.68], cắt mép trong Z né S3_body Z[70,92.8]!)
    s3Unit.add(
      createPerforatedPlateYZ(
        58.55,
        61.55,
        S3.brkEarBotY, // 293.68
        S3.railExtTopY, // 303.68
        railZRange[0],
        railZRange[1],
        [{ y: S3.slotBoltY, z: bz, r: S3.holeDiaMm / 2 }],
        mats.frame,
        track,
        `qa75_s3_rail_ext_${tag}`
      )
    );

    // 2) Mở rộng cục bộ TAI S3_bracket xuống Y=293.68 (X[61.75, 64.75], liền khối đáy S3_bracket Y=296.18!)
    s3Unit.add(
      createPerforatedPlateYZ(
        61.75,
        64.75,
        S3.brkEarBotY, // 293.68
        S3.railExtTopY, // 303.68
        bz - 5.0,
        bz + 5.0,
        [{ y: S3.slotBoltY, z: bz, r: S3.holeDiaMm / 2 }],
        mats.frame,
        track,
        `qa75_s3_brk_ext_${tag}`
      )
    );

    // 3) Vai tựa bù đúng khe 0.20 mm (X[61.55, 61.75]) có lỗ Ø3.4 đồng tâm tại Y=298.68
    s3Unit.add(
      createPerforatedPlateYZ(
        61.55,
        61.75,
        S3.brkEarBotY,
        S3.railExtTopY,
        bz - 3.6,
        bz + 3.6,
        [{ y: S3.slotBoltY, z: bz, r: S3.holeDiaMm / 2 }],
        mats.steel,
        track,
        `qa75_s3_shoulder_${tag}`,
        'fastener'
      )
    );

    // 4) Bu-lông M3 xuyên thật tại tâm Y=298.68, Z=67.4 / 95.4 (giữ long đen Ø7 để kiểm báo va chạm thật!)
    const grp = new THREE.Group();
    grp.name = `qa75_s3_slot_bolt_${tag}`;
    grp.position.set(60.975, S3.slotBoltY, bz);
    grp.userData.qa75Role = 'fastener';
    const len = 7.55;
    const head = new THREE.Mesh(track(new THREE.CylinderGeometry(2.75, 2.75, 2.0, 6)), mats.brass);
    head.position.y = -(len / 2 + 1.0);
    const washerIn = new THREE.Mesh(track(new THREE.CylinderGeometry(3.5, 3.5, 0.7, 16)), mats.brass);
    washerIn.position.y = -(len / 2 + 0.1);
    const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(1.5, 1.5, len, 12)), mats.brass);
    const washerOut = new THREE.Mesh(track(new THREE.CylinderGeometry(3.5, 3.5, 0.7, 16)), mats.brass);
    washerOut.position.y = len / 2 + 0.1;
    const nut = new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 3.2, 2.3, 6)), mats.brass);
    nut.position.y = len / 2 + 1.3;
    grp.add(head, washerIn, stem, washerOut, nut);
    grp.rotation.z = -Math.PI / 2;
    root.add(grp);
  }
  root.add(s3Unit);

  // --- CẦU ĐỠ PETG IN LIỀN CHÂN CỘT f1_u_post_3 ---
  const BR = QA75_SPEC.post3Bridge;
  const brUnit = new THREE.Group();
  brUnit.name = 'qa75_post3_bridge_unit';

  // Dầm cầu chính X[84,125] Y[46,62] Z[55.25,61.75] có 2 lỗ Ø3.4 thật xuyên X tại Y=50, 58, Z=58.5!
  brUnit.add(
    createPerforatedPlateYZ(
      BR.xMin,
      BR.xMax,
      BR.yMin,
      BR.yMax,
      BR.zMin,
      BR.zMax,
      BR.boltY.map((y) => ({ y, z: BR.boltZ, r: BR.boltHoleDiaMm / 2 })),
      mats.frame,
      track,
      'qa75_post3_foot_bridge'
    )
  );

  // Bệ cục bộ union liền khối trùm vùng nối chân cột 5×5 (X[119.5,124.5], Z[57,62], Y=62), dừng Y=61.5 để hở đai ốc tự hãm Y=58!
  addBoxMesh(brUnit, 118.5, 125.0, 61.5, 65.0, 55.25, 62.25, mats.frame, track, 'qa75_post3_foot_pad');
  root.add(brUnit);

  // 2× bu-lông M3×50 đầu trụ Ø5.5 phía trong X=80 + đai ốc tự hãm 5.5AF phía ngoài X=125 (không long đen Ø7!)
  for (const by of BR.boltY) {
    createM3SocketNylocX(
      root,
      BR.railXMin,
      BR.xMax,
      BR.boltLenMm,
      by,
      BR.boltZ,
      mats.steel,
      track,
      `qa75_post3_bridge_bolt_${by}`
    );
  }

  return root;
}
