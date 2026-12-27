/**
 * QA7 Gá 9 động cơ (M1–M4, S1–S5) cho 3D Studio F1-610 toàn xe.
 *
 * NGUYÊN TẮC TRUNG THỰC:
 *  - KHÔNG gán PASS mặc định.
 *  - Thông số đã chốt từ người dùng được ghi rõ [ĐÃ CHỐT];
 *    mọi tâm lỗ/offset chưa đo trên phần cứng thật đều được tham số hóa và gắn nhãn [CHỜ ĐO].
 *  - Mỗi gá có đường truyền lực liên tục về dầm khung thật, nôi U mở/lắp chống xoay,
 *    mặt tựa tai, nắp/đai tháo rời, lỗ xuyên hình học thật, vít + long đen + ổ giữ đai ốc,
 *    khe ra dây và vùng chừa tua vít.
 */
import type { F1MountId } from '../scene/f1Mounts';

export const QA7_PARAM_SPECS = {
  tt90: {
    model: 'TT vàng đơn kim loại 1:90',
    confirmed: {
      bodyLenMm: 64.5,
      bodyHeightMm: 22.4,
      bodyThickMm: 18.8,
      holeDiaMm: 3.0,
      holePitchMm: 17.3,
    },
    pendingMeasure: {
      shaftToFrontFaceMm: 11.0, // [CHỜ ĐO] khoảng từ tâm trục ra tới mặt trước hộp số
      mountHoleFromShaftZMm: 18.5, // [CHỜ ĐO] tâm 2 lỗ Ø3 tính từ tâm trục ra theo chiều thân
      antiRotBossOffsetZMm: 29.5, // [CHỜ ĐO] vị trí chốt nhựa định vị chống xoay trên vỏ TT
      shaftFlatAcrossMm: 3.7, // [CHỜ ĐO] cần đo thước kẹp lô thực tế
      wireExitSlotWidthMm: 7.0, // [CHỜ ĐO] độ rộng khe luồn dây đuôi motor + giắc
    },
  },
  mg996r: {
    model: 'MG996R định vị 180°',
    confirmed: {
      earSpanMm: 54.1,
      bodyWidthMm: 19.9,
      totalHeightMm: 43.9,
    },
    pendingMeasure: {
      bodyLenMm: 40.7, // [CHỜ ĐO] theo từng lô clone MG996R
      bodyHeightMm: 38.0, // [CHỜ ĐO] mặt đáy hộp tới đỉnh nắp hộp
      earTopOffsetMm: 10.5, // [CHỜ ĐO] khoảng mặt tai tới đỉnh đầu trục
      earHolePitchLongMm: 48.0, // [CHỜ ĐO] tâm lỗ tai theo chiều dài
      earHolePitchShortMm: 10.0, // [CHỜ ĐO] tâm lỗ tai theo chiều rộng
      shaftOffsetZMm: 10.0, // [CHỜ ĐO] độ lệch tâm trục ra so với giữa thân
      wireExitNotchMm: 6.5, // [CHỜ ĐO] rãnh luồn 3 lõi servo cạnh đuôi
    },
  },
  mg90s: {
    model: 'MG90S định vị',
    confirmed: {
      bodyLenMm: 22.8,
      bodyWidthMm: 12.2,
      bodyHeightMm: 28.5,
      earSpanMm: 32.5,
    },
    pendingMeasure: {
      totalHeightWithHornMm: 35.5, // [CHỜ ĐO] tùy tay horn lắp thực
      earTopOffsetMm: 8.0, // [CHỜ ĐO] khoảng mặt tai tới đỉnh nắp hộp
      earHolePitchMm: 27.6, // [CHỜ ĐO] tâm 2 lỗ tai (hoặc rãnh trượt ±3 mm)
      shaftOffsetZMm: 5.6, // [CHỜ ĐO] độ lệch tâm trục ra so với giữa thân
      wireExitNotchMm: 5.5, // [CHỜ ĐO] rãnh ra dây servo
    },
  },
} as const;

export interface Qa7MountSpecRow {
  id: F1MountId;
  actuatorType: 'TT 1:90' | 'MG996R' | 'MG90S';
  role: string;
  targetFrameBeam: string;
  loadPathSummary: string;
  fasteners: string;
  holes: string;
  installDir: string;
  functionalAngle: string;
  toolClearance: string;
  removableFeature: string;
  addedBracketMassG: number;
  waitingMeasurements: string[];
}

export const QA7_MOUNT_TABLE: Record<F1MountId, Qa7MountSpecRow> = {
  M1: {
    id: 'M1',
    actuatorType: 'TT 1:90',
    role: 'Bánh trái chủ động Ø65',
    targetFrameBeam: 'chassis_deck_rear (Y=11) & đỉnh chassis_rail_left (Y=62)',
    loadPathSummary: 'Thân TT → nôi U 3 mm → đế bậc bắc cầu yên ngựa + 2 gân tam giác qua đỉnh rail_left Y=62 (không xuyên dầm). Đế ngoài thu span=22 (X[84.5,106.5]) hở hub bánh +3.0 mm, ống đệm khít giữa 2 ổ.',
    fasteners: '2×M3×28 (nôi+long đen+đai ốc), 2×M3 đai ôm, 4×M3 gối bi (dưới đế ngoài), 2×M3 đỉnh cầu yên ngựa, 2×M3 trí khớp nối',
    holes: '2×Ø3.2 bước 17.3 (lỗ xuyên thật) · 2×Ø3.2 đỉnh cầu · khe ra dây đuôi 7×8 mm',
    installDir: 'Thả từ trên xuống (+Y→-Y), siết đai ôm trên & 2 vít đỉnh cầu',
    functionalAngle: 'Quay liên tục 360° (bánh Ø65, công-xôn 19.5 mm từ gối ngoài)',
    toolClearance: 'Tua vít ngang phía TRONG (-X) & dọc +Y phía trên (hở hoàn toàn)',
    removableFeature: 'Đai chữ L ôm thân tháo độc lập không tháo gối bi bánh',
    addedBracketMassG: 5.4,
    waitingMeasurements: ['Tâm 2 lỗ Ø3 so với trục ra', 'Vị trí chốt chống xoay', 'Độ cứng công-xôn trục Ø5 (19.5 mm)', 'CAD hốc mâm/hub/vít bánh thực tế'],
  },
  M2: {
    id: 'M2',
    actuatorType: 'TT 1:90',
    role: 'Bánh phải chủ động Ø65',
    targetFrameBeam: 'chassis_deck_rear (Y=11) & đỉnh chassis_rail_right (Y=62)',
    loadPathSummary: 'Đối xứng M1: đế bậc bắc cầu yên ngựa + 2 gân qua đỉnh rail_right Y=62. Đế ngoài thu span=22 (X[-106.5,-84.5]) hở hub bánh +3.0 mm, ống đệm giữa 2 ổ.',
    fasteners: '2×M3×28 (long đen+đai ốc), 2×M3 đai ôm, 4×M3 gối bi, 2×M3 đỉnh cầu yên ngựa, 2×M3 trí khớp nối',
    holes: '2×Ø3.2 bước 17.3 (lỗ xuyên thật) · 2×Ø3.2 đỉnh cầu · khe ra dây đuôi 7×8 mm',
    installDir: 'Thả từ trên xuống (+Y→-Y), siết đai ôm & đỉnh cầu',
    functionalAngle: 'Quay liên tục 360° (bánh Ø65, công-xôn 19.5 mm từ gối ngoài)',
    toolClearance: 'Tua vít ngang phía TRONG (+X) & dọc +Y phía trên (hở hoàn toàn)',
    removableFeature: 'Đai ôm tháo độc lập; hở gối M4 phải & bánh phải',
    addedBracketMassG: 5.4,
    waitingMeasurements: ['Tâm 2 lỗ Ø3 so với trục ra', 'Vị trí chốt chống xoay', 'Độ cứng công-xôn trục Ø5 (19.5 mm)', 'CAD hốc mâm/hub/vít bánh thực tế'],
  },
  M3: {
    id: 'M3',
    actuatorType: 'TT 1:90',
    role: 'Thang nâng GT2-610 & rulo trước Ø60',
    targetFrameBeam: 'chassis_deck_rear (Y=11)',
    loadPathSummary: 'Nôi U 3 mm → 2 trụ chống đứng có gân tam giác → đế M3 ngồi khít deckRear Y=11 (hết hở +0.8 mm).',
    fasteners: '2×M3×28 (long đen+đai ốc), 2×M3 đai ôm, 4×M3 gối bi, 1×M3 khóa rãnh tăng đai',
    holes: '2×Ø3.2 bước 17.3 · rãnh tăng đai · khe ra dây 7×8 mm',
    installDir: 'Lắp từ +Y; tháo đai trên & 2 vít Ø3 trượt motor sang +Z',
    functionalAngle: 'Quay liên tục 360° (qua răng 20:20 đảo chiều + đai 16:40)',
    toolClearance: 'Tua vít trên xuống +Y & ngang +X phía ngoài gá',
    removableFeature: 'Đai ôm tháo độc lập; chỉnh căng đai không tháo nôi',
    addedBracketMassG: 6.4,
    waitingMeasurements: ['Độ lệch tâm lỗ puly 16T/40T', 'Hành trình lò xo tăng đai thực'],
  },
  M4: {
    id: 'M4',
    actuatorType: 'TT 1:90',
    role: 'Tang tời leo 2 cấp bánh răng 8:1',
    targetFrameBeam: 'chassis_cross_mid (Y=62, Z=-77..-67)',
    loadPathSummary: 'Nôi U 3 mm → trụ đỡ bệ có gân tam giác (Y=62..89.8) → mặt trên cross_mid Y=62 (hết hở +4 mm).',
    fasteners: '2×M3×28 (long đen+đai ốc), 2×M3 đai ôm, 2×M3 gối bi ngoài, 4×M3 chân bệ cross_mid',
    holes: '2×Ø3.2 bước 17.3 · 4×Ø3.2 chân bệ cross_mid · khe ra dây 7×8 mm',
    installDir: 'Lắp từ +X/+Y sau khi tháo nắp che bánh răng Cấp 1',
    functionalAngle: 'Quay thuận/nghịch tời (có cóc kép khóa cơ giữ tải)',
    toolClearance: 'Tua vít từ phía +X ngoài xe, không bị PCB che',
    removableFeature: 'Đai ôm trên tháo độc lập; rút motor theo trục -X/+X không tháo tang',
    addedBracketMassG: 5.2,
    waitingMeasurements: ['Vị trí motZ bản A vs B thực tế sau gia công', 'Lực siết vít trí moay-ơ'],
  },
  S1: {
    id: 'S1',
    actuatorType: 'MG996R',
    role: 'Gập/mở máng xả bóng',
    targetFrameBeam: 'chassis_deck_front_left (Y=11) & f1_u_post_3 (đối diện)',
    loadPathSummary: 'HẾT LƠ LỬNG 41.6 mm: tai MG996R → giá chữ U → trụ đứng nhôm 4.5×8 + gân tam giác → đế bắt sàn Y=11; gối đối diện nối ngang f1_u_post_3.',
    fasteners: '4×M3×12 (tai + long đen + đai ốc), 2×M3 đế sàn Y=11, 2×M3 gối bi đối diện',
    holes: '4×Ø3.2 (bước 48×10 [CHỜ ĐO]) · hốc thân 41.5×20.5 · khe ra dây 6.5 mm',
    installDir: 'Đặt thân từ -X vào hốc chữ U, siết 4 vít tai từ +X',
    functionalAngle: '0° (xả) ↔ +82° (gập thu gọn trong bao ≤295)',
    toolClearance: 'Tua vít ngang +X/-X ngoài máng xả; không chạm tay S3 phía trên',
    removableFeature: 'Tháo 4 vít tai rút MG996R độc lập, máng vẫn treo trên gối bi đối diện',
    addedBracketMassG: 16.5,
    waitingMeasurements: ['Tâm 4 lỗ tai 48×10 mm', 'Offset trục 10 mm', 'Bề rộng hốc tai thực'],
  },
  S2: {
    id: 'S2',
    actuatorType: 'MG90S',
    role: 'Kẹp/nhả cán cờ (đầu tay S4)',
    targetFrameBeam: 'Đầu khớp hình bình hành tay cờ S4 → chassis_rail_right (Y=62)',
    loadPathSummary: 'Đệm vai đồng tỳ cứng 0.00 mm (lX=12.70) lên mặt ngoài tay S4 (khe +0.40 mm chỉ ở mặt +Z không tải) → cầu nối/clevis → giá S2 → trụ S4 → rail_right Y=62.',
    fasteners: '2×M2.5×10 (tai + long đen + đai ốc), 2×M3 kẹp giá S2 lên đầu tay S4, 2× chốt Ø3 khớp bình hành',
    holes: '2×Ø2.7 (bước 27.6 [CHỜ ĐO]) · 2×Ø3.2 kẹp clevis · hốc thân 23.4×12.8 · khe ra dây 5.5 mm',
    installDir: 'Đút thân từ +X vào đầu tay, bắt 2 vít tai từ -X và 2 M3 kẹp clevis',
    functionalAngle: 'Đi theo góc tay S4 (0°..90°), thân kẹp luôn đứng thẳng 0°',
    toolClearance: 'Thoáng hoàn toàn ở mặt -X ngoài xe',
    removableFeature: 'Tháo 2 vít tai rút MG90S không tháo tay hình bình hành',
    addedBracketMassG: 9.8,
    waitingMeasurements: ['Bề rộng tai 2 lỗ 27.6 mm', 'Tải mô-men giữ cờ thực tế', 'Độ dài dây chùng quanh khớp S4'],
  },
  S3: {
    id: 'S3',
    actuatorType: 'MG90S',
    role: 'Chặn kép định lượng 1 bóng FIFO',
    targetFrameBeam: 'Giá S1 → trụ qa7_s1_post → chassis_deck_front_left (Y=11)',
    loadPathSummary: 'HẾT LƠ LỬNG 40.6 mm: MG90S → ray chỉnh ±3 mm → trụ nối đứng + gân tam giác → đỉnh giá S1 → trụ đứng xuống sàn Y=11.',
    fasteners: '2×M2.5×10 (rãnh ±3 mm + long đen + đai ốc), 2×M3 khóa ray chỉnh cao, 2×M3 trụ nối',
    holes: '2×rãnh 3.0×8.0 ±3 mm · 2×rãnh đứng 3.0×7.5 · khe ra dây 5.5 mm',
    installDir: 'Lắp ngang từ -X, chỉnh cao/dọc ±3 mm trước khi khóa đai ốc',
    functionalAngle: '-40° (chặn sau/mở trước) ↔ +40° (chặn trước/mở sau)',
    toolClearance: 'Tua vít ngang +X/-X (chừa hở tay bập bênh X=86..117)',
    removableFeature: 'Tháo 2 vít tai rút MG90S không đổi chuẩn ray chỉnh',
    addedBracketMassG: 4.1,
    waitingMeasurements: ['Tâm lỗ tai MG90S thực', 'Góc dừng cơ khí horn', 'Khe rơ bánh răng'],
  },
  S4: {
    id: 'S4',
    actuatorType: 'MG996R',
    role: 'Nâng/hạ tay cờ hình bình hành',
    targetFrameBeam: 'chassis_rail_right (Y=62) & f1_u_post_1 (gối đỡ đối diện)',
    loadPathSummary: 'Tai MG996R → giá U → bệ ngang + trụ đứng + 2 gân chéo tăng cứng → đế mặt trên rail_right Y=62 (bắt 2 M3 neo xuống dầm); gối đối diện tựa phẳng lên f1_u_post_1.',
    fasteners: '4×M3×12 (tai + long đen + đai ốc), 2×M3 neo đế rail_right, 2×M3 gối đỡ phụ',
    holes: '4×Ø3.2 (bước 48×10 [CHỜ ĐO]) · 2×Ø3.2 neo đế · hốc thân 41.5×20.5 · khe ra dây 6.5 mm',
    installDir: 'Lắp từ +X vào giá U, siết 4 vít tai từ -X',
    functionalAngle: '0° (thu dọc thân) ↔ 90° (vươn ra trước cắm cờ)',
    toolClearance: 'Tua vít mặt -X hoàn toàn trống (ngoài bánh phải)',
    removableFeature: 'Tháo 4 vít tai độc lập; tay cờ đỡ bởi trục bi đối diện',
    addedBracketMassG: 19.4,
    waitingMeasurements: ['Chiều dài tay cờ thực tế', 'Tải uốn trụ khi cắm cờ', 'Offset trục S4'],
  },
  S5: {
    id: 'S5',
    actuatorType: 'MG996R',
    role: 'Nhả cóc an toàn (mặc định khóa cơ)',
    targetFrameBeam: 'f1_u_post_2 (X=97.17..102.17) → chassis_rail_left (Y=62)',
    loadPathSummary: 'Tai MG996R → giá U → tay dầm ngang (X[80.8,97.17], cắt khít 0.00 mm) + gân tam giác chéo → cột đứng f1_u_post_2 (né hoàn toàn M4!).',
    fasteners: '4×M3×12 (tai + long đen + đai ốc), 2×M3 kẹp cột f1_u_post_2, 1× chốt M3 liên kết cóc',
    holes: '4×Ø3.2 (bước 48×10 [CHỜ ĐO]) · hốc thân 41.5×20.5 · khe ra dây 6.5 mm',
    installDir: 'Đặt từ +X, bắt 4 vít tai từ -X/+X (chỉ tháo khi dỡ tải cóc!)',
    functionalAngle: '0° (khóa cơ) ↔ +32° (nhả cóc khi M4 giữ tải)',
    toolClearance: 'Tua vít phía +X sau ngoài xe, không đụng PCB hay tang',
    removableFeature: 'Tháo 4 vít tai rút MG996R độc lập; 2 lẫy cóc vẫn giữ khóa cơ',
    addedBracketMassG: 6.8,
    waitingMeasurements: ['Hành trình nhả chốt cóc thực', 'Lực lò xo hồi chốt', 'Offset trục S5'],
  },
};

export function computeQa7MassSummary() {
  const rows = Object.values(QA7_MOUNT_TABLE);
  const totalAddedG = rows.reduce((s, r) => s + r.addedBracketMassG, 0);
  const totalPendingCount = rows.reduce((s, r) => s + r.waitingMeasurements.length, 0);
  return {
    rows,
    totalAddedG: Number(totalAddedG.toFixed(1)),
    totalPendingCount,
  };
}
