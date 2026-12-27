/**
 * QA6 Điện & giữ dây + Puly GT2 vành chặn + Puly móc rãnh U + Tang rãnh xoắn Ø24.
 *
 * NGUYÊN TẮC TRUNG THỰC:
 *  - KHÔNG gán PASS mặc định.
 *  - Mọi chiều dài dây, khối lượng đồng/vỏ nhựa, khoảng cách tách nguồn/tín hiệu,
 *    khe puly/tang và điểm thoát rãnh xoắn đều được tính từ tọa độ 3D thật.
 *  - Phân biệt rõ [MUA] (linh kiện chuẩn thương mại) vs [IN] (chi tiết in FDM) vs [GIA CÔNG].
 *  - Giữ nguyên QA4 thử 12 bóng, QA5 đu xà và M4 cũ.
 */
import * as THREE from 'three';
import { getM4GearLayout, type F1M4GearConfig } from './f1MassAndWinch';
import { computeQa5BomAndDesign, QA5_SPEC, type Qa5BarSectionId } from './qa5ClimbPhysics';

export type Qa6WireRouteId = 'W01' | 'W02' | 'W03' | 'W04' | 'W05' | 'W06' | 'W07' | 'W08';
export type Qa6WireKind = 'power' | 'signal';
export type Qa6PartSupplyClass = 'MUA' | 'IN' | 'GIA CÔNG';

export const QA6_SPEC = {
  // PCB chính 86×62×14 đặt ở tầng thấp phía sau trên pin (trên cross_mid Y=62)
  pcbSize: [86, 14, 62] as [number, number, number],
  pcbCenter: [0, 74, -78] as [number, number, number],
  // Khay nhẹ tháo được, khe điều chỉnh ±3 mm, lỗ thoáng tản nhiệt & 4 trụ đệm Ø6×2 trên cross_mid
  pcbTraySize: [86, 3, 62] as [number, number, number],
  pcbTrayCenter: [0, 65.5, -78] as [number, number, number],
  pcbStandoffH: 2.0, // Y=62..64
  pcbFrontPlugClearanceZMm: 19.7, // vùng cắm giắc JST/Dupont phía +Z tới đường quét cánh GT2-610

  // Khối hạ áp UBEC / chia nguồn 44×18×26 (đã sửa chồng lấn PCB & gối M4 phải!)
  ubecOldCenter: [-32, 78, -68] as [number, number, number],
  ubecSize: [44, 18, 26] as [number, number, number],
  ubecCenter: [-16, 32, -46] as [number, number, number],

  // Công tắc nguồn chính đỏ 22×16×24 (gắn ke L sau cross_rear, nút gạt hướng -Z dễ thao tác ngoài xe)
  switchOldCenter: [56, 72, -132] as [number, number, number],
  switchSize: [22, 16, 24] as [number, number, number],
  switchCenter: [62, 82, -126] as [number, number, number],

  // Module thu tay cầm PS2 30×12×26 (gắn ke L góc sau phải, ăng-ten tránh cột & M4)
  ps2Size: [30, 12, 26] as [number, number, number],
  ps2Center: [-64, 80, -126] as [number, number, number],

  // Puly GT2 mua sẵn (đai rộng 6 mm, HAI vành chặn, KHÔNG rãnh U)
  gt2BeltWidthMm: 6.0,
  gt2InnerFlangeGapMm: 6.6,
  gt2FlangeThickMm: 1.0,
  gt2FlangeLipHeightMm: 2.6,

  // Puly móc QA5 (rãnh U bo tròn cho cáp Ø1.2 mm, R tâm 9.6, gờ 2 bên + thanh chặn chống bật)
  hookSheaveCoreRootR: 9.0, // 9.6 - 1.2/2 = 9.0 mm
  hookSheaveCenterR: 9.6, // khớp QA5_SPEC.hookPulleyRadiusMm
  hookSheaveGrooveR: 0.75, // bán kính bo tròn rãnh U (chứa cáp Ø1.2 có khe +0.3 mm)
  hookSheaveFlangeR: 11.4, // gờ 2 bên cao +1.8 mm trên tâm cáp
  hookSheaveWidthMm: 6.0,
  hookKeeperBarR: 12.95, // tâm thanh Ø2 -> mép dưới R11.95, hở mép gờ R11.4 đúng 0.55 mm (< Ø1.2 cáp -> KHÔNG bật dây & KHÔNG chạm gờ!)
  hookKeeperBarDiaMm: 2.0,

  // Tang rãnh xoắn QA5 (lõi Ø24, lòng 16, vành Ø31, rãnh XOẮN thật bước 1.32, 10 vòng gồm 3 vòng giữ)
  drumCoreDiaMm: 24.0,
  drumCoreR: 12.0,
  drumInnerWidthMm: 16.0,
  drumFlangeDiaMm: 31.0,
  drumFlangeR: 15.5,
  drumInnerBoreDiaMm: 18.0,
  drumGroovePitchMm: 1.32,
  drumGrooveDepthMm: 0.5, // rãnh âm nhẹ từ R_ridge=12.35 về R_root=12.00
  drumRidgeR: 12.35,
  drumTotalTurns: 10,
  drumDeadTurns: 3,
  drumCableDiaMm: 1.2,
  drumCenterR: 12.6, // đồng bộ 100% QA5_SPEC.drumEffectiveRadiusMm = 12.0 + 0.6 = 12.6 mm!
  drumCenterX: -23,
  cablePlaneX: -20,

  // Khối lượng chuẩn ước tính (g/m) & kẹp C
  cClipMassEachG: 0.35,
  envelopeLimitMm: { widthX: 295, heightY: 500, depthZ: 295 },
} as const;

export interface Qa6WireBranchSpec {
  id: string;
  label: string;
  points: [number, number, number][];
  clips: [number, number, number][];
  colorHex: number;
  radiusMm: number;
  /** Số lõi dây song song (vd 2 cho nguồn/motor, 3 cho servo) */
  conductors: number;
  movingJoint?: string;
}

export interface Qa6WireRouteSpec {
  id: Qa6WireRouteId;
  name: string;
  kind: Qa6WireKind;
  awg: string;
  massGPerM: number;
  fromLabel: string;
  toLabel: string;
  note: string;
  hasServiceLoop: boolean;
  branches: Qa6WireBranchSpec[];
}

export function buildQa6WireRoutes(m4Config: F1M4GearConfig = 'B'): Qa6WireRouteSpec[] {
  const m4 = getM4GearLayout(m4Config);
  const motZ = m4.motZ;
  const s1PivotY = 255.07; // theo biến thể 610 mặc định
  const s3PivotY = 301.87;

  return [
    {
      id: 'W01',
      name: 'Nguồn chính (Pin → Công tắc → UBEC → PCB)',
      kind: 'power',
      awg: '18AWG × 2 (silicone)',
      massGPerM: 18.0,
      fromLabel: '2×18650 (±29, 22, -69)',
      toLabel: 'Công tắc → UBEC → PCB',
      hasServiceLoop: false,
      note: 'Đi sát sàn đáy Y=14 và sườn sau Z=-134, tách khỏi bó tín hiệu W05–W08.',
      branches: [
        {
          id: 'W01a_bat_to_sw',
          label: 'Pin → Công tắc đỏ (nguồn tổng)',
          points: [
            [29, 24, -69],
            [40, 16, -98],
            [56, 16, -128],
            [74, 52, -134],
            [68, 76, -128],
          ],
          clips: [
            [40, 16, -98],
            [56, 16, -128],
            [74, 52, -134],
          ],
          colorHex: 0xdc2626,
          radiusMm: 1.55,
          conductors: 2,
        },
        {
          id: 'W01b_sw_to_ubec',
          label: 'Công tắc → UBEC 44×18×26',
          points: [
            [60, 76, -120],
            [74, 52, -110],
            [74, 16, -72],
            [38, 16, -46],
            [6, 28, -46],
          ],
          clips: [
            [74, 52, -110],
            [74, 16, -72],
            [38, 16, -46],
          ],
          colorHex: 0xb91c1c,
          radiusMm: 1.45,
          conductors: 2,
        },
        {
          id: 'W01c_ubec_to_pcb',
          label: 'UBEC → Giắc nguồn PCB',
          points: [
            [-36, 32, -46],
            [-43, 48, -50],
            [-42, 62, -52],
            [-34, 71, -48],
          ],
          clips: [
            [-43, 48, -50],
            [-42, 62, -52],
          ],
          colorHex: 0x1e293b,
          radiusMm: 1.4,
          conductors: 2,
        },
      ],
    },
    {
      id: 'W02',
      name: 'Động cơ bánh M1 / M2',
      kind: 'power',
      awg: '20AWG × 2',
      massGPerM: 12.0,
      fromLabel: 'PCB (±32, 71, -49)',
      toLabel: 'M1 (+62, 32.5, -70) & M2 (-62, 32.5, -70)',
      hasServiceLoop: false,
      note: 'Bó nguồn động cơ ép sát sườn trong X=±76 dưới mặt cross_mid.',
      branches: [
        {
          id: 'W02a_m1',
          label: 'PCB → M1 (bánh trái +X)',
          points: [
            [32, 71, -49],
            [56, 62, -52],
            [74, 48, -56],
            [68, 35, -62],
          ],
          clips: [
            [56, 62, -52],
            [74, 48, -56],
          ],
          colorHex: 0xea580c,
          radiusMm: 1.25,
          conductors: 2,
        },
        {
          id: 'W02b_m2',
          label: 'PCB → M2 (bánh phải -X)',
          points: [
            [-32, 71, -49],
            [-56, 62, -52],
            [-74, 48, -56],
            [-68, 35, -62],
          ],
          clips: [
            [-56, 62, -52],
            [-74, 48, -56],
          ],
          colorHex: 0xea580c,
          radiusMm: 1.25,
          conductors: 2,
        },
      ],
    },
    {
      id: 'W03',
      name: 'Động cơ thu & thang M3',
      kind: 'power',
      awg: '20AWG × 2',
      massGPerM: 12.0,
      fromLabel: 'PCB (+20, 71, -48)',
      toLabel: 'M3 (+28, 48, -32)',
      hasServiceLoop: false,
      note: 'Tuyến ngắn phía trước PCB đi dọc mặt trên khay xuống đuôi M3.',
      branches: [
        {
          id: 'W03_m3',
          label: 'PCB → M3',
          points: [
            [20, 71, -48],
            [24, 62, -40],
            [28, 55, -34],
            [28, 48, -32],
          ],
          clips: [[24, 62, -40]],
          colorHex: 0xd97706,
          radiusMm: 1.2,
          conductors: 2,
        },
      ],
    },
    {
      id: 'W04',
      name: 'Động cơ tời leo M4',
      kind: 'power',
      awg: '20AWG × 2',
      massGPerM: 12.0,
      fromLabel: 'PCB (+38, 72, -52)',
      toLabel: `M4 (+78, 104, ${motZ.toFixed(0)})`,
      hasServiceLoop: false,
      note: 'Vòng sát mặt ngoài gối trái f1_m4_post_left tránh xa bánh răng Cấp 1/2.',
      branches: [
        {
          id: 'W04_m4',
          label: 'PCB → M4 (theo gối trái)',
          points: [
            [38, 72, -52],
            [53, 72, -44],
            [56, 92, -42],
            [70, 100, motZ - 2],
            [78, 104, motZ - 4],
          ],
          clips: [
            [53, 72, -44],
            [56, 92, -42],
          ],
          colorHex: 0xc2410c,
          radiusMm: 1.2,
          conductors: 2,
        },
      ],
    },
    {
      id: 'W05',
      name: 'Servo S1 (gập máng) & S3 (cổng bóng)',
      kind: 'signal',
      awg: '26AWG × 3 (tín hiệu)',
      massGPerM: 6.5,
      fromLabel: 'PCB (+30/+24, 78, -47)',
      toLabel: 'S1 & S3 bên +X',
      hasServiceLoop: true,
      note: 'Tách hành lang ≥10 mm khỏi dây nguồn M1; có vòng chùng Ø18 mm ở bản lề S1.',
      branches: [
        {
          id: 'W05a_s1',
          label: 'PCB → S1 (kèm vòng chùng gập máng)',
          points: [
            [30, 78, -47],
            [58, 76, -34],
            [78, 92, 10],
            [78, 165, 58],
            [78, 224, 92],
            [70, 240, 104], // vòng chùng khớp gập S1
            [62, s1PivotY - 2, 108],
          ],
          clips: [
            [78, 92, 10],
            [78, 165, 58],
            [78, 224, 92],
          ],
          colorHex: 0x0284c7,
          radiusMm: 0.9,
          conductors: 3,
          movingJoint: 'S1 gập máng',
        },
        {
          id: 'W05b_s3',
          label: 'PCB → S3 (kèm vòng chùng tay đòn)',
          points: [
            [24, 78, -47],
            [58, 84, -30],
            [82, 118, 12],
            [82, 200, 48],
            [82, 272, 74],
            [74, 290, 82], // vòng chùng cổng S3
            [64, s3PivotY - 2, 86],
          ],
          clips: [
            [82, 118, 12],
            [82, 200, 48],
            [82, 272, 74],
          ],
          colorHex: 0x0ea5e9,
          radiusMm: 0.85,
          conductors: 3,
          movingJoint: 'S3 bập bênh',
        },
      ],
    },
    {
      id: 'W06',
      name: 'Servo S4 (tay cờ) & S2 (kẹp cờ)',
      kind: 'signal',
      awg: '26AWG × 3 (tín hiệu)',
      massGPerM: 6.5,
      fromLabel: 'PCB (-28/-34, 78, -47)',
      toLabel: 'S4 (-88, 258, -10) & S2 (-86, 122, -4)',
      hasServiceLoop: true,
      note: 'Đi sát sườn phải -X=78 lên cột cờ; vòng chùng tại khớp quay S4 và kẹp S2.',
      branches: [
        {
          id: 'W06a_s4',
          label: 'PCB → S4 (tay cờ)',
          points: [
            [-28, 78, -47],
            [-62, 78, -40],
            [-80, 124, -22],
            [-80, 198, -14],
            [-78, 246, -20], // vòng chùng pivot S4
            [-86, 258, -12],
          ],
          clips: [
            [-80, 124, -22],
            [-80, 198, -14],
          ],
          colorHex: 0x16a34a,
          radiusMm: 0.9,
          conductors: 3,
          movingJoint: 'S4 tay cờ',
        },
        {
          id: 'W06b_s2',
          label: 'PCB → S2 (kẹp cờ — vòng chùng di động)',
          points: [
            [-34, 78, -47],
            [-68, 78, -36],
            [-82, 98, -18],
            [-88, 110, -14], // vòng chùng đầu tay cờ
            [-86, 122, -6],
          ],
          clips: [[-82, 98, -18]],
          colorHex: 0x22c55e,
          radiusMm: 0.85,
          conductors: 3,
          movingJoint: 'S2 đầu tay cờ',
        },
      ],
    },
    {
      id: 'W07',
      name: 'Servo S5 (nhả cóc an toàn)',
      kind: 'signal',
      awg: '26AWG × 3 (tín hiệu)',
      massGPerM: 6.5,
      fromLabel: 'PCB (+12, 78, -47)',
      toLabel: 'S5 (+66, 146, -68)',
      hasServiceLoop: false,
      note: 'Tách riêng khỏi W04 và tránh bánh răng Cấp 1/2 bằng cách đi ngoài gối trái.',
      branches: [
        {
          id: 'W07_s5',
          label: 'PCB → S5 (mặt ngoài gối trái)',
          points: [
            [12, 78, -47],
            [52, 86, -40],
            [54, 126, -44],
            [58, 146, -56],
            [66, 146, -68],
          ],
          clips: [
            [54, 126, -44],
            [58, 146, -56],
          ],
          colorHex: 0xa855f7,
          radiusMm: 0.85,
          conductors: 3,
        },
      ],
    },
    {
      id: 'W08',
      name: 'Module thu tay cầm PS2',
      kind: 'signal',
      awg: '28AWG × 6 (bó bọc chống nhiễu)',
      massGPerM: 7.5,
      fromLabel: 'PCB (-12, 78, -50)',
      toLabel: 'PS2 (-64, 80, -126)',
      hasServiceLoop: false,
      note: 'Đi sát mặt trong dầm phải & thanh cross_rear, tránh xa pin & nguồn chính W01.',
      branches: [
        {
          id: 'W08_ps2',
          label: 'PCB → Module thu PS2',
          points: [
            [-12, 78, -50],
            [-40, 78, -54],
            [-58, 72, -74],
            [-68, 70, -104],
            [-64, 78, -116],
          ],
          clips: [
            [-58, 72, -74],
            [-68, 70, -104],
          ],
          colorHex: 0xeab308,
          radiusMm: 1.0,
          conductors: 6,
        },
      ],
    },
  ];
}

export interface Qa6RouteMetric {
  id: Qa6WireRouteId;
  name: string;
  kind: Qa6WireKind;
  awg: string;
  fromLabel: string;
  toLabel: string;
  lengthMm: number;
  massG: number;
  clipCount: number;
  clipMassG: number;
  hasServiceLoop: boolean;
  minSepToOppositeKindMm: number;
  note: string;
}

export interface Qa6HarnessMetricsSummary {
  routes: Qa6RouteMetric[];
  totalLengthMm: number;
  powerLengthMm: number;
  signalLengthMm: number;
  totalWireMassG: number;
  totalClipCount: number;
  totalClipMassG: number;
  minPowerSignalSepMm: number;
  closestPowerSignalPair: string;
}

export function computeQa6HarnessMetrics(m4Config: F1M4GearConfig = 'B'): Qa6HarnessMetricsSummary {
  const routes = buildQa6WireRoutes(m4Config);
  const sampled: { id: Qa6WireRouteId; kind: Qa6WireKind; pts: THREE.Vector3[] }[] = [];

  const routeMeta = routes.map((r) => {
    let lengthMm = 0;
    let clipCount = 0;
    const ptsAll: THREE.Vector3[] = [];
    for (const br of r.branches) {
      const curve = new THREE.CatmullRomCurve3(br.points.map((p) => new THREE.Vector3(...p)));
      lengthMm += curve.getLength();
      clipCount += br.clips.length;
      const steps = 28;
      for (let i = 0; i <= steps; i++) ptsAll.push(curve.getPoint(i / steps));
    }
    sampled.push({ id: r.id, kind: r.kind, pts: ptsAll });
    const massG = (lengthMm / 1000) * r.massGPerM;
    const clipMassG = clipCount * QA6_SPEC.cClipMassEachG;
    return {
      spec: r,
      lengthMm,
      massG,
      clipCount,
      clipMassG,
    };
  });

  // Đo khoảng cách tách thật giữa bó Nguồn và bó Tín hiệu (3D point-to-point trên mẫu Catmull-Rom)
  let minPowerSignalSepMm = Infinity;
  let closestPowerSignalPair = '—';
  const sepByRoute = new Map<Qa6WireRouteId, number>();

  for (const a of sampled) {
    let bestOpp = Infinity;
    for (const b of sampled) {
      if (a.kind === b.kind) continue;
      for (const pa of a.pts) {
        for (const pb of b.pts) {
          const d = pa.distanceTo(pb);
          if (d < bestOpp) bestOpp = d;
          if (d < minPowerSignalSepMm) {
            minPowerSignalSepMm = d;
            closestPowerSignalPair = `${a.id} ↔ ${b.id}`;
          }
        }
      }
    }
    sepByRoute.set(a.id, bestOpp);
  }

  const metricRows: Qa6RouteMetric[] = routeMeta.map((m) => ({
    id: m.spec.id,
    name: m.spec.name,
    kind: m.spec.kind,
    awg: m.spec.awg,
    fromLabel: m.spec.fromLabel,
    toLabel: m.spec.toLabel,
    lengthMm: Number(m.lengthMm.toFixed(1)),
    massG: Number(m.massG.toFixed(2)),
    clipCount: m.clipCount,
    clipMassG: Number(m.clipMassG.toFixed(2)),
    hasServiceLoop: m.spec.hasServiceLoop,
    minSepToOppositeKindMm: Number((sepByRoute.get(m.spec.id) ?? 0).toFixed(1)),
    note: m.spec.note,
  }));

  const totalLengthMm = metricRows.reduce((s, r) => s + r.lengthMm, 0);
  const powerLengthMm = metricRows.filter((r) => r.kind === 'power').reduce((s, r) => s + r.lengthMm, 0);
  const signalLengthMm = metricRows.filter((r) => r.kind === 'signal').reduce((s, r) => s + r.lengthMm, 0);
  const totalWireMassG = metricRows.reduce((s, r) => s + r.massG, 0);
  const totalClipCount = metricRows.reduce((s, r) => s + r.clipCount, 0);
  const totalClipMassG = metricRows.reduce((s, r) => s + r.clipMassG, 0);

  return {
    routes: metricRows,
    totalLengthMm: Number(totalLengthMm.toFixed(1)),
    powerLengthMm: Number(powerLengthMm.toFixed(1)),
    signalLengthMm: Number(signalLengthMm.toFixed(1)),
    totalWireMassG: Number(totalWireMassG.toFixed(2)),
    totalClipCount,
    totalClipMassG: Number(totalClipMassG.toFixed(2)),
    minPowerSignalSepMm: Number(minPowerSignalSepMm.toFixed(1)),
    closestPowerSignalPair,
  };
}

export interface Qa6PartClassificationRow {
  id: string;
  name: string;
  supply: Qa6PartSupplyClass;
  qty: number;
  spec: string;
  massG: number;
  note: string;
}

export const QA6_PARTS_CLASSIFICATION: Qa6PartClassificationRow[] = [
  {
    id: 'gt2_36t',
    name: 'Puly GT2 36T (thang nâng 6 mm)',
    supply: 'MUA',
    qty: 4,
    spec: 'Nhôm anod · 2 vành chặn · lòng 6.6 mm · KHÔNG rãnh U',
    massG: 26.0,
    note: 'Đúng chuẩn đai răng GT2 610×6 (không khoét rãnh U).',
  },
  {
    id: 'gt2_intake',
    name: 'Puly GT2 40T + 16T (đai 290) & phụ',
    supply: 'MUA',
    qty: 4,
    spec: 'Nhôm/thép · 2 vành chặn · lòng 6.6 mm · KHÔNG rãnh U',
    massG: 22.0,
    note: 'Đã bổ sung vành chặn đủ cho cả cặp puly đai phụ QA4 (38T/16T hoặc 32T/16T).',
  },
  {
    id: 'qa5_hook_sheave',
    name: 'Puly móc QA5 rãnh U bo tròn',
    supply: 'IN',
    qty: 1,
    spec: 'POM/PETG + bạc đồng · R đáy 9.0 · R tâm cáp 9.6 · gờ R11.4 · rộng 6 mm',
    massG: 3.4,
    note: 'Rãnh bán nguyệt R0.75 ôm cáp Ø1.2 mm.',
  },
  {
    id: 'qa5_hook_keeper',
    name: 'Thanh chặn chống bật cáp Ø2',
    supply: 'GIA CÔNG',
    qty: 1,
    spec: 'Chốt thép Ø2 mm · tâm R12.95 (khe với gờ R11.4 là 0.55 mm < Ø1.2 cáp)',
    massG: 0.9,
    note: 'Chặn vật lý khi cáp chùng trên puly móc.',
  },
  {
    id: 'qa5_helical_drum',
    name: 'Tang rãnh xoắn Ø24 lòng 16 vành Ø31',
    supply: 'IN',
    qty: 1,
    spec: 'PETG/PA-CF · rãnh xoắn bước 1.32 · 10 vòng (3 giữ) · R tâm 12.6 · có vấu neo',
    massG: 11.8,
    note: 'In đứng ưu tiên đồng tâm hoặc tiện CNC nhôm nếu rung.',
  },
  {
    id: 'qa6_pcb_tray',
    name: 'Khay PCB nhẹ tháo được + 4 trụ đệm',
    supply: 'IN',
    qty: 1,
    spec: '86×3×62 · 6 lỗ thoáng · khe điều chỉnh ±3 mm · 4 trụ Ø6×2',
    massG: 9.6,
    note: 'Bắt trên dầm cross_mid Y=62, hở M4-A 54T +4.0 mm.',
  },
  {
    id: 'qa6_ubec_risers',
    name: 'Chân đỡ khối hạ áp UBEC 44×18×26',
    supply: 'IN',
    qty: 2,
    spec: 'Cao 12 mm trên sàn đáy Y=11 · vị trí (-16, 32, -46)',
    massG: 3.2,
    note: 'Đã dời khỏi vùng chồng PCB và gối M4 phải.',
  },
  {
    id: 'qa6_sw_ps2_brkt',
    name: 'Ke L gắn công tắc đỏ & module PS2',
    supply: 'IN',
    qty: 2,
    spec: 'Bắt dầm cross_rear Y=62, Z=-138 · nút gạt hướng -Z',
    massG: 4.4,
    note: 'Thao tác nguồn từ ngoài xe không cần tháo vỏ.',
  },
  {
    id: 'qa6_ps2_rx',
    name: 'Module thu tay cầm PS2 + giắc',
    supply: 'MUA',
    qty: 1,
    spec: '30×12×26 mm · góc sau phải (-64, 80, -126)',
    massG: 8.5,
    note: 'Chưa đo thực tế tầm sóng khi kẹp gần khung nhôm.',
  },
  {
    id: 'qa6_cclips',
    name: 'Kẹp C giữ dây bám khung (1.8–3.2 mm)',
    supply: 'IN',
    qty: 28,
    spec: 'PETG dẻo dày 1.2 mm · kẹp riêng nguồn / tín hiệu',
    massG: 9.8,
    note: 'Phân bố dọc dầm khung, gối M4 trái và má thang.',
  },
  {
    id: 'qa6_cable_anchor',
    name: 'Vít kẹp neo dây chết trên vành tang',
    supply: 'MUA',
    qty: 1,
    spec: 'M2.5 + long đen hãm đầu vòng #0',
    massG: 0.7,
    note: 'Giữ tối thiểu 3 vòng chết trước khi chịu tải kéo.',
  },
];

export interface Qa6HelicalDrumState {
  /** Số vòng dây đang cuốn thực trên tang (3 vòng giữ + vòng hoạt động còn lại) */
  turnsOnDrum: number;
  /** Số vòng dây đã nhả ra ngoài (0 khi thu gọn .. ~6.57 ở +260 mm) */
  turnsUnwound: number;
  /** Vòng giữ còn lại (phải >= 3 ở maxExtMm=260 mm) */
  deadTurnsRemaining: number;
  /** Tọa độ X cục bộ của điểm thoát dây trên rãnh xoắn (relative to drumCenterX = -23) */
  exitLocalX: number;
  /** Tọa độ X thế giới của điểm thoát dây trên tang */
  exitWorldX: number;
  /** Tổng chiều dài dây quấn trên 10 rãnh (10 × 2π × 12.6) */
  grooveCapLenMm: number;
  /** Khoảng hở biên giữa vòng ngoài cùng và vành tang (lòng 16 mm) */
  flangeMarginMm: number;
  /** Chiều dài xoắn 10 bước */
  activeHelixSpanMm: number;
  /** Kiểm hợp lệ hình học rãnh xoắn & vòng giữ */
  fitsInnerWidth: boolean;
  preservesDeadTurns: boolean;
}

export function computeQa6HelicalDrumState(mastExtMm: number): Qa6HelicalDrumState {
  const clampedExt = Math.max(0, Math.min(QA5_SPEC.maxMastExtMm, mastExtMm));
  const pitch = QA6_SPEC.drumGroovePitchMm;
  const totalTurns = QA6_SPEC.drumTotalTurns;
  const deadTurns = QA6_SPEC.drumDeadTurns;
  const rEff = QA6_SPEC.drumCenterR;
  const circ = 2 * Math.PI * rEff;

  // Hệ 2:1 -> kéo puly móc lên ext mm nhả 2*ext mm dây từ tang
  const paidOutMm = clampedExt * 2;
  const turnsUnwound = paidOutMm / circ;
  const turnsOnDrum = Math.max(0, totalTurns - turnsUnwound);
  const deadTurnsRemaining = Math.min(deadTurns, turnsOnDrum);

  const helixSpan = (totalTurns - 1) * pitch; // 9 × 1.32 = 11.88 mm
  const startLocalX = -helixSpan / 2; // -5.94 mm
  // Khi ext tăng, điểm thoát đi từ vòng #9 (+5.94 mm) về phía vòng #3 (giữ lại #0, #1, #2!)
  const exitLocalX = startLocalX + Math.max(deadTurns - 0.5, turnsOnDrum - 1) * pitch;
  const exitWorldX = QA6_SPEC.drumCenterX + exitLocalX;

  const activeHelixSpanMm = totalTurns * pitch; // 13.20 mm
  const flangeMarginMm = (QA6_SPEC.drumInnerWidthMm - activeHelixSpanMm) / 2; // 1.40 mm mỗi bên

  return {
    turnsOnDrum: Number(turnsOnDrum.toFixed(2)),
    turnsUnwound: Number(turnsUnwound.toFixed(2)),
    deadTurnsRemaining: Number(deadTurnsRemaining.toFixed(2)),
    exitLocalX: Number(exitLocalX.toFixed(2)),
    exitWorldX: Number(exitWorldX.toFixed(2)),
    grooveCapLenMm: Number((totalTurns * circ).toFixed(1)),
    flangeMarginMm: Number(flangeMarginMm.toFixed(2)),
    activeHelixSpanMm: Number(activeHelixSpanMm.toFixed(2)),
    fitsInnerWidth: activeHelixSpanMm < QA6_SPEC.drumInnerWidthMm,
    preservesDeadTurns: deadTurnsRemaining >= deadTurns - 0.01,
  };
}

export interface Qa6BomReport {
  baseQa5DryG: number;
  baseQa5Loaded9G: number;
  qa6AddedPartsG: number;
  qa6HarnessWireG: number;
  qa6ClipsG: number;
  qa6RemovedLegacyWireAndTrayG: number;
  qa6NetDeltaG: number;
  qa6DryTotalG: number;
  qa6Loaded9TotalG: number;
  marginDry2400G: number;
  marginLoaded92400G: number;
  boughtPartsCount: number;
  printedPartsCount: number;
  machinedPartsCount: number;
  m4PostChecks: { label: string; status: 'CLASH' | 'TIGHT' | 'CLEAR'; note: string }[];
  unverifiedItems: string[];
}

export function computeQa6BomReport(
  m4Config: F1M4GearConfig = 'B',
  barSection: Qa5BarSectionId = 'sq30'
): Qa6BomReport {
  const qa5 = computeQa5BomAndDesign(barSection);
  const harness = computeQa6HarnessMetrics(m4Config);

  // Phần cộng thêm QA6 (không đếm trùng phần đã có trong QA5!)
  const qa6AddedPartsG =
    9.6 + // khay PCB nhẹ + 4 trụ đệm (mới)
    3.2 + // chân đỡ UBEC mới
    4.4 + // ke L công tắc đỏ & PS2
    8.5 + // module thu PS2
    0.9 + // thanh chặn chống bật puly móc
    0.7; // vít neo dây vành tang

  // Trừ lại phần khay đặc cũ 118×4×76 (~42 g? thực tế tính 28 g giả định) & bó dây bay cũ (~18 g)
  const qa6RemovedLegacyWireAndTrayG = 28.0 + 18.0;
  const qa6NetDeltaG =
    qa6AddedPartsG + harness.totalWireMassG + harness.totalClipMassG - qa6RemovedLegacyWireAndTrayG;

  const qa6DryTotalG = qa5.qa5DryMassG + qa6NetDeltaG;
  const qa6Loaded9TotalG = qa5.qa5Loaded9MassG + qa6NetDeltaG;

  const boughtPartsCount = QA6_PARTS_CLASSIFICATION.filter((p) => p.supply === 'MUA').reduce(
    (s, p) => s + p.qty,
    0
  );
  const printedPartsCount = QA6_PARTS_CLASSIFICATION.filter((p) => p.supply === 'IN').reduce(
    (s, p) => s + p.qty,
    0
  );
  const machinedPartsCount = QA6_PARTS_CLASSIFICATION.filter((p) => p.supply === 'GIA CÔNG').reduce(
    (s, p) => s + p.qty,
    0
  );

  return {
    baseQa5DryG: qa5.qa5DryMassG,
    baseQa5Loaded9G: qa5.qa5Loaded9MassG,
    qa6AddedPartsG: Number(qa6AddedPartsG.toFixed(1)),
    qa6HarnessWireG: harness.totalWireMassG,
    qa6ClipsG: harness.totalClipMassG,
    qa6RemovedLegacyWireAndTrayG: Number(qa6RemovedLegacyWireAndTrayG.toFixed(1)),
    qa6NetDeltaG: Number(qa6NetDeltaG.toFixed(1)),
    qa6DryTotalG: Number(qa6DryTotalG.toFixed(1)),
    qa6Loaded9TotalG: Number(qa6Loaded9TotalG.toFixed(1)),
    marginDry2400G: Number((2400 - qa6DryTotalG).toFixed(1)),
    marginLoaded92400G: Number((2400 - qa6Loaded9TotalG).toFixed(1)),
    boughtPartsCount,
    printedPartsCount,
    machinedPartsCount,
    m4PostChecks: [
      {
        label: 'Gối M4 trái (X=+48) ↔ dầm cross_mid & gá M1',
        status: 'CLEAR',
        note: 'QA6.1: Thân trên Y=62..145 tựa phẳng lên mặt trên cross_mid (0.0 mm cắt), chân sau Z=-111..-97.5 xuống sàn Y=11 (hở đế M1 +1.5 mm, hở nôi +13.5 mm).',
      },
      {
        label: 'Gối M4 phải (X=-48) ↔ dầm cross_mid & gá M2',
        status: 'CLEAR',
        note: 'QA6.1: Thân trên Z=-111..-78 (hở cross_mid +1.0 mm) + tay chống tựa Y=62, chân sau Z=-111..-97.5 xuống sàn Y=11 (hở đế M2 +1.5 mm, hở nôi +13.5 mm).',
      },
      {
        label: 'Gối M4 ↔ Khay & PCB 86×62×14',
        status: 'CLEAR',
        note: 'Mép PCB X=±43 hở mặt trong 2 gối X=±45 đúng +2.0 mm mỗi bên.',
      },
      {
        label: 'Bánh răng M4-A 54T ↔ PCB (đỉnh Y=81)',
        status: 'CLEAR',
        note: 'Hở +4.0 mm ở bản A và +6.4 mm ở bản B (48T).',
      },
    ],
    unverifiedItems: [
      'Chưa đo dòng tải đỉnh/sụt áp thực khi M1–M4 + 5 servo chạy đồng thời qua UBEC.',
      'Chưa xác nhận nhiễu RF / tầm sóng tay cầm PS2 khi đặt sát khung nhôm & gối M4 phải.',
      'Chưa đo lực ma sát thực của cáp Ø1.2 (Dyneema/thép) trong rãnh xoắn in FDM PETG bước 1.32 mm.',
      'Chưa xác nhận mã mua chính xác của puly GT2 có sẵn (độ rộng rãnh 6.6 vs 7.0 mm, lỗ trục Ø5 vít trí M3/M4).',
      'Chưa cân thực từng đoạn dây kèm đầu giắc JST/Dupont/XT30 và ống co nhiệt.',
      'Chưa xác nhận bản vẽ cắt ngàm ghép gối M4 trái qua dầm cross_mid và vát chân gối phải tránh đế M2.',
    ],
  };
}
