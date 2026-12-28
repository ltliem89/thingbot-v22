# Tạo bản mô phỏng 2D với mặt cắt núi thật từ viec6/chup.ts
s=open('viec6/chup.ts',encoding='utf8').read(); i=s.index('if (import.meta.main)'); s=s[:i]
a=s.index('  const box: number[][]'); b=s.index('const a = al * Math.PI / 180; let x'); s=s[:a]+"  const NUI: number[][] = nui === null ? [] : MC.map(([r, z]: number[]) => [nui + 203 - r, z]);\n  "+s[b:]
a=s.index('for (const [x0, x1, h1] of box)'); b=s.index('\n',a); s=s[:a]+"for (let i = 1; i < NUI.length; i++) { const v0 = vy; gan(NUI[i - 1], NUI[i], e2z(e)); } if (NUI.length && x > NUI[0][0] - 5) tua = true;"+s[b:]
a=s.index('if (nui !== null) {'); b=s.index('return r; }',a); s=s[:a]+"if (nui !== null) { const rr = nui + 203 - x; r.r = rr; r.o = r.ket ? 'kẹt' : rr > 148 && rr < 188 && y < 48 && y > 20 ? 'R1' : rr > 119 && rr < 146 && y > 55 && y < 90 ? 'TT' : rr > 71 && rr < 114 && y > 95 && y < 125 ? 'R2' : rr > 26 && rr < 67 && y > 130 && y < 160 ? 'R3' : y < 30 ? 'sàn' : 'khác'; } "+s[b:]
s=s.replace("import { writeFileSync } from 'fs';","import { readFileSync } from 'fs'; const MC = JSON.parse(readFileSync('C:/3D/AI_TEAM/QA9/codex-28-12/D-nui-that/nui.json', 'utf8')).mat_cat_r_z;")
open('viec7/nui2d.ts','w',encoding='utf8').write(s)
