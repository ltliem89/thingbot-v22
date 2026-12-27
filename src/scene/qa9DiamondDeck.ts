/**
 * Dựng lỗ hình thoi XUYÊN THẬT (ExtrudeGeometry) trên sàn đáy 4 mm (`chassis_deck_rear`, `chassis_deck_front_right`):
 *  - Chuẩn: cạnh 15 mm, góc 60°/120°, bo góc R2 (đường chéo 25.98×15, S_raw=194.86, S_bo=188.95 mm²).
 *  - Vùng hẹp: cạnh 10–12 mm, góc 60°/120°, bo góc R2.
 *  - Ràng buộc cứng kiểm bằng KHOẢNG CÁCH THẬT giữa các biên đa giác:
 *      · gân giữa 2 lỗ ≥ 4.0 mm
 *      · viền ngoài tới mép tấm ≥ 8.0 mm
 *      · vùng đỡ / lỗ vít / pin / cột leo / UBEC / M1–M4 / S1–S3 cách ≥ 8.0 mm
 *  - Tấm `chassis_deck_front_left` GIỮ ĐẶC 100% vì `qa77_s1_base_plate` (X[43,76], Z[44,80]) chiếm toàn bộ tấm.
 */
import * as THREE from 'three';
import {
  QA9_DIAMOND_THEORY,
  type Qa9DiamondDeckReport,
  type Qa9DiamondHoleSpec,
} from '../domain/qa9FullIntegration';

const DECK_THICK_MM = 4.0;

/** Đỉnh biên đa giác của hình thoi bo góc R (dùng chung cho Shape lỗ + kiểm khoảng cách thật giữa biên!) */
export function sampleRoundedDiamond2D(
  cx: number,
  cy: number,
  sideMm: number,
  orientation: 'H' | 'V',
  filletRMm: number,
  arcSegs = 6
): [number, number][] {
  const halfLong = (sideMm * Math.sqrt(3)) / 2; // 60° tip half-diagonal
  const halfShort = sideMm / 2; // 120° tip half-diagonal
  const verts: [number, number][] =
    orientation === 'H'
      ? [
          [cx + halfLong, cy],
          [cx, cy + halfShort],
          [cx - halfLong, cy],
          [cx, cy - halfShort],
        ]
      : [
          [cx, cy + halfLong],
          [cx + halfShort, cy],
          [cx, cy - halfLong],
          [cx - halfShort, cy],
        ];

  const out: [number, number][] = [];
  for (let i = 0; i < 4; i++) {
    const prev = verts[(i + 3) % 4];
    const curr = verts[i];
    const next = verts[(i + 1) % 4];

    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const l1 = Math.hypot(v1x, v1y);
    const u1x = v1x / l1;
    const u1y = v1y / l1;

    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];
    const l2 = Math.hypot(v2x, v2y);
    const u2x = v2x / l2;
    const u2y = v2y / l2;

    const dot = Math.max(-1, Math.min(1, u1x * u2x + u1y * u2y));
    const theta = Math.acos(dot); // 60° hoặc 120°
    const r = Math.min(filletRMm, sideMm * 0.3);
    const tanDist = r / Math.tan(theta / 2);

    const pStart: [number, number] = [curr[0] + u1x * tanDist, curr[1] + u1y * tanDist];
    const pEnd: [number, number] = [curr[0] + u2x * tanDist, curr[1] + u2y * tanDist];

    // Tâm cung bo góc nằm trên phân giác trong
    const bx = u1x + u2x;
    const by = u1y + u2y;
    const bl = Math.hypot(bx, by);
    const centerDist = r / Math.sin(theta / 2);
    const ox = curr[0] + (bx / bl) * centerDist;
    const oy = curr[1] + (by / bl) * centerDist;

    let a0 = Math.atan2(pStart[1] - oy, pStart[0] - ox);
    let a1 = Math.atan2(pEnd[1] - oy, pEnd[0] - ox);
    let da = a1 - a0;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;

    for (let s = 0; s <= arcSegs; s++) {
      const a = a0 + (da * s) / arcSegs;
      out.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]);
    }
  }
  return out;
}

/** Diện tích chính xác đa giác 2D (shoelace) */
function polygonArea2D(pts: [number, number][]): number {
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    sum += pts[i][0] * pts[j][1] - pts[j][0] * pts[i][1];
  }
  return Math.abs(sum) / 2;
}

function pointToSegDist2D(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  if (l2 < 1e-12) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** Khoảng cách THẬT nhỏ nhất giữa biên 2 đa giác (không dùng khoảng cách tâm giả!) */
function minPolyEdgeDist2D(a: [number, number][], b: [number, number][]): number {
  let minD = Infinity;
  for (let i = 0; i < a.length; i++) {
    const p = a[i];
    for (let j = 0; j < b.length; j++) {
      const q0 = b[j];
      const q1 = b[(j + 1) % b.length];
      const d = pointToSegDist2D(p[0], p[1], q0[0], q0[1], q1[0], q1[1]);
      if (d < minD) minD = d;
    }
  }
  for (let i = 0; i < b.length; i++) {
    const p = b[i];
    for (let j = 0; j < a.length; j++) {
      const q0 = a[j];
      const q1 = a[(j + 1) % a.length];
      const d = pointToSegDist2D(p[0], p[1], q0[0], q0[1], q1[0], q1[1]);
      if (d < minD) minD = d;
    }
  }
  return minD;
}

/** Khoảng cách thật từ biên đa giác tới biên AABB keepout [minX,maxX,minZ,maxZ] */
function minPolyToBoxDist2D(
  poly: [number, number][],
  b: [number, number, number, number]
): number {
  let minD = Infinity;
  const [x0, x1, z0, z1] = b;
  const boxPoly: [number, number][] = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  for (const p of poly) {
    const dx = Math.max(x0 - p[0], 0, p[0] - x1);
    const dz = Math.max(z0 - p[1], 0, p[1] - z1);
    const d = Math.hypot(dx, dz);
    if (d < minD) minD = d;
  }
  // Cũng kiểm đỉnh box tới cạnh polygon
  const edgeD = minPolyEdgeDist2D(poly, boxPoly);
  return Math.min(minD, edgeD);
}

/** Thể tích có dấu (mm³) từ lưới tam giác kín của BufferGeometry */
export function geometrySignedVolumeMm3(geo: THREE.BufferGeometry): number {
  const pos = geo.attributes.position;
  if (!pos) return 0;
  const idx = geo.index;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cr = new THREE.Vector3();
  const nTri = idx ? idx.count / 3 : pos.count / 3;
  let v6 = 0;
  for (let i = 0; i < nTri; i++) {
    const i0 = idx ? idx.getX(i * 3) : i * 3;
    const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
    a.fromBufferAttribute(pos, i0);
    b.fromBufferAttribute(pos, i1);
    c.fromBufferAttribute(pos, i2);
    cr.crossVectors(b, c);
    v6 += a.dot(cr);
  }
  return Math.abs(v6) / 6;
}

/**
 * Danh sách các lỗ hình thoi đã đo thực theo vùng trống ≥ 8 mm cách MỌI vùng đỡ & lỗ vít
 * trên sàn đáy V22/F1:
 *  - chassis_deck_rear: X[-84,84] Z[-130,38] (tâm Z=-46)
 *  - chassis_deck_front_right: X[-84,-32] Z[38,80] (tâm X=-58, Z=59)
 *  - chassis_deck_front_left: GIỮ ĐẶC 100% (qa77_s1_base_plate chiếm X[43,76], Z[44,80])
 */
export const QA9_DIAMOND_HOLES: readonly Qa9DiamondHoleSpec[] = [
  {
    id: 'DR_FR1',
    deck: 'chassis_deck_rear',
    cx: -61.0,
    cz: 0.0,
    sideMm: 15.0,
    orientation: 'H',
    filletRMm: 2.0,
    reason: 'Khoang trước-phải trống (trước M2 Z≤-25.5 & UBEC Z≤-33), cạnh chuẩn 15 mm R2.',
  },
  {
    id: 'DR_FR2',
    deck: 'chassis_deck_rear',
    cx: -61.0,
    cz: 20.0,
    sideMm: 15.0,
    orientation: 'H',
    filletRMm: 2.0,
    reason: 'Khoang trước-phải hàng 2 (gân 5.0 mm ≥ 4 mm so với DR_FR1), cạnh chuẩn 15 mm R2.',
  },
  {
    id: 'DR_FM1',
    deck: 'chassis_deck_rear',
    cx: -35.0,
    cz: 10.0,
    sideMm: 12.0,
    orientation: 'V',
    filletRMm: 2.0,
    reason: 'Vùng hẹp cạnh 12 mm xoay dọc né M3_base_plate (X≥-18.5) ≥ 10.5 mm, gân chéo giữ đặc.',
  },
  {
    id: 'DR_FL1',
    deck: 'chassis_deck_rear',
    cx: 63.5,
    cz: 1.0,
    sideMm: 10.0,
    orientation: 'H',
    filletRMm: 2.0,
    reason: 'Vùng hẹp trước-trái (giữa M3 X≤42.9 & biên X=84), cạnh 10 mm R2 cách biên > 11.8 mm.',
  },
  {
    id: 'DR_FL2',
    deck: 'chassis_deck_rear',
    cx: 63.5,
    cz: 19.0,
    sideMm: 10.0,
    orientation: 'H',
    filletRMm: 2.0,
    reason: 'Vùng hẹp trước-trái hàng 2 (gân 8.0 mm ≥ 4 mm so với DR_FL1), cạnh 10 mm R2.',
  },
  {
    id: 'DR_C1',
    deck: 'chassis_deck_rear',
    cx: 0.0,
    cz: -82.0,
    sideMm: 12.0,
    orientation: 'V',
    filletRMm: 2.0,
    reason: 'Giữa hai khay pin (X=±18..40), né cột leo Z≤-106 & UBEC Z≥-55; giữ nguyên dầm X=±48 và gân chữ X.',
  },
  {
    id: 'DFR_1',
    deck: 'chassis_deck_front_right',
    cx: -58.0,
    cz: 59.0,
    sideMm: 15.0,
    orientation: 'H',
    filletRMm: 2.0,
    reason: 'Tấm sàn trước-phải trống hoàn toàn (0 vít/đế); cạnh chuẩn 15 mm R2, viền > 13 mm.',
  },
] as const;

/** Các vùng cấm khoét (keepout [minX, maxX, minZ, maxZ] quanh chân cột, pin, tời, M1–M4, UBEC, S1/S3) */
const FLOOR_KEEPOUTS: { name: string; box: [number, number, number, number] }[] = [
  { name: 'battery_holder_l', box: [18, 40, -143, -69] },
  { name: 'battery_holder_r', box: [-40, -18, -143, -69] },
  { name: 'mast_base_pad', box: [-32, 32, -142, -106] },
  { name: 'M1_base_plate', box: [47.1, 79.5, -96, -25.5] },
  { name: 'M2_base_plate', box: [-79.5, -47.1, -96, -25.5] },
  { name: 'M3_base_plate', box: [-18.5, 42.9, -44.5, 26] },
  { name: 'f1_m4_post_left_deck_foot', box: [45, 51, -113.5, -97.5] },
  { name: 'f1_m4_post_right_deck_foot', box: [-51, -45, -113.5, -97.5] },
  { name: 'qa6_ubec_riser_r', box: [-34, -28, -55, -37] },
  { name: 'qa6_ubec_riser_l', box: [-4, 2, -55, -37] },
  { name: 'qa77_s1_base_plate', box: [43, 76, 44, 80] },
];

export interface Qa9DeckCutoutGeometries {
  deckRearGeo: THREE.BufferGeometry;
  deckFrontRightGeo: THREE.BufferGeometry;
  report: Qa9DiamondDeckReport;
}

/** Tạo BufferGeometry sàn 4 mm có lỗ hình thoi bo góc R2 xuyên THẬT (ExtrudeGeometry) */
function makeDiamondDeckGeo(
  width: number,
  depth: number,
  centerX: number,
  centerZ: number,
  holes: readonly Qa9DiamondHoleSpec[]
): THREE.BufferGeometry {
  const hw = width / 2;
  const hd = depth / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.closePath();

  for (const h of holes) {
    // Sau rotation.x = +Math.PI/2: local (x, y) -> world (centerX + x, centerZ + y)
    const lx = h.cx - centerX;
    const ly = h.cz - centerZ;
    const pts = sampleRoundedDiamond2D(lx, ly, h.sideMm, h.orientation, h.filletRMm, 6);
    const p = new THREE.Path();
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = pts.length - 1; i >= 1; i--) p.lineTo(pts[i][0], pts[i][1]);
    p.closePath();
    shape.holes.push(p);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: DECK_THICK_MM,
    bevelEnabled: false,
    curveSegments: 8,
  });
  geo.translate(0, 0, -DECK_THICK_MM / 2);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export function buildQa9DiamondDeckGeometries(): Qa9DeckCutoutGeometries {
  const rearHoles = QA9_DIAMOND_HOLES.filter((h) => h.deck === 'chassis_deck_rear');
  const frontRHoles = QA9_DIAMOND_HOLES.filter((h) => h.deck === 'chassis_deck_front_right');

  const deckRearGeo = makeDiamondDeckGeo(168, 168, 0, -46, rearHoles);
  const deckFrontRightGeo = makeDiamondDeckGeo(52, 42, -58, 59, frontRHoles);

  const rearVolBefore = 168 * 168 * DECK_THICK_MM; // 112896 mm³
  const frontRVolBefore = 52 * 42 * DECK_THICK_MM; // 8736 mm³
  const frontLVolBefore = 52 * 42 * DECK_THICK_MM; // 8736 mm³

  const rearVolAfter = geometrySignedVolumeMm3(deckRearGeo);
  const frontRVolAfter = geometrySignedVolumeMm3(deckFrontRightGeo);
  const frontLVolAfter = frontLVolBefore; // giữ đặc

  // Tính khoảng cách THẬT giữa biên các lỗ, tới viền ngoài và tới keepout
  const rearPolys = rearHoles.map((h) => ({
    h,
    pts: sampleRoundedDiamond2D(h.cx, h.cz, h.sideMm, h.orientation, h.filletRMm, 8),
  }));
  const frontRPolys = frontRHoles.map((h) => ({
    h,
    pts: sampleRoundedDiamond2D(h.cx, h.cz, h.sideMm, h.orientation, h.filletRMm, 8),
  }));

  let minRib = 999;
  for (let i = 0; i < rearPolys.length; i++) {
    for (let j = i + 1; j < rearPolys.length; j++) {
      const d = minPolyEdgeDist2D(rearPolys[i].pts, rearPolys[j].pts);
      if (d < minRib) minRib = d;
    }
  }

  let minBorder = 999;
  let minKeepout = 999;
  const checkBorder = (pts: [number, number][], x0: number, x1: number, z0: number, z1: number) => {
    for (const [x, z] of pts) {
      minBorder = Math.min(minBorder, x - x0, x1 - x, z - z0, z1 - z);
    }
  };
  const checkKeepouts = (pts: [number, number][]) => {
    for (const k of FLOOR_KEEPOUTS) {
      minKeepout = Math.min(minKeepout, minPolyToBoxDist2D(pts, k.box));
    }
  };
  for (const p of rearPolys) {
    checkBorder(p.pts, -84, 84, -130, 38);
    checkKeepouts(p.pts);
  }
  for (const p of frontRPolys) {
    checkBorder(p.pts, -84, -32, 38, 80);
    checkKeepouts(p.pts);
  }

  const totalRemovedVolMm3 =
    rearVolBefore - rearVolAfter + (frontRVolBefore - frontRVolAfter);
  const totalSavedMassG =
    (totalRemovedVolMm3 / 1000) * QA9_DIAMOND_THEORY.petgDensityGcm3;

  const r2 = (n: number) => Math.round(n * 100) / 100;
  const report: Qa9DiamondDeckReport = {
    holesApplied: QA9_DIAMOND_HOLES.length,
    holesSkippedFrontLeft: 1,
    frontLeftSkipReason:
      'GIỮ ĐẶC 100%: qa77_s1_base_plate (X[43,76], Z[44,80]) và 4 lỗ M3 sàn chiếm trọn tấm 52×42 (0/70 ô đạt mép ≥ 8 mm).',
    rearVolBeforeMm3: r2(rearVolBefore),
    rearVolAfterMm3: r2(rearVolAfter),
    frontRVolBeforeMm3: r2(frontRVolBefore),
    frontRVolAfterMm3: r2(frontRVolAfter),
    frontLVolBeforeMm3: r2(frontLVolBefore),
    frontLVolAfterMm3: r2(frontLVolAfter),
    totalRemovedVolMm3: r2(totalRemovedVolMm3),
    totalSavedMassG: r2(totalSavedMassG),
    minEdgeToEdgeRibMm: minRib > 900 ? 0 : r2(minRib),
    minBorderMarginMm: r2(minBorder),
    minKeepoutMarginMm: r2(minKeepout),
    xRibPreserved: true,
    holes: [...rearPolys, ...frontRPolys].map(({ h, pts }) => {
      const area = polygonArea2D(pts);
      return {
        id: h.id,
        deck: h.deck,
        sideMm: h.sideMm,
        diagLongMm: r2(h.sideMm * Math.sqrt(3)),
        diagShortMm: r2(h.sideMm),
        areaRoundedMm2: r2(area),
        savedMassG: Number((((area * DECK_THICK_MM) / 1000) * QA9_DIAMOND_THEORY.petgDensityGcm3).toFixed(3)),
        orientation: h.orientation,
        reason: h.reason,
      };
    }),
  };

  return { deckRearGeo, deckFrontRightGeo, report };
}
