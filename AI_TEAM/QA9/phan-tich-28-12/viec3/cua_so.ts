// Lỗ bắt pát trên dầm biên có trúng cửa sổ của bản khung nhẹ không
const win = [[-76, 28], [-34, 34], [10, 34], [72, 28]].map(([x, w]) => [-25 - x - w / 2, -25 - x + w / 2]);
for (const [t, y, z] of [['post3 S1 Y50', 50, 58.5], ['post3 S1 Y58', 58, 58.5], ['P3 Y50', 50, -81.66], ['P3 Y58', 58, -81.66], ['P1 Y50,5', 50.5, -17.75], ['P1 Y58,5', 58.5, -17.75]] as any) {
  let best = 1e9; for (const [a, b] of win) { const qz = Math.max(a + 8 - z, z - (b - 8), 0) , qy = Math.max(27 - y, y - 42, 0); let d = Math.hypot(qz, qy) - 8; best = Math.min(best, d); }
  console.log(t.padEnd(14), 'thịt giữa mép lỗ Ø3,4 và cửa sổ', (best - 1.7).toFixed(2), 'mm');
}
