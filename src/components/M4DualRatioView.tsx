import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Pause, Play, RotateCcw } from 'lucide-react';
import {
  DEFAULT_M4_DUAL_INPUTS,
  M4_DUAL_POWER_CUT,
  M4_DUAL_SEQUENCE,
  M4_DUAL_SPEC,
  computeM4DualReport,
  M4_END_STOP_SPEC,
  pitchR,
  simulateM4DualClimb,
  tipR,
  type M4DualGear,
  type M4DualInputs,
  type M4DualSimFrame,
} from '../domain/m4DualRatioGearbox';
import { buildM4DualGearbox, type M4DualGearboxHandle } from '../scene/m4DualGearboxBuilder';
import { buildF1FullRobot, type F1FullRobotHandle } from '../scene/buildF1FullRobot';

type ViewMode = 'gearbox' | 'robot';

const PHASE_LABEL: Record<M4DualSimFrame['phase'], string> = {
  S5_NHAC: 'S5 nhấc lẫy',
  DUOI: 'Duỗi cột · nhánh A 1:1',
  DUOI_CHAM: 'Duỗi chậm 25 mm cuối (công tắc báo trước)',
  S5_THA: 'S5 thả lẫy',
  CHUYEN_SO: 'Đảo chiều · cần lắc chuyển số',
  HA_MOC: 'Móc hạ tựa xà · nhánh B 8:1',
  NANG: 'Nâng xe · nhánh B 8:1',
  GIU: 'Giữ trên cóc kép',
};

const DEG = Math.PI / 180;

function GearLayoutSvg({ frame, layout }: { frame: M4DualSimFrame; layout: ReturnType<typeof computeM4DualReport>['perf']['layout'] }) {
  const G = M4_DUAL_SPEC.gears;
  const pts = [layout.O, layout.A, layout.B, layout.D];
  const pad = 34;
  const minY = Math.min(...pts.map((p) => p[0])) - pad;
  const maxY = Math.max(...pts.map((p) => p[0])) + pad;
  const minZ = Math.min(...pts.map((p) => p[1])) - pad;
  const maxZ = Math.max(...pts.map((p) => p[1])) + pad;
  // Nhìn từ +X: trục ngang = −Z (phía trước bên phải), trục đứng = Y (lên trên)
  const sx = (z: number) => maxZ - z;
  const sy = (y: number) => maxY - y;
  const w = maxZ - minZ;
  const h = maxY - minY;
  const arm = frame.armAngleDeg * DEG;
  const Q: [number, number] = [layout.O[0] + layout.rSunPlanet * Math.cos(arm), layout.O[1] + layout.rSunPlanet * Math.sin(arm)];
  const gear = (c: [number, number], g: M4DualGear, color: string, active: boolean, key: string) => (
    <g key={key}>
      <circle cx={sx(c[1])} cy={sy(c[0])} r={tipR(g)} fill={color} fillOpacity={active ? 0.35 : 0.12} stroke={color} strokeWidth={0.6} />
      <circle cx={sx(c[1])} cy={sy(c[0])} r={pitchR(g)} fill="none" stroke={color} strokeWidth={0.3} strokeDasharray="1.5 1" />
      <text x={sx(c[1])} y={sy(c[0]) + 1.5} fontSize={4} textAnchor="middle" fill="#0f172a">
        {g.teeth}T
      </text>
    </g>
  );
  const engA = frame.engagedPath === 'A';
  const engB = frame.engagedPath === 'B';
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full">
      {gear(layout.D, G.gDB, '#dc2626', engB, 'gdb')}
      {gear(layout.D, G.gDA, '#16a34a', engA, 'gda')}
      {gear(layout.B, G.b1, '#dc2626', engB, 'b1')}
      {gear(layout.A, G.a1, '#16a34a', engA, 'a1')}
      {gear(layout.O, G.sun, '#475569', true, 'sun')}
      <line x1={sx(layout.O[1])} y1={sy(layout.O[0])} x2={sx(Q[1])} y2={sy(Q[0])} stroke="#7c3aed" strokeWidth={2.2} strokeLinecap="round" />
      {gear(Q, G.planet, '#f59e0b', frame.engagedPath !== null, 'pl')}
      <text x={sx(layout.A[1])} y={sy(layout.A[0]) + tipR(G.a1) + 5} fontSize={4.5} textAnchor="middle" fill="#15803d">
        A · 1:1 (duỗi)
      </text>
      <text x={sx(layout.B[1])} y={sy(layout.B[0]) - tipR(G.b1) - 2} fontSize={4.5} textAnchor="middle" fill="#b91c1c">
        B · 8:1 (nâng)
      </text>
      <text x={sx(layout.D[1])} y={sy(layout.D[0]) + tipR(G.gDB) + 5} fontSize={4.5} textAnchor="middle" fill="#0f172a">
        Tang
      </text>
      <text x={sx(layout.O[1])} y={sy(layout.O[0]) - 12} fontSize={4.5} textAnchor="middle" fill="#0f172a">
        M4
      </text>
    </svg>
  );
}

export function M4DualRatioView() {
  const [inputs, setInputs] = useState<M4DualInputs>(DEFAULT_M4_DUAL_INPUTS);
  const [mode, setMode] = useState<ViewMode>('gearbox');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(4);
  const [idx, setIdx] = useState(0);

  const report = useMemo(() => computeM4DualReport(inputs), [inputs]);
  const frames = useMemo(() => simulateM4DualClimb(inputs, 0.05), [inputs]);
  const frame = frames[Math.min(idx, frames.length - 1)];

  const hostRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<M4DualGearboxHandle | null>(null);
  const frameRef = useRef(frame);
  frameRef.current = frame;

  // Tua khung mô phỏng
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setIdx((i) => {
        const next = i + speed;
        if (next >= frames.length - 1) {
          setPlaying(false);
          return frames.length - 1;
        }
        return next;
      });
    }, 50);
    return () => window.clearInterval(id);
  }, [playing, speed, frames.length]);

  useEffect(() => {
    setIdx(0);
  }, [frames]);

  // Cảnh 3D
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe6ebf0);
    const w = el.clientWidth || 640;
    const h = el.clientHeight || 380;
    const camera = new THREE.PerspectiveCamera(36, w / h, 1, 4000);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    el.appendChild(renderer.domElement);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.15));
    const dir = new THREE.DirectionalLight(0xffffff, 0.9);
    dir.position.set(300, 420, 260);
    scene.add(dir);

    let f1: F1FullRobotHandle | null = null;
    let standalone: M4DualGearboxHandle | null = null;
    if (mode === 'robot') {
      f1 = buildF1FullRobot();
      f1.setM4DualVisible(true);
      scene.add(f1.robotGroup);
      handleRef.current = f1.m4DualGearbox;
      camera.position.set(260, 260, -320);
      controls.target.set(10, 120, -80);
    } else {
      standalone = buildM4DualGearbox();
      scene.add(standalone.group);
      handleRef.current = standalone;
      camera.position.set(170, 170, -150);
      controls.target.set(0, 110, -80);
    }
    controls.update();

    const ro = new ResizeObserver(() => {
      const ww = el.clientWidth || w;
      const hh = el.clientHeight || h;
      camera.aspect = ww / hh;
      camera.updateProjectionMatrix();
      renderer.setSize(ww, hh);
    });
    ro.observe(el);

    let raf = 0;
    const tick = () => {
      handleRef.current?.applyFrame(frameRef.current);
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      handleRef.current = null;
      f1?.dispose();
      standalone?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [mode]);

  const p = report.perf;
  const setNum = (key: keyof M4DualInputs, raw: string) => {
    const v = Number(raw);
    if (!Number.isFinite(v) || v <= 0) return;
    setInputs((s) => ({ ...s, [key]: v }));
  };

  return (
    <div className="grid h-full grid-cols-1 gap-3 p-3 lg:grid-cols-[1fr_420px]">
      <div className="flex min-h-0 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs">
          <span className="font-bold text-slate-900">QA10 · Hộp số M4 duỗi 1:1 / nâng 8:1</span>
          <span className={`rounded px-1.5 py-0.5 font-semibold ${report.allPass ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
            {report.allPass ? 'Đạt trên giấy' : 'Có mục FAIL'}
          </span>
          <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800">SIM_UNCALIBRATED · KHÓA LEO</span>
          <div className="ml-auto flex items-center gap-1">
            {(['gearbox', 'robot'] as ViewMode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded border px-2 py-1 ${mode === m ? 'border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]' : 'border-slate-300 text-slate-600'}`}
              >
                {m === 'gearbox' ? 'Chỉ hộp số' : 'Trong toàn xe F1'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid min-h-[320px] flex-1 grid-cols-1 gap-3 md:grid-cols-[1fr_300px]">
          <div ref={hostRef} className="relative min-h-[300px] overflow-hidden rounded-lg border border-slate-300 bg-slate-100" />
          <div className="flex flex-col rounded-lg border border-slate-300 bg-white p-2">
            <div className="text-[11px] font-semibold text-slate-700">Mặt phẳng bánh răng (nhìn từ +X)</div>
            <div className="min-h-[220px] flex-1">
              <GearLayoutSvg frame={frame} layout={p.layout} />
            </div>
            <div className="mt-1 grid grid-cols-2 gap-x-2 text-[11px] text-slate-700">
              <div>Pha:</div>
              <div className="text-right font-semibold">{PHASE_LABEL[frame.phase]}</div>
              <div>Thời gian:</div>
              <div className="text-right font-mono">{frame.t.toFixed(1)} s</div>
              <div>Cần lắc:</div>
              <div className="text-right font-mono">{frame.armAngleDeg.toFixed(1)}°</div>
              <div>Duỗi cột:</div>
              <div className="text-right font-mono">{frame.extensionMm.toFixed(0)} mm</div>
              <div>Xe lên:</div>
              <div className="text-right font-mono">{frame.robotRiseMm.toFixed(0)} mm</div>
              <div>Lẫy cóc:</div>
              <div className="text-right">{frame.pawlsEngaged ? 'Ăn răng' : 'Nhấc (S5)'}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs">
          <button onClick={() => setPlaying((v) => !v)} className="flex items-center gap-1 rounded bg-[#0F172A] px-2.5 py-1 text-white">
            {playing ? <Pause size={13} /> : <Play size={13} />} {playing ? 'Dừng' : 'Chạy lượt leo'}
          </button>
          <button onClick={() => { setPlaying(false); setIdx(0); }} className="flex items-center gap-1 rounded border border-slate-300 px-2 py-1">
            <RotateCcw size={13} /> Về đầu
          </button>
          <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="rounded border border-slate-300 px-1 py-1">
            {[1, 2, 4, 10].map((s) => (
              <option key={s} value={s}>×{s}</option>
            ))}
          </select>
          <input type="range" min={0} max={frames.length - 1} value={Math.min(idx, frames.length - 1)} onChange={(e) => { setPlaying(false); setIdx(Number(e.target.value)); }} className="flex-1" />
          <span className="font-mono text-slate-600">{frames[frames.length - 1].t.toFixed(1)} s</span>
        </div>
      </div>

      <aside className="min-h-0 space-y-3 overflow-y-auto text-xs">
        <section className="rounded-lg border border-slate-300 bg-white p-3">
          <div className="mb-2 font-semibold text-slate-900">Thông số đầu vào</div>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['robotMassKg', 'Khối lượng xe (kg)', 0.001],
                ['motorRpmExtend', 'rpm M4 khi duỗi', 1],
                ['motorRpmLift', 'rpm M4 khi nâng', 1],
                ['extendToBarMm', 'Duỗi tới vượt xà (mm)', 1],
                ['liftClearanceMm', 'Nâng xe hở sàn (mm)', 1],
                ['availableTorqueNm', 'Mô-men TT khả dụng (N·m)', 0.001],
                ['accelMS2', 'Gia tốc nâng (m/s²)', 0.1],
              ] as [keyof M4DualInputs, string, number][]
            ).map(([k, label, step]) => (
              <label key={k} className="flex flex-col gap-0.5 text-[11px] text-slate-600">
                {label}
                <input type="number" step={step} defaultValue={String(inputs[k])} onBlur={(e) => setNum(k, e.target.value)} className="rounded border border-slate-300 px-1.5 py-1 font-mono text-slate-900" />
              </label>
            ))}
          </div>
          <label className="mt-2 flex items-center gap-2 text-[11px] text-slate-700">
            <input type="checkbox" checked={inputs.keepExtensionSpring} onChange={(e) => setInputs((s) => ({ ...s, keepExtensionSpring: e.target.checked }))} />
            Giữ lò xo trợ duỗi QA5 6,8 N (để xem vì sao phải bỏ)
          </label>
        </section>

        <section className="rounded-lg border border-slate-300 bg-white p-3">
          <div className="mb-2 font-semibold text-slate-900">Hai pha leo</div>
          <table className="w-full text-[11px]">
            <thead className="text-slate-500">
              <tr>
                <th className="text-left font-medium"></th>
                <th className="text-right font-medium">Duỗi (A)</th>
                <th className="text-right font-medium">Nâng (B)</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr><td className="font-sans">Tỷ số hộp</td><td className="text-right">{p.extend.ratio}:1</td><td className="text-right">{p.lift.ratio}:1</td></tr>
              <tr><td className="font-sans">Mô-men M4 (động)</td><td className="text-right">{p.extend.motorTorqueDynamicNm}</td><td className="text-right">{p.lift.motorTorqueDynamicNm}</td></tr>
              <tr><td className="font-sans">Dự trữ / SF2</td><td className="text-right">{p.extend.reserve}× {p.extend.passSf ? '✓' : '✗'}</td><td className="text-right">{p.lift.reserve}× {p.lift.passSf ? '✓' : '✗'}</td></tr>
              <tr><td className="font-sans">Tốc độ</td><td className="text-right">{p.extend.speedMmS} mm/s</td><td className="text-right">{p.lift.speedMmS} mm/s</td></tr>
              <tr><td className="font-sans">Quãng</td><td className="text-right">{inputs.extendToBarMm} mm</td><td className="text-right">{inputs.hookSettleMm}+{inputs.liftClearanceMm} mm</td></tr>
              <tr><td className="font-sans">Thời gian</td><td className="text-right">{p.extend.timeSec} s</td><td className="text-right">{p.lift.timeSec} s</td></tr>
            </tbody>
          </table>
          <div className="mt-2 rounded bg-slate-50 p-2 text-[11px] text-slate-700">
            Đối chứng nâng bằng {p.compareLiftAtExtendRatio.ratio}:1: dự trữ {p.compareLiftAtExtendRatio.reserve}× ({p.compareLiftAtExtendRatio.passSf ? 'đạt' : 'không đạt'} SF2). Cả lượt cơ cấu ≈ {p.cycleSec} s, chuyển số {p.shift.shiftSec} s qua góc lắc {p.shift.armSwingDeg}°.
          </div>
        </section>

        <section className="rounded-lg border border-slate-300 bg-white p-3">
          <div className="mb-2 font-semibold text-slate-900">Kiểm tra ({report.checks.filter((c) => c.pass).length}/{report.checks.length})</div>
          <ul className="space-y-1">
            {report.checks.map((c) => (
              <li key={c.id} className="flex gap-2">
                <span className={c.pass ? 'text-emerald-600' : 'text-red-600'}>{c.pass ? '✓' : '✗'}</span>
                <span className="flex-1 text-slate-700">{c.label}</span>
                <span className="max-w-[45%] text-right font-mono text-[10.5px] text-slate-500">{c.value}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-slate-300 bg-white p-3">
          <div className="mb-2 font-semibold text-slate-900">Chặn hai đầu hành trình</div>
          <ol className="mb-2 list-decimal space-y-1 pl-4 text-slate-700">
            <li>Cữ cứng có đệm TPU ở đỉnh và đáy cột (nén tối đa {M4_END_STOP_SPEC.bumperCompressMm} mm).</li>
            <li>{M4_END_STOP_SPEC.switchType}, đặt {M4_END_STOP_SPEC.switchGapToStopMm} mm trước cữ.</li>
            <li>Công tắc báo trước {inputs.slowZoneMm} mm dưới đỉnh: code giảm tốc móc {report.endStops.topSpeedMmS} → {report.endStops.topSlowSpeedMmS} mm/s.</li>
          </ol>
          <table className="w-full text-[11px]">
            <thead className="text-slate-500">
              <tr><th className="text-left font-medium">Phương án cắt</th><th className="text-right font-medium">Trôi đỉnh</th><th className="text-right font-medium">Trôi đáy</th></tr>
            </thead>
            <tbody>
              {report.endStops.variants.map((v) => (
                <tr key={v.variant}>
                  <td className="text-slate-700">{v.label}<div className="text-[10px] text-amber-700">{v.rulesStatus}</div></td>
                  <td className="text-right font-mono">{v.overrunTopFullSpeedMm} mm</td>
                  <td className="text-right font-mono">{v.overrunBottomMm} mm</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-1 text-[10.5px] text-slate-500">Diode: {M4_END_STOP_SPEC.diode}.</div>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
            {report.endStops.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-amber-300 bg-amber-50 p-3">
          <div className="mb-1 font-semibold text-amber-900">Cảnh báo trung thực</div>
          <ul className="list-disc space-y-1 pl-4 text-amber-900">
            {report.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-slate-300 bg-white p-3">
          <div className="mb-2 font-semibold text-slate-900">Trình tự firmware</div>
          <ol className="space-y-1">
            {M4_DUAL_SEQUENCE.map((s) => (
              <li key={s.step}>
                <b>{s.step}. {s.title}:</b> <span className="text-slate-700">{s.detail}</span>
              </li>
            ))}
          </ol>
          <div className="mt-2 mb-1 font-semibold text-slate-900">Mất điện</div>
          <ul className="space-y-1">
            {M4_DUAL_POWER_CUT.map((r) => (
              <li key={r.phase}>
                <b>{r.phase}:</b> <span className="text-slate-700">{r.result}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border border-slate-300 bg-white p-3">
          <div className="mb-2 font-semibold text-slate-900">Răng (Lewis, SF2, pha nâng)</div>
          <table className="w-full text-[11px]">
            <tbody>
              {p.toothChecks.map((t) => (
                <tr key={t.gear}>
                  <td className="text-slate-700">{t.gear}</td>
                  <td className="text-right font-mono">{t.bendingMPa}/{t.allowMPa} MPa</td>
                  <td className={`text-right ${t.pass ? 'text-emerald-600' : 'text-red-600'}`}>{t.ratio}×</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-lg border border-slate-300 bg-white p-3">
          <div className="mb-2 font-semibold text-slate-900">
            Khối lượng so với tời 8:1: {report.mass.netG > 0 ? '+' : ''}{report.mass.netG} g
          </div>
          <table className="w-full text-[11px]">
            <tbody>
              {[...report.mass.add, ...report.mass.remove].map((l) => (
                <tr key={l.name}>
                  <td className="text-slate-700">{l.name}</td>
                  <td className="text-right font-mono">{l.totalG > 0 ? '+' : ''}{l.totalG.toFixed(1)}</td>
                  <td className="text-right text-slate-400">{l.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-lg border border-slate-300 bg-white p-3">
          <div className="mb-1 font-semibold text-slate-900">Vì sao không dùng 2 ổ một chiều song song</div>
          <p className="mb-2 text-slate-700">
            Tải cáp luôn kéo tang về chiều nhả, nên cuốn luôn theo nhánh nhanh và nhả luôn theo nhánh chậm. {report.oneWay.filter((o) => o.meetsRequirement).length}/16 tổ hợp cho duỗi 4 và nâng 11.
          </p>
          <table className="w-full text-[10.5px] font-mono">
            <thead className="text-slate-500">
              <tr><th>chiều A/B</th><th>khóa A/B</th><th>cuốn</th><th>nhả</th></tr>
            </thead>
            <tbody>
              {report.oneWay.map((o, i) => (
                <tr key={i} className="text-center">
                  <td>{o.senseA}/{o.senseB}</td>
                  <td>{o.lockA}/{o.lockB}</td>
                  <td>{o.windRatio ?? '—'}</td>
                  <td>{o.payoutRatio ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </aside>
    </div>
  );
}
