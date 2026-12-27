/**
 * Dựng hình học 3D QA7.6 cho cụm trước S1/S3 (chỉ sửa 2 lỗi lắp trên QA7.5):
 *  - S3: hạ tâm 2 vít nối xuống Y=294.18 (Z=67.4/95.4), bỏ lỗ cũ Y=298.68.
 *    + Tai cục bộ S3_bracket kéo xuống Y=289.18 (liền khối S3_bracket Y≥296.18), lỗ Ø3.4 thật.
 *    + Ray S3_adjust_rail giữ NGUYÊN Y[289.18, 301.18], khoét né thân S3_body (Y≥299.18, Z[70,92.8]), lỗ Ø3.4 thật.
 *    + Vai bù 0.20 mm giữ nguyên X[61.55,61.75] có lỗ Ø3.4 đồng tâm.
 *    + Mặt sau riser X[57.2,58.55] khoét lỗ Ø3.4 đồng tâm để thông suốt 100% dọc trục X!
 *  - Cầu đỡ f1_u_post_3: giữ nguyên bản QA7.5 (X[84,125] Y[46,62] Z[55.25,61.75], 2×M3×50, lỗ Ø3.4 thật;
 *    lỗ đồng tâm trên chassis_rail_left được khoét bởi v22.setQa76RailBridgeHoles(true)!).
 */
import * as THREE from 'three';
import { QA76_SPEC } from '../domain/qa76FrontMount';
import { buildQa75FrontMountAssembly } from './qa75FrontMountBuilder';
import type { Qa73Materials } from './qa73FrontMountBuilder';

/** Tấm đứng YZ dày theo X, có thể cắt góc né S3_body & khoét lỗ Ø3.4 thật theo trục X */
function createS3ProfilePlateX(
  xMin: number,
  xMax: number,
  polyYZ: [number, number][], // [z, y] CCW
  holesYZ: { y: number; z: number; r: number }[],
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string,
  role: 'printed' | 'fastener' = 'printed'
) {
  const shape = new THREE.Shape();
  // rotateY(+PI/2): (x,y,z)->(z,y,-x) => shapeX = -worldZ, shapeY = worldY, depth +Z -> world +X
  polyYZ.forEach(([z, y], idx) => {
    if (idx === 0) shape.moveTo(-z, y);
    else shape.lineTo(-z, y);
  });
  shape.closePath();

  for (const h of holesYZ) {
    const p = new THREE.Path();
    p.absarc(-h.z, h.y, h.r, 0, Math.PI * 2, true);
    shape.holes.push(p);
  }

  const geo = track(
    new THREE.ExtrudeGeometry(shape, { depth: xMax - xMin, bevelEnabled: false, curveSegments: 20 })
  );
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(xMin, 0, 0);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  mesh.userData.qa76Role = role;
  return mesh;
}

export function buildQa76FrontMountAssembly(
  s1PivotY: number,
  s3PivotY: number,
  mats: Qa73Materials,
  track: <T extends { dispose: () => void }>(d: T) => T
): THREE.Group {
  const root = buildQa75FrontMountAssembly(s1PivotY, s3PivotY, mats, track);
  root.name = 'qa76_front_S1S3_group';

  root.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.qa75Role) {
      o.userData.qa76Role = o.userData.qa75Role;
    }
  });

  // Thay toàn bộ cụm S3 QA7.5 (tâm Y=298.68) bằng QA7.6 (tâm Y=294.18, bỏ lỗ cũ, ray nguyên Y[289.18,301.18] khoét né thân S3_body)
  const oldS3 = root.getObjectByName('qa75_s3_riser_unit');
  if (oldS3) root.remove(oldS3);
  for (const n of ['qa75_s3_slot_bolt_rear', 'qa75_s3_slot_bolt_front']) {
    const b = root.getObjectByName(n);
    if (b) root.remove(b);
  }

  const S3 = QA76_SPEC.s3;
  const s1BrkTopY = s1PivotY + 13.95; // 269.23
  const s3Unit = new THREE.Group();
  s3Unit.name = 'qa76_s3_riser_unit';

  // Trụ nâng từ đỉnh S1_bracket (269.23) -> đáy ray S3 (289.18)
  const riserBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(61.55 - 57.2, S3.railBotY - s1BrkTopY, 100.8 - 62.0)),
    mats.frame
  );
  riserBody.position.set((57.2 + 61.55) / 2, (s1BrkTopY + S3.railBotY) / 2, (62.0 + 100.8) / 2);
  riserBody.castShadow = true;
  riserBody.receiveShadow = true;
  riserBody.name = 'qa76_s3_riser_body';
  riserBody.userData.qa76Role = 'printed';
  s3Unit.add(riserBody);

  // Biên dạng chữ U cho ray nguyên Y[289.18, 301.18], khoét hốc né thân S3_body (Z[69.6, 93.2], Y≥298.8) -> hở +0.40 mm quanh thân!
  const railPolyNotched: [number, number][] = [
    [56.15, S3.railBotY],
    [106.65, S3.railBotY],
    [106.65, S3.railTopY],
    [93.2, S3.railTopY],
    [93.2, 298.8],
    [69.6, 298.8],
    [69.6, S3.railTopY],
    [56.15, S3.railTopY],
  ];
  const s3Holes = S3.slotBoltZ.map((z) => ({ y: S3.slotBoltY, z, r: S3.holeDiaMm / 2 }));

  // 1) Mặt bích sau liền riser (X[57.2, 58.55]), khoét lỗ Ø3.4 thật tại Y=294.18
  s3Unit.add(
    createS3ProfilePlateX(
      57.2,
      58.55,
      railPolyNotched,
      s3Holes,
      mats.frame,
      track,
      'qa76_s3_back_flange'
    )
  );
  // 2) Ray chính thay thế nguyên chiều cao Y[289.18, 301.18] (X[58.55, 61.55]), khoét né thân S3_body + 2 lỗ Ø3.4 tại Y=294.18
  s3Unit.add(
    createS3ProfilePlateX(
      58.55,
      61.55,
      railPolyNotched,
      s3Holes,
      mats.frame,
      track,
      'qa76_s3_rail_plate'
    )
  );

  // 3) Hai vai bù 0.20 mm + hai tai cục bộ S3_bracket kéo xuống Y=289.18 (liền khối đáy S3_bracket Y=296.18) + 2×M3 tại Y=294.18
  for (const bz of S3.slotBoltZ) {
    const tag = bz < 80 ? 'rear' : 'front';
    const hole = [{ y: S3.slotBoltY, z: bz, r: S3.holeDiaMm / 2 }];

    // Vai tựa bù khe 0.20 mm (X[61.55, 61.75]), Y[289.18, 299.00]
    s3Unit.add(
      createS3ProfilePlateX(
        61.55,
        61.75,
        [
          [bz - 3.8, S3.brkEarBotY],
          [bz + 3.8, S3.brkEarBotY],
          [bz + 3.8, 299.0],
          [bz - 3.8, 299.0],
        ],
        hole,
        mats.steel,
        track,
        `qa76_s3_shoulder_${tag}`,
        'fastener'
      )
    );

    // Tai bắt cục bộ S3_bracket (X[61.75, 64.75]), Y[289.18, 296.68] (chồng liền khối 0.50 mm vào S3_bracket Y≥296.18)
    s3Unit.add(
      createS3ProfilePlateX(
        61.75,
        64.75,
        [
          [bz - 5.0, S3.brkEarBotY],
          [bz + 5.0, S3.brkEarBotY],
          [bz + 5.0, S3.brkEarTopY],
          [bz - 5.0, S3.brkEarTopY],
        ],
        hole,
        mats.frame,
        track,
        `qa76_s3_brk_ear_${tag}`
      )
    );

    // Bu-lông M3 xuyên thật tại tâm Y=294.18 (Ø7 long đen hở +1.50 mm đáy S3_body/S3_ears Y=299.18!)
    const grp = new THREE.Group();
    grp.name = `qa76_s3_slot_bolt_${tag}`;
    grp.position.set(60.975, S3.slotBoltY, bz);
    grp.userData.qa76Role = 'fastener';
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
  return root;
}
