import React, { useMemo, useState } from 'react';
import { ScanSearch, Wrench, X } from 'lucide-react';
import {
  QA7_MOUNT_TABLE,
  QA7_PARAM_SPECS,
  computeQa7MassSummary,
} from '../domain/qa7Mounts';
import type { Qa7AuditReport } from '../domain/f1CollisionAudit';
import type { Qa73AuditReport } from '../domain/qa73FrontMount';
import type { Qa74AuditReport, Qa7FrontMode } from '../domain/qa74FrontMount';
import type { Qa75AuditReport } from '../domain/qa75FrontMount';
import type { Qa76AuditReport } from '../domain/qa76FrontMount';
import type { Qa77AuditReport } from '../domain/qa77FrontMount';
import type { Qa8AuditReport } from '../domain/qa8TroughBrackets';
import type { F1MountId } from '../scene/f1Mounts';

const QA7_MOUNT_IDS: F1MountId[] = ['M1', 'M2', 'M3', 'M4', 'S1', 'S2', 'S3', 'S4', 'S5'];

type Qa7Tab = 'inspect' | 'table' | 'audit';

interface Qa7MountsPanelProps {
  selectedMount: F1MountId | null;
  highlightLoadPath: boolean;
  explodeAmount: number;
  toolZonesVisible: boolean;
  flagArmDeg: number;
  audit: Qa7AuditReport | null;
  frontMode: Qa7FrontMode;
  qa73Audit: Qa73AuditReport | null;
  qa74Audit: Qa74AuditReport | null;
  qa75Audit: Qa75AuditReport | null;
  qa76Audit: Qa76AuditReport | null;
  qa77Audit: Qa77AuditReport | null;
  qa8Enabled: boolean;
  qa8Audit: Qa8AuditReport | null;
  onClose: () => void;
  onSelectMount: (id: F1MountId | null) => void;
  onToggleHighlight: () => void;
  onChangeExplode: (val: number) => void;
  onToggleToolZones: () => void;
  onChangeFlagArmDeg: (deg: number) => void;
  onChangeFrontMode: (mode: Qa7FrontMode) => void;
  onFocusS1: () => void;
  onToggleQa8: () => void;
  onFocusQa8: () => void;
  onRunAudit: () => void;
}

export const Qa7MountsPanel: React.FC<Qa7MountsPanelProps> = ({
  selectedMount,
  highlightLoadPath,
  explodeAmount,
  toolZonesVisible,
  flagArmDeg,
  audit,
  frontMode,
  qa73Audit,
  qa74Audit,
  qa75Audit,
  qa76Audit,
  qa77Audit,
  qa8Enabled,
  qa8Audit,
  onClose,
  onSelectMount,
  onToggleHighlight,
  onChangeExplode,
  onToggleToolZones,
  onChangeFlagArmDeg,
  onChangeFrontMode,
  onFocusS1,
  onToggleQa8,
  onFocusQa8,
  onRunAudit,
}) => {
  const [tab, setTab] = useState<Qa7Tab>('inspect');
  const mass = useMemo(() => computeQa7MassSummary(), []);
  const activeSpec = selectedMount ? QA7_MOUNT_TABLE[selectedMount] : null;

  const statusTone = (status: 'CLASH' | 'FLOATING' | 'TIGHT' | 'CLEAR') => {
    if (status === 'CLASH' || status === 'FLOATING') return 'border-red-400 bg-red-50 text-red-900';
    if (status === 'TIGHT') return 'border-amber-400 bg-amber-50 text-amber-900';
    return 'border-emerald-400 bg-emerald-50 text-emerald-900';
  };

  return (
    <div className="pointer-events-auto absolute top-3 right-3 z-30 flex max-h-[calc(100vh-88px)] w-[372px] flex-col rounded-lg border border-slate-300 bg-white text-slate-900 shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
        <div>
          <div className="text-[12.5px] font-bold text-slate-900">
            QA7 · Gá 9 động cơ &amp; servo (F1-610)
          </div>
          <div className="text-[10px] text-slate-600">
            +{mass.totalAddedG.toFixed(1)} g gá/trụ thêm · {mass.totalPendingCount} mục [CHỜ ĐO] · S2 gắn đầu tay S4
          </div>
        </div>
        <button
          onClick={onClose}
          title="Đóng bảng QA7"
          className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
        >
          <X size={14} />
        </button>
      </div>

      {/* Quick controls */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold">
        <button
          onClick={onToggleHighlight}
          className={`rounded border px-1.5 py-0.5 ${
            highlightLoadPath
              ? 'border-orange-600 bg-orange-50 text-orange-900'
              : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
          }`}
        >
          {highlightLoadPath ? 'Đang tô khung' : 'Tô đường nối khung'}
        </button>
        <button
          onClick={onToggleToolZones}
          className={`flex items-center gap-1 rounded border px-1.5 py-0.5 ${
            toolZonesVisible
              ? 'border-cyan-700 bg-cyan-50 text-cyan-900'
              : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
          }`}
        >
          <Wrench size={10} />
          {toolZonesVisible ? 'Ẩn tua vít' : 'Chừa tua vít'}
        </button>
        <button
          onClick={() => {
            onRunAudit();
            setTab('audit');
          }}
          className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-white hover:bg-slate-900"
        >
          <ScanSearch size={10} />
          Quét 3D
        </button>
        <div className="ml-auto flex overflow-hidden rounded border border-slate-300">
          {(
            [
              ['qa72', '7.2', 'Khôi phục QA7.2 gốc'],
              ['qa73', '7.3', 'QA7.3 ống vuông 12×12'],
              ['qa74', '7.4', 'QA7.4 ống tròn OND16×1'],
              ['qa75', '7.5', 'QA7.5 S3 Y298.68 + cầu f1_u_post_3'],
              ['qa76', '7.6', 'QA7.6 S3 Y294.18 + lỗ Ø3.4 thật dầm rail + kiểm OD8'],
              ['qa77', '7.7', 'QA7.7 Quang Minh QM-Ø10 (10×8×1) · cổ giảm Ø16.3 giữa vai Ø22.3'],
            ] as [Qa7FrontMode, string, string][]
          ).map(([m, label, tip], idx) => (
            <button
              key={m}
              onClick={() => onChangeFrontMode(m)}
              title={tip}
              className={`px-1.5 py-0.5 ${idx > 0 ? 'border-l border-slate-300' : ''} ${
                frontMode === m
                  ? m === 'qa77'
                    ? 'bg-orange-700 text-white'
                    : m === 'qa76'
                      ? 'bg-emerald-700 text-white'
                      : m === 'qa75'
                        ? 'bg-blue-700 text-white'
                        : 'bg-slate-800 text-white'
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          onClick={onFocusS1}
          className="rounded border border-blue-600 bg-blue-50 px-1.5 py-0.5 text-blue-900 hover:bg-blue-100"
          title="Đưa góc nhìn cận cảnh cụm trước S1/S3 + ống nhôm + gối đối diện"
        >
          Soi S1
        </button>
        <button
          onClick={() => {
            onToggleQa8();
            setTab('audit');
          }}
          className={`rounded border px-1.5 py-0.5 font-bold ${
            qa8Enabled
              ? 'border-teal-800 bg-teal-700 text-white hover:bg-teal-800'
              : 'border-teal-600 bg-teal-50 text-teal-900 hover:bg-teal-100'
          }`}
          title="Bật/tắt 4 pát máng chứa 9 bóng QA8 (P1–P4) & nhãn 3D P1–P4, S4 tay cờ, S1 máng xả trên nền QA7.7"
        >
          {qa8Enabled ? 'QA8 ON' : 'QA8'}
        </button>
        <button
          onClick={() => {
            onFocusQa8();
            setTab('audit');
          }}
          className="rounded border border-teal-700 bg-white px-1.5 py-0.5 text-teal-900 hover:bg-teal-50"
          title="Bật QA8 & xoay góc nhìn soi cả 4 pát P1–P4 + nhãn S4 tay cờ / S1 máng xả"
        >
          Soi QA8
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 text-[10.5px] font-semibold">
        {(
          [
            ['inspect', 'Soi 9 gá'],
            ['table', 'Vít · Lỗ · [CHỜ ĐO]'],
            ['audit', 'Kiểm 3D'],
          ] as [Qa7Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`border-b-2 py-1.5 ${
              tab === key
                ? 'border-slate-900 bg-white text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex-1 space-y-2.5 overflow-y-auto px-3 py-2.5 text-[11px]">
        {tab === 'inspect' && (
          <>
            <div>
              <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-slate-700 uppercase">
                <span>Chọn gá soi cận cảnh</span>
                {selectedMount && (
                  <button
                    onClick={() => onSelectMount(null)}
                    className="font-semibold text-slate-500 normal-case hover:text-slate-900"
                  >
                    Tất cả
                  </button>
                )}
              </div>
              <div className="grid grid-cols-5 gap-1">
                {QA7_MOUNT_IDS.map((id) => {
                  const row = audit?.mounts.find((m) => m.id === id);
                  const bad = row && (row.status === 'FLOATING' || row.status === 'CLASH');
                  return (
                    <button
                      key={id}
                      onClick={() => onSelectMount(id)}
                      className={`rounded border py-1 text-[10.5px] font-bold ${
                        selectedMount === id
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : bad
                            ? 'border-red-400 bg-red-50 text-red-900 hover:bg-red-100'
                            : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      {id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Explode & S4+S2 sliders */}
            <div className="space-y-2 rounded border border-slate-200 bg-slate-50 p-2">
              <label className="block">
                <div className="mb-0.5 flex justify-between text-[10.5px] font-semibold">
                  <span>Bung lắp {selectedMount ?? 'cả 9 gá'}</span>
                  <span className="font-mono">{Math.round(explodeAmount * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={explodeAmount}
                  onChange={(e) => onChangeExplode(parseFloat(e.target.value))}
                  className="w-full accent-slate-800"
                />
              </label>

              <label className="block">
                <div className="mb-0.5 flex justify-between text-[10.5px] font-semibold">
                  <span>Góc tay cờ S4 (S2 đi theo 0°)</span>
                  <span className="font-mono">{flagArmDeg.toFixed(0)}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={90}
                  step={1}
                  value={flagArmDeg}
                  onChange={(e) => onChangeFlagArmDeg(parseFloat(e.target.value))}
                  className="w-full accent-orange-600"
                />
              </label>
            </div>

            {/* Active mount details */}
            {activeSpec ? (
              <div className="space-y-1.5 rounded border border-slate-300 bg-white p-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    {activeSpec.id} · {activeSpec.role}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] font-semibold text-slate-600">
                    +{activeSpec.addedBracketMassG.toFixed(1)} g
                  </span>
                </div>
                <div className="text-[10.5px] text-slate-700">
                  <b>Đường truyền lực:</b> {activeSpec.loadPathSummary}
                </div>
                <div className="text-[10.5px] text-slate-700">
                  <b>Khung tựa:</b> <code className="text-[10px]">{activeSpec.targetFrameBeam}</code>
                </div>
                <div className="text-[10.5px] text-slate-700">
                  <b>Vít &amp; đai ốc:</b> {activeSpec.fasteners}
                </div>
                <div className="text-[10.5px] text-slate-700">
                  <b>Lỗ hình học thật:</b> {activeSpec.holes}
                </div>
                <div className="text-[10.5px] text-slate-700">
                  <b>Hướng lắp / góc:</b> {activeSpec.installDir} · {activeSpec.functionalAngle}
                </div>
                <div className="text-[10.5px] text-slate-700">
                  <b>Tháo độc lập:</b> {activeSpec.removableFeature}
                </div>
                <div className="rounded border border-amber-300 bg-amber-50 px-1.5 py-1 text-[10px] text-amber-900">
                  <b>Chờ đo thực tế:</b> {activeSpec.waitingMeasurements.join('; ')}
                </div>
              </div>
            ) : (
              <div className="rounded border border-slate-200 bg-slate-50 p-2 text-[10.5px] text-slate-700">
                Chọn <b>M1–M4</b> hoặc <b>S1–S5</b> để khóa góc soi, tô đường nối về dầm thật và kiểm tra vít/lỗ.
                Tổng khối lượng gá + cột đỡ thêm: <b>+{mass.totalAddedG.toFixed(1)} g</b> (
                <b>{mass.totalPendingCount}</b> thông số còn gắn nhãn [CHỜ ĐO]).
              </div>
            )}
          </>
        )}

        {tab === 'table' && (
          <div className="space-y-2">
            <div className="rounded border border-slate-200 bg-slate-50 p-2 text-[10px] text-slate-700 space-y-1.5">
              {Object.values(QA7_PARAM_SPECS).map((grp) => (
                <div key={grp.model}>
                  <div className="font-bold text-slate-900">{grp.model}</div>
                  <div className="font-mono text-[9.5px] text-emerald-800">
                    [ĐÃ CHỐT]{' '}
                    {Object.entries(grp.confirmed)
                      .map(([k, v]) => `${k}=${v}`)
                      .join(' · ')}
                  </div>
                  <div className="font-mono text-[9.5px] text-amber-800">
                    [CHỜ ĐO]{' '}
                    {Object.entries(grp.pendingMeasure)
                      .map(([k, v]) => `${k}=${v}`)
                      .join(' · ')}
                  </div>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto rounded border border-slate-200">
              <table className="w-full text-left text-[9.5px]">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="px-1.5 py-1">Gá</th>
                    <th className="px-1.5 py-1">Vít</th>
                    <th className="px-1.5 py-1">Lỗ thật</th>
                    <th className="px-1.5 py-1">Góc</th>
                    <th className="px-1.5 py-1 text-right">+g</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {QA7_MOUNT_IDS.map((id) => {
                    const r = QA7_MOUNT_TABLE[id];
                    return (
                      <tr key={id} className="align-top">
                        <td className="px-1.5 py-1 font-bold">{id}</td>
                        <td className="px-1.5 py-1">{r.fasteners}</td>
                        <td className="px-1.5 py-1">{r.holes}</td>
                        <td className="px-1.5 py-1">{r.functionalAngle}</td>
                        <td className="px-1.5 py-1 text-right font-mono">
                          {r.addedBracketMassG.toFixed(1)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'audit' && (
          <div className="space-y-2">
            {qa8Enabled && qa8Audit && (
              <div className="space-y-1.5 rounded border border-teal-600 bg-teal-50/70 p-2 text-[9.5px]">
                <div className="flex items-center justify-between font-bold text-teal-950">
                  <span>QA8 · 4 pát máng 9 bóng (trên QA7.7)</span>
                  <span
                    className={
                      qa8Audit.status === 'CLASH'
                        ? 'text-red-700'
                        : qa8Audit.status === 'TIGHT'
                          ? 'text-amber-700'
                          : 'text-emerald-800'
                    }
                  >
                    {qa8Audit.status} · cấn {qa8Audit.clashCount} · sát {qa8Audit.tightCount}
                  </span>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[8.5px] text-slate-800">
                  <div className="font-bold">
                    Tải tĩnh {qa8Audit.loadSpec.forceN.toFixed(3)} N @ CG({qa8Audit.loadSpec.cgMm.join(', ')}) mm
                  </div>
                  <div className="text-[8px] text-amber-900">{qa8Audit.loadSpec.note}</div>
                  <div className="mt-0.5 font-mono">
                    Min-norm: P1={qa8Audit.reactions.minNorm.r1N} · P2={qa8Audit.reactions.minNorm.r2N} · P3={qa8Audit.reactions.minNorm.r3N} · P4={qa8Audit.reactions.minNorm.r4N} N
                  </div>
                  <div className="font-mono text-[8px] text-slate-600">
                    M_rail(N·mm): P1={qa8Audit.reactions.railMomentsNmm.P1} · P2={qa8Audit.reactions.railMomentsNmm.P2} · P3={qa8Audit.reactions.railMomentsNmm.P3} · P4={qa8Audit.reactions.railMomentsNmm.P4}
                  </div>
                  <div className="mt-0.5 font-mono text-[8px]">
                    {qa8Audit.reactions.threeLegCases.map((c) => (
                      <div key={c.caseLabel} className={c.r1N < 0 || c.r2N < 0 || c.r3N < 0 || c.r4N < 0 ? 'text-amber-800' : ''}>
                        {c.caseLabel}: [{c.r1N}, {c.r2N}, {c.r3N}, {c.r4N}] N
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[8.5px]">
                  <div className="font-bold text-slate-900">
                    Lỗ thật raycast · Lòng bóng 44: {qa8Audit.ballCorridorClear ? 'SẠCH' : 'XÂM PHẠM'}
                  </div>
                  <div className="font-mono text-[8px]">
                    {qa8Audit.holeRaycasts.map((h) => (
                      <div key={h.id} className={h.open ? 'text-emerald-800' : 'font-bold text-red-700'}>
                        {h.open ? 'THÔNG' : 'CHẶN'} · {h.id}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  {qa8Audit.chains.map((c) => (
                    <div
                      key={c.id}
                      className={`rounded border p-1 text-[8.5px] ${
                        c.status === 'CLASH'
                          ? 'border-red-300 bg-red-50 text-red-950'
                          : c.status === 'TIGHT'
                            ? 'border-amber-300 bg-amber-50 text-amber-950'
                            : 'border-emerald-300 bg-white text-slate-900'
                      }`}
                    >
                      <div className="flex justify-between font-bold">
                        <span>{c.id} (s={c.sMm}) · [{c.status}] · +{c.massG.totalG}g</span>
                        <span className="font-mono">min {c.minClearanceMm}mm</span>
                      </div>
                      <div className="text-[8px]">{c.pathSummary}</div>
                      <div className="text-[8px] text-slate-700"><b>Tiết diện:</b> {c.railBridgeSectionMm}</div>
                      <div className="text-[8px] text-slate-700"><b>Lối vặn:</b> {c.toolAccessNote}</div>
                    </div>
                  ))}
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[8.5px]">
                  <div className="font-bold">
                    Cân QA8: +{qa8Audit.massAndCg.addedQa8TotalG}g (PETG {qa8Audit.massAndCg.addedPrintedG} · QM-Ø10 {qa8Audit.massAndCg.addedTubeG} · Vít {qa8Audit.massAndCg.addedFastenersG})
                  </div>
                  <div className="font-mono text-[8px]">
                    Tổng máng+bóng+QA8: {qa8Audit.massAndCg.combinedTroughQa8G}g · CG[{qa8Audit.massAndCg.combinedTroughQa8CgMm.join(', ')}]
                  </div>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1 font-mono text-[8px]">
                  <div className="mb-0.5 font-sans font-bold text-slate-800">
                    Quét bóng · đai · S1 · S3 · S4
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                    {qa8Audit.sweeps.map((s) => (
                      <div key={`${s.mech}-${s.angleOrStep}`} className="flex justify-between" title={s.closestPair}>
                        <span>{s.mech} {s.angleOrStep}</span>
                        <span
                          className={
                            s.status === 'CLASH'
                              ? 'font-bold text-red-700'
                              : s.status === 'TIGHT'
                                ? 'text-amber-700'
                                : 'text-emerald-800'
                          }
                        >
                          {s.minGapMm.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {qa8Audit.findings.length > 0 && (
                  <div className="max-h-36 space-y-0.5 overflow-y-auto rounded border border-slate-200 bg-white p-1 text-[8px]">
                    {qa8Audit.findings.map((f) => (
                      <div
                        key={f.id}
                        className={
                          f.severity === 'CLASH'
                            ? 'text-red-800'
                            : f.severity === 'TIGHT'
                              ? 'text-amber-800'
                              : 'text-slate-700'
                        }
                      >
                        <b>[{f.severity}][{f.bracket}]</b> {f.pair} = <span className="font-mono">{f.measuredMm}mm</span> @{f.positionMm}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {frontMode === 'qa77' && qa77Audit && (
              <div className="space-y-1.5 rounded border border-orange-500 bg-orange-50/60 p-2 text-[9.5px]">
                <div className="flex items-center justify-between font-bold text-orange-950">
                  <span>QA7.7 · QM-Ø10 (10×8×1) · KHÔNG GÁN PASS</span>
                  <span
                    className={
                      qa77Audit.status === 'CLASH'
                        ? 'text-red-700'
                        : qa77Audit.status === 'TIGHT'
                          ? 'text-amber-700'
                          : 'text-emerald-800'
                    }
                  >
                    {qa77Audit.status} · cấn {qa77Audit.clashCount}
                  </span>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[9px] text-slate-800">
                  <div className="font-bold">
                    I={qa77Audit.tubeStats.iMm4} mm⁴ · m={qa77Audit.tubeStats.massG}g (trước khoan) · δ={qa77Audit.tubeStats.pureMomentTipDeflMm} mm (vs {qa77Audit.tubeStats.oldOnd16DeflMm} cũ, {qa77Audit.tubeStats.deflRatioVsOnd16}×)
                  </div>
                  <div className="text-[8.5px] text-amber-900">{qa77Audit.tubeStats.caveat}</div>
                  <div className="mt-0.5 font-bold">
                    Cân: {qa77Audit.mass.totalQa77G.toFixed(1)} g (vs 7.6: {qa77Audit.mass.deltaVsQa76G >= 0 ? '+' : ''}{qa77Audit.mass.deltaVsQa76G.toFixed(1)}g · vs 7.2: +{qa77Audit.mass.deltaVsQa72G.toFixed(1)}g)
                  </div>
                  <div className="font-mono">
                    QM-Ø10:{qa77Audit.mass.tubeQm10G}g · PETG:{qa77Audit.mass.printedPartsEstG}g · Vít/lót Ø8:{qa77Audit.mass.fastenersEstG}g
                  </div>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[8.5px]">
                  <div className="font-bold text-slate-900">Đầu âm Ø10.3 · cổ giảm Ø16.3 · vai Ø22.3 · lỗ thật</div>
                  <div className="font-mono">
                    Raycast: ống Ø8:{qa77Audit.holeRaycasts.tubeBoreOpen ? 'THÔNG' : 'CHẶN'} · đế Ø10.3:{qa77Audit.holeRaycasts.baseBoreOpen ? 'THÔNG' : 'CHẶN'} · sàn 4×Ø3.4:{qa77Audit.holeRaycasts.baseFloorHolesOpen ? 'THÔNG' : 'CHẶN'} · chốt đáy:{qa77Audit.holeRaycasts.botCrossPinHolesOpen ? 'THÔNG' : 'CHẶN'} · chốt đỉnh:{qa77Audit.holeRaycasts.topCrossPinHolesOpen ? 'THÔNG' : 'CHẶN'}
                  </div>
                  <div className="font-mono">
                    S3 4 lớp:{qa77Audit.holeRaycasts.s3AllLayersOpen ? 'THÔNG' : 'CHẶN'} · rail+cầu:{qa77Audit.holeRaycasts.railAndBridgeOpen ? 'THÔNG' : 'CHẶN'} · gân đáy kín cổ:{qa77Audit.collarChecks.botGussetsConnectedToNeck ? 'CÓ' : 'ĐỨT'} · ăn gân đỉnh:{qa77Audit.collarChecks.topBridgeGussetToNeckOverlapMm}mm
                  </div>
                  <div className="font-mono">
                    Sàn→vai Ø22.3:+{qa77Audit.collarChecks.minFloorWasherToBaseShoulderMm} · →cổ Ø16.3:+{qa77Audit.collarChecks.minFloorWasherToNeckMm} · Y20 đầu trụ→vai:+{qa77Audit.collarChecks.botPin20HeadToBaseShoulderMm} · ống lót Ø8:{qa77Audit.collarChecks.sleeveCenterChordMm}/{qa77Audit.collarChecks.sleeveRimChordMm}mm
                  </div>
                </div>

                <div className="rounded border border-amber-300 bg-amber-50 p-1.5 text-[8.5px] text-amber-950">
                  <div className="font-bold">Cặp khe S1 {qa77Audit.s1GapAnalysis.nominalGapMm.toFixed(2)} mm @{qa77Audit.s1GapAnalysis.worstAngleDeg}° ({qa77Audit.s1GapAnalysis.pair})</div>
                  <div className="font-mono">
                    dx=+{qa77Audit.s1GapAnalysis.gapPerAxisMm.dx} · dy={qa77Audit.s1GapAnalysis.gapPerAxisMm.dy} · dz={qa77Audit.s1GapAnalysis.gapPerAxisMm.dz} (span X={qa77Audit.s1GapAnalysis.tubeSpanXMm}mm)
                  </div>
                  <div><b>+M_X:</b> δZ=+{qa77Audit.s1GapAnalysis.plusMx.tipDeflZMm}mm, yaw={qa77Audit.s1GapAnalysis.plusMx.inducedYawDeg}°, vít118.5→<b>{qa77Audit.s1GapAnalysis.plusMx.gapAtBoltFrontMm}mm</b>, mũi +{qa77Audit.s1GapAnalysis.plusMx.deltaXAtChuteTipMm}mm</div>
                  <div><b>−M_X:</b> δZ={qa77Audit.s1GapAnalysis.minusMx.tipDeflZMm}mm, yaw={qa77Audit.s1GapAnalysis.minusMx.inducedYawDeg}°, vít118.5→{qa77Audit.s1GapAnalysis.minusMx.gapAtBoltFrontMm}mm, mũi {qa77Audit.s1GapAnalysis.minusMx.deltaXAtChuteTipMm}mm</div>
                  <div className="mt-0.5 text-[8px] opacity-90">
                    Thiếu dữ liệu: {qa77Audit.s1GapAnalysis.missingData.join(' · ')}
                  </div>
                </div>

                {qa77Audit.findings.length > 0 && (
                  <div className="space-y-1">
                    {qa77Audit.findings.map((f) => (
                      <div
                        key={f.id}
                        className={`rounded border p-1 ${
                          f.severity === 'CLASH'
                            ? 'border-red-300 bg-red-50 text-red-950'
                            : f.severity === 'TIGHT'
                              ? 'border-amber-300 bg-amber-50 text-amber-950'
                              : 'border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        <div className="flex justify-between font-bold">
                          <span>[{f.severity}] {f.pair}</span>
                          <span className="font-mono">{f.measuredMm}</span>
                        </div>
                        <div className="text-[8.5px]">{f.note}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="rounded border border-slate-200 bg-white p-1 font-mono text-[8.5px]">
                  <div className="mb-0.5 font-sans font-bold text-slate-800">
                    Quét S1 (0°..82°) &amp; S3 (−40°..+40°)
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                    {qa77Audit.sweeps.map((s) => (
                      <div key={`${s.mech}-${s.angleDeg}`} className="flex justify-between" title={s.closestPair}>
                        <span>{s.mech} {s.angleDeg}°</span>
                        <span
                          className={
                            s.status === 'CLASH'
                              ? 'font-bold text-red-700'
                              : s.status === 'TIGHT'
                                ? 'text-amber-700'
                                : 'text-emerald-800'
                          }
                        >
                          {s.minGapMm.toFixed(2)} mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {frontMode === 'qa76' && qa76Audit && (
              <div className="space-y-1.5 rounded border border-emerald-600 bg-emerald-50/60 p-2 text-[9.5px]">
                <div className="flex items-center justify-between font-bold text-emerald-950">
                  <span>QA7.6 · S3 Y294.18 + lỗ Ø3.4 dầm rail</span>
                  <span
                    className={
                      qa76Audit.status === 'CLASH'
                        ? 'text-red-700'
                        : qa76Audit.status === 'TIGHT'
                          ? 'text-amber-700'
                          : 'text-emerald-800'
                    }
                  >
                    {qa76Audit.status} · cấn {qa76Audit.clashCount}
                  </span>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[9px] text-slate-800">
                  <div className="font-bold">
                    OND16×1 (giữ nguyên) · m={qa76Audit.tubeStats.massG}g · I={qa76Audit.tubeStats.iMm4}mm⁴ · δ={qa76Audit.tubeStats.pureMomentTipDeflMm}mm
                  </div>
                  <div className="font-mono text-emerald-800">
                    Long đen sàn→cổ: +{qa76Audit.minFloorBoltWasherToCollarMm}mm · V22 X77: +{qa76Audit.baseToV22X77GapMm}mm
                  </div>
                  <div className="mt-0.5 font-bold">
                    Cân: {qa76Audit.mass.totalQa76G.toFixed(1)} g (vs 7.5: {qa76Audit.mass.deltaVsQa75G >= 0 ? '+' : ''}{qa76Audit.mass.deltaVsQa75G.toFixed(1)}g · vs 7.2: +{qa76Audit.mass.deltaVsQa72G.toFixed(1)}g)
                  </div>
                  <div className="font-mono">
                    OND16×1:{qa76Audit.mass.tubeOnd16x1G}g · PETG:{qa76Audit.mass.printedPartsEstG}g · Vít/lót/M3×50:{qa76Audit.mass.fastenersEstG}g
                  </div>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[8.5px]">
                  <div className="font-bold text-slate-900">
                    S3 Y={qa76Audit.s3Checks.boltY} (ray gốc Y289.18..301.18 khoét né thân)
                  </div>
                  <div className="font-mono text-emerald-800">
                    Mép dưới: +{qa76Audit.s3Checks.botEdgeMm}mm (Ø7 +{qa76Audit.s3Checks.washerToBotEdgeMm}mm) · ray né thân: +{qa76Audit.s3Checks.railNotchToS3BodyGapMm}mm
                  </div>
                  <div className="font-mono text-emerald-800">
                    Vs S3_body: Ø7 +{qa76Audit.s3Checks.washerToServoBodyYMm} / OD8 +{qa76Audit.s3Checks.toolOd8ToServoBodyYMm} · Vs S3_ears: Ø7 +{qa76Audit.s3Checks.washerToServoEarsYMm} / OD8 +{qa76Audit.s3Checks.toolOd8ToServoEarsYMm}
                  </div>
                  <div className="font-mono">
                    Raycast 4 lớp Ø3.4: {qa76Audit.s3Checks.allS3HolesOpenByRaycast ? 'THÔNG' : 'CHẶN'} · bỏ lỗ cũ Y298.68: {qa76Audit.s3Checks.oldY298HoleRemoved ? 'RỒI' : 'CÒN'}
                  </div>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[8.5px]">
                  <div className="font-bold text-slate-900">
                    Cầu PETG f1_u_post_3 + chassis_rail_left Ø3.4 + tuýp OD8
                  </div>
                  <div className="font-mono">
                    Lỗ dầm rail: {qa76Audit.bridgeToolChecks.railHolesOpenByRaycast ? 'THÔNG' : 'ĐẶC'} · Lỗ cầu: {qa76Audit.bridgeToolChecks.bridgeHolesOpenByRaycast ? 'THÔNG' : 'ĐẶC'} · Xuyên suốt: {qa76Audit.bridgeToolChecks.throughRaycastBothOpen ? 'THÔNG' : 'CHẶN'} · Giữa Y54: {qa76Audit.bridgeToolChecks.midWebSolidByRaycast ? 'ĐẶC' : 'RỖNG'}
                  </div>
                  <div className="font-mono">
                    OD8@Y50→nyloc58: +{qa76Audit.bridgeToolChecks.outerToolOd8Y50ToNut58Mm} · OD8@Y58→nyloc50: +{qa76Audit.bridgeToolChecks.outerToolOd8Y58ToNut50Mm} · nyloc↔nyloc: +{qa76Audit.bridgeToolChecks.nut50ToNut58Mm}
                  </div>
                  <div className={`font-mono ${qa76Audit.bridgeToolChecks.outerToolOd8Y58ToFootPadMm <= 0.1 ? 'text-amber-800 font-bold' : 'text-emerald-800'}`}>
                    OD8@Y58→bệ Y61.5: {qa76Audit.bridgeToolChecks.outerToolOd8Y58ToFootPadMm.toFixed(2)}mm · →cột3: +{qa76Audit.bridgeToolChecks.outerToolOd8Y58ToPost3Mm} · OD8@Y50→bệ: +{qa76Audit.bridgeToolChecks.outerToolOd8Y50ToFootPadMm} · đầu trụ→OND16: +{qa76Audit.bridgeToolChecks.innerHeadToTubeMm}
                  </div>
                </div>

                {qa76Audit.findings.length > 0 && (
                  <div className="space-y-1">
                    {qa76Audit.findings.map((f) => (
                      <div
                        key={f.id}
                        className={`rounded border p-1 ${
                          f.severity === 'CLASH'
                            ? 'border-red-300 bg-red-50 text-red-950'
                            : f.severity === 'TIGHT'
                              ? 'border-amber-300 bg-amber-50 text-amber-950'
                              : 'border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        <div className="flex justify-between font-bold">
                          <span>[{f.severity}] {f.pair}</span>
                          <span className="font-mono">{f.measuredMm}</span>
                        </div>
                        <div className="text-[8.5px]">{f.note}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="rounded border border-slate-200 bg-white p-1 font-mono text-[8.5px]">
                  <div className="mb-0.5 font-sans font-bold text-slate-800">
                    Quét S1 (0°..82°) &amp; S3 (−40°..+40°)
                  </div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                    {qa76Audit.sweeps.map((s) => (
                      <div key={`${s.mech}-${s.angleDeg}`} className="flex justify-between" title={s.closestPair}>
                        <span>{s.mech} {s.angleDeg}°</span>
                        <span
                          className={
                            s.status === 'CLASH'
                              ? 'font-bold text-red-700'
                              : s.status === 'TIGHT'
                                ? 'text-amber-700'
                                : 'text-emerald-800'
                          }
                        >
                          {s.minGapMm.toFixed(2)} mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {frontMode === 'qa75' && qa75Audit && (
              <div className="space-y-1.5 rounded border border-blue-500 bg-blue-50/70 p-2 text-[9.5px]">
                <div className="flex items-center justify-between font-bold text-blue-950">
                  <span>QA7.5 · S3 Y298.68 + cầu f1_u_post_3</span>
                  <span className={qa75Audit.status === 'CLASH' ? 'text-red-700' : qa75Audit.status === 'TIGHT' ? 'text-amber-700' : 'text-emerald-800'}>
                    {qa75Audit.status} · cấn {qa75Audit.clashCount}
                  </span>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[9px] text-slate-800">
                  <div className="font-bold">OND16×1 (giữ nguyên) · m={qa75Audit.tubeStats.massG}g · I={qa75Audit.tubeStats.iMm4}mm⁴ · δ={qa75Audit.tubeStats.pureMomentTipDeflMm}mm</div>
                  <div className="font-mono text-emerald-800">
                    Khe long đen sàn→cổ: +{qa75Audit.minFloorBoltWasherToCollarMm}mm · V22 X77: +{qa75Audit.baseToV22X77GapMm}mm
                  </div>
                  <div className="font-bold mt-0.5">
                    Cân: {qa75Audit.mass.totalQa75G.toFixed(1)} g (vs 7.4: {qa75Audit.mass.deltaVsQa74G >= 0 ? '+' : ''}{qa75Audit.mass.deltaVsQa74G.toFixed(1)}g · vs 7.2: +{qa75Audit.mass.deltaVsQa72G.toFixed(1)}g)
                  </div>
                  <div className="font-mono">
                    OND16×1:{qa75Audit.mass.tubeOnd16x1G}g · PETG:{qa75Audit.mass.printedPartsEstG}g · Vít/lót/M3×50:{qa75Audit.mass.fastenersEstG}g
                  </div>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[8.5px]">
                  <div className="font-bold text-slate-900">S3 Y=298.68 (mở tai Y293.68 / ray Y303.68)</div>
                  <div className="font-mono">
                    Tâm→mép: ray +{qa75Audit.s3EdgeMargins.railTopEdgeMm} / tai +{qa75Audit.s3EdgeMargins.brkBotEdgeMm} · long đen Ø7→mép: +{qa75Audit.s3EdgeMargins.railWasherMarginMm}mm
                  </div>
                  <div className="font-mono text-emerald-800">
                    Bản in mở ray → S3_body: +{qa75Audit.s3EdgeMargins.railPadToS3BodyGapMm}mm
                  </div>
                  <div className="font-mono text-red-700">
                    Long đen Ø7→S3_body: {qa75Audit.s3EdgeMargins.washerToS3BodyGapMm}mm · Đai ốc→S3_ears: {qa75Audit.s3EdgeMargins.nutToS3EarsGapMm}mm
                  </div>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[8.5px]">
                  <div className="font-bold text-slate-900">Cầu PETG f1_u_post_3 + 2×M3×50 (chưa duyệt tải)</div>
                  <div className="font-mono">
                    Kẹp {qa75Audit.bridgeChecks.stackThicknessMm}mm / bulông {qa75Audit.bridgeChecks.boltLengthMm}mm (dư {qa75Audit.bridgeChecks.threadStickoutPastBridgeMm}mm, qua nyloc +{qa75Audit.bridgeChecks.threadStickoutPastNylocMm}mm)
                  </div>
                  <div className="font-mono">
                    M={qa75Audit.bridgeChecks.refMomentNmm}N·mm → cặp lực {qa75Audit.bridgeChecks.refCoupleForceN}N · đầu trụ→ống: +{qa75Audit.bridgeChecks.headToTubeGapMm}mm · giằng: +{qa75Audit.bridgeChecks.casterBraceGapMm}mm · phễu: +{qa75Audit.bridgeChecks.funnelDiagGapMm}mm
                  </div>
                  <div className="font-mono">
                    Đầu trụ Z: +{qa75Audit.bridgeChecks.headToEdgeZMm}mm · góc nyloc Z: +{qa75Audit.bridgeChecks.nylocCornerToEdgeZMm}mm · ray đặc: {qa75Audit.bridgeChecks.railSolidAtBothBolts ? 'CÓ' : 'KHÔNG'} · lỗ cầu thông: {qa75Audit.bridgeChecks.bridgeHolesOpenByRaycast ? 'CÓ' : 'KHÔNG'}
                  </div>
                  <div className="text-amber-900 mt-0.5">{qa75Audit.bridgeChecks.installOrderNote}</div>
                </div>

                {qa75Audit.findings.length > 0 && (
                  <div className="space-y-1">
                    {qa75Audit.findings.map((f) => (
                      <div
                        key={f.id}
                        className={`rounded border p-1 ${
                          f.severity === 'CLASH' ? 'border-red-300 bg-red-50 text-red-950' : f.severity === 'TIGHT' ? 'border-amber-300 bg-amber-50 text-amber-950' : 'border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        <div className="flex justify-between font-bold">
                          <span>[{f.severity}] {f.pair}</span>
                          <span className="font-mono">{f.measuredMm}</span>
                        </div>
                        <div className="text-[8.5px]">{f.note}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="rounded border border-slate-200 bg-white p-1 font-mono text-[8.5px]">
                  <div className="mb-0.5 font-sans font-bold text-slate-800">Quét S1 (0°..82°) &amp; S3 (−40°..+40°)</div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                    {qa75Audit.sweeps.map((s) => (
                      <div key={`${s.mech}-${s.angleDeg}`} className="flex justify-between" title={s.closestPair}>
                        <span>{s.mech} {s.angleDeg}°</span>
                        <span className={s.status === 'CLASH' ? 'font-bold text-red-700' : s.status === 'TIGHT' ? 'text-amber-700' : 'text-emerald-800'}>
                          {s.minGapMm.toFixed(2)} mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {frontMode === 'qa74' && qa74Audit && (
              <div className="space-y-1.5 rounded border border-blue-400 bg-blue-50/70 p-2 text-[9.5px]">
                <div className="flex items-center justify-between font-bold text-blue-950">
                  <span>QA7.4 · OND16×1 tròn (S1/S3)</span>
                  <span
                    className={
                      qa74Audit.status === 'CLASH'
                        ? 'text-red-700'
                        : qa74Audit.status === 'TIGHT'
                          ? 'text-amber-700'
                          : 'text-emerald-800'
                    }
                  >
                    {qa74Audit.status} · cấn {qa74Audit.clashCount} · thiếu {qa74Audit.missingCount}
                  </span>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[9px] text-slate-800">
                  <div className="font-bold">
                    Ống nhôm tròn mua OND16×1 · L=230.33 mm · tâm X60 Z62
                  </div>
                  <div className="font-mono">
                    A={qa74Audit.tubeStats.areaMm2}mm² · I={qa74Audit.tubeStats.iMm4}mm⁴ · E=68900 · m={qa74Audit.tubeStats.massG}g · δ={qa74Audit.tubeStats.pureMomentTipDeflMm}mm
                  </div>
                  <div className="font-mono text-emerald-800">
                    Khe long đen→cổ: +{qa74Audit.minFloorBoltWasherToCollarMm}mm · mép đế min: {qa74Audit.minFloorBoltEdgeMm}mm · V22 X77: +{qa74Audit.baseToV22X77GapMm}mm
                  </div>
                  <div className="font-mono text-slate-600">
                    Phễu chéo: đế +{qa74Audit.funnelDiagGapsMm.base} · cổ +{qa74Audit.funnelDiagGapsMm.collar} · ống +{qa74Audit.funnelDiagGapsMm.tube} mm
                  </div>
                  <div className="mt-0.5 text-amber-900">{qa74Audit.tubeStats.caveat}</div>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[9px] text-slate-800">
                  <div className="font-bold">
                    Cân: {qa74Audit.mass.totalQa74G.toFixed(1)} g (vs 7.2: {qa74Audit.mass.deltaVsQa72G >= 0 ? '+' : ''}{qa74Audit.mass.deltaVsQa72G.toFixed(1)}g · vs 7.3: {qa74Audit.mass.deltaVsQa73G >= 0 ? '+' : ''}{qa74Audit.mass.deltaVsQa73G.toFixed(1)}g)
                  </div>
                  <div className="font-mono">
                    OND16×1:{qa74Audit.mass.tubeOnd16x1G}g · In 2 đầu âm:{qa74Audit.mass.printedSocketsEstG}g · Vít/lót cong:{qa74Audit.mass.fastenersEstG}g
                  </div>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[8.5px]">
                  <div className="mb-0.5 font-bold text-slate-900">Đánh giá tâm vít rãnh S3 (Y=297.5 vs 300.3)</div>
                  {qa74Audit.s3BoltEvaluations.map((ev) => (
                    <div key={ev.yMm} className={ev.passesBoth ? 'text-emerald-800' : 'text-red-800'}>
                      <b>Y={ev.yMm}</b>: ray[{ev.railBotEdgeMm}/{ev.railTopEdgeMm}] brk[{ev.brkBotEdgeMm}/{ev.brkTopEdgeMm}] → {ev.verdict}
                    </div>
                  ))}
                </div>

                <div className="rounded border border-amber-300 bg-amber-50 p-1.5 text-[8.5px] text-amber-950">
                  <div className="font-bold">Khảo sát cầu f1_u_post_3 (CHƯA DỰNG CẦU)</div>
                  <div className="font-mono">
                    Nhịp sạch X[84..119.5]={qa74Audit.post3BridgeSurvey.spanClearXMm}mm · Y[{qa74Audit.post3BridgeSurvey.clearYBandMm.join('..')}] · Z[{qa74Audit.post3BridgeSurvey.clearZBandMm.join('..')}] · tránh Y≤{qa74Audit.post3BridgeSurvey.casterKeepoutConflictBelowYMm}
                  </div>
                  <div>{qa74Audit.post3BridgeSurvey.estLoadNote}</div>
                </div>

                {qa74Audit.conflicts.length > 0 && (
                  <div className="space-y-1">
                    {qa74Audit.conflicts.map((c) => (
                      <div
                        key={c.id}
                        className={`rounded border p-1 ${
                          c.severity === 'CLASH' || c.severity === 'MISSING'
                            ? 'border-red-300 bg-red-50 text-red-950'
                            : 'border-amber-300 bg-amber-50 text-amber-950'
                        }`}
                      >
                        <div className="flex justify-between font-bold">
                          <span>[{c.severity}] {c.pair}</span>
                          <span className="font-mono">{c.measuredMm} mm</span>
                        </div>
                        <div className="text-[8.5px]">{c.note}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="rounded border border-slate-200 bg-white p-1 font-mono text-[8.5px]">
                  <div className="mb-0.5 font-sans font-bold text-slate-800">Quét S1 (0°..82°) &amp; S3 (−40°..+40°)</div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                    {qa74Audit.sweeps.map((s) => (
                      <div key={`${s.mech}-${s.angleDeg}`} className="flex justify-between" title={s.closestPair}>
                        <span>{s.mech} {s.angleDeg}°</span>
                        <span className={s.status === 'CLASH' ? 'font-bold text-red-700' : s.status === 'TIGHT' ? 'text-amber-700' : 'text-emerald-800'}>
                          {s.minGapMm.toFixed(2)} mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {frontMode === 'qa73' && qa73Audit && (
              <div className="space-y-1.5 rounded border border-blue-300 bg-blue-50/60 p-2 text-[9.5px]">
                <div className="flex items-center justify-between font-bold text-blue-950">
                  <span>QA7.3 · Cụm trước S1/S3 ({frontMode === 'qa73' ? 'Đang thử' : 'Đang ẩn · xem QA7.2'})</span>
                  <span
                    className={
                      qa73Audit.status === 'CLASH'
                        ? 'text-red-700'
                        : qa73Audit.status === 'TIGHT'
                          ? 'text-amber-700'
                          : 'text-emerald-800'
                    }
                  >
                    {qa73Audit.status} · cấn {qa73Audit.clashCount} · thiếu {qa73Audit.missingCount}
                  </span>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[9px] text-slate-800">
                  <div className="font-bold">
                    Ống vuông 6063-T5 12×12 thành 1 · L=230.33 mm [CHƯA CHỐT MUA]
                  </div>
                  <div className="font-mono">
                    A={qa73Audit.tubeStats.areaMm2}mm² · I={qa73Audit.tubeStats.iMm4}mm⁴ · E=68900MPa · m={qa73Audit.tubeStats.massG}g · δ={qa73Audit.tubeStats.pureMomentTipDeflMm}mm
                  </div>
                  <div className="mt-0.5 text-amber-900">{qa73Audit.tubeStats.caveat}</div>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1.5 text-[9px] text-slate-800">
                  <div className="font-bold">
                    Cân cụm trước: {qa73Audit.mass.totalQa73G.toFixed(1)} g (QA7.2 cũ {qa73Audit.mass.qa72FrontOldG.toFixed(1)} g · Δ{' '}
                    {qa73Audit.mass.deltaVsQa72G >= 0 ? '+' : ''}
                    {qa73Audit.mass.deltaVsQa72G.toFixed(1)} g)
                  </div>
                  <div className="font-mono">
                    Nhôm:{qa73Audit.mass.tubeAlu6063G}g · In PETG:{qa73Audit.mass.printedPartsEstG}g · Vít/ống:{qa73Audit.mass.fastenersEstG}g
                  </div>
                </div>

                {qa73Audit.conflicts.length > 0 && (
                  <div className="space-y-1">
                    <div className="font-bold text-red-900">Xung đột / Thiếu kết cấu thật (không tự dịch)</div>
                    {qa73Audit.conflicts.map((c) => (
                      <div
                        key={c.id}
                        className={`rounded border p-1 ${
                          c.severity === 'CLASH' || c.severity === 'MISSING'
                            ? 'border-red-300 bg-red-50 text-red-950'
                            : 'border-amber-300 bg-amber-50 text-amber-950'
                        }`}
                      >
                        <div className="flex justify-between font-bold">
                          <span>[{c.severity}] {c.pair}</span>
                          <span className="font-mono">{c.measuredMm} mm</span>
                        </div>
                        <div className="font-mono text-[8.5px] opacity-80">{c.positionMm}</div>
                        <div className="text-[8.5px]">{c.note}</div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="overflow-x-auto rounded border border-slate-200 bg-white">
                  <table className="w-full text-left text-[8.5px]">
                    <thead className="bg-slate-100 text-slate-700">
                      <tr>
                        <th className="px-1 py-0.5">Mối nối</th>
                        <th className="px-1 py-0.5">Kiểu</th>
                        <th className="px-1 py-0.5 text-right">Hở</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {qa73Audit.joints.map((j) => (
                        <tr key={j.pair} title={j.detail}>
                          <td className="px-1 py-0.5 font-mono">{j.pair}</td>
                          <td className="px-1 py-0.5">{j.method === 'BOLTED_THROUGH' ? 'Vít xuyên' : j.method === 'UNIFIED_SOLID' ? 'Liền khối' : j.method}</td>
                          <td className="px-1 py-0.5 text-right font-mono">{j.gapMm.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="rounded border border-slate-200 bg-white p-1 font-mono text-[8.5px]">
                  <div className="mb-0.5 font-sans font-bold text-slate-800">Quét S1 (0°..82°) &amp; S3 (−40°..+40°)</div>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                    {qa73Audit.sweeps.map((s) => (
                      <div key={`${s.mech}-${s.angleDeg}`} className="flex justify-between" title={s.closestPair}>
                        <span>{s.mech} {s.angleDeg}°</span>
                        <span
                          className={
                            s.status === 'CLASH'
                              ? 'font-bold text-red-700'
                              : s.status === 'TIGHT'
                                ? 'text-amber-700'
                                : 'text-emerald-800'
                          }
                        >
                          {s.minGapMm.toFixed(2)} mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!audit ? (
              <div className="rounded border border-slate-200 bg-slate-50 p-3 text-center text-[10.5px] text-slate-600">
                Bấm <b>Quét 3D</b> để đo trực tiếp khoảng hở 3 trục, tay S4+S2 ở 0/45/90° và vùng tua vít.
              </div>
            ) : (
              <>
                <div className={`rounded border px-2.5 py-1.5 text-[10.5px] font-bold ${statusTone(audit.status)}`}>
                  Trạng thái thực: {audit.status} · Treo: {audit.floatingCount} · Cấn: {audit.clashCount} · Khít:{' '}
                  {audit.tightCount} · Vướng tua vít: {audit.blockedToolCount}
                </div>

                {/* Stowed bbox */}
                <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                  <div className="rounded border border-slate-200 bg-slate-50 p-1.5">
                    <div className="text-slate-500">Bao thu gọn (QA5 TẮT)</div>
                    <div className="font-mono font-bold">
                      {audit.stowedBboxQa5Off.widthX}×{audit.stowedBboxQa5Off.heightY}×{audit.stowedBboxQa5Off.depthZ}
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 bg-slate-50 p-1.5">
                    <div className="text-slate-500">Bao thu gọn (QA5 BẬT)</div>
                    <div className="font-mono font-bold">
                      {audit.stowedBboxQa5On.widthX}×{audit.stowedBboxQa5On.heightY}×{audit.stowedBboxQa5On.depthZ}
                    </div>
                  </div>
                </div>

                {/* Continuity table */}
                <div className="overflow-x-auto rounded border border-slate-200">
                  <table className="w-full text-left text-[9.5px]">
                    <thead className="bg-slate-100 text-slate-700">
                      <tr>
                        <th className="px-1.5 py-1">Gá</th>
                        <th className="px-1.5 py-1">Dầm tựa</th>
                        <th className="px-1.5 py-1 text-right">Hở (mm)</th>
                        <th className="px-1.5 py-1">ĐK</th>
                        <th className="px-1.5 py-1 text-right">Vật cản</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {audit.mounts.map((m) => (
                        <tr key={m.id}>
                          <td className="px-1.5 py-1 font-bold">{m.id}</td>
                          <td className="px-1.5 py-1 font-mono text-[9px]">{m.targetBeam}</td>
                          <td className="px-1.5 py-1 text-right font-mono">{m.gapToTargetMm.toFixed(2)}</td>
                          <td
                            className={`px-1.5 py-1 font-bold ${
                              m.status === 'SEATED'
                                ? 'text-emerald-800'
                                : m.status === 'TIGHT'
                                  ? 'text-amber-700'
                                  : 'text-red-700'
                            }`}
                          >
                            {m.status}
                          </td>
                          <td
                            className={`px-1.5 py-1 text-right font-mono ${
                              m.obstacleStatus === 'CLASH'
                                ? 'font-bold text-red-700'
                                : m.obstacleStatus === 'TIGHT'
                                  ? 'text-amber-700'
                                  : 'text-slate-700'
                            }`}
                            title={m.closestObstaclePair}
                          >
                            {m.closestObstacleGapMm.toFixed(1)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* S4+S2 sweep */}
                <div className="rounded border border-slate-200 p-2 text-[10px]">
                  <div className="mb-1 font-bold text-slate-800">Quét tay cờ S4 + S2 (hình bình hành 0°)</div>
                  <div className="space-y-0.5 font-mono text-[9.5px]">
                    {audit.flagSweep.map((s) => (
                      <div key={s.deg} className="flex justify-between">
                        <span>
                          {s.deg}° → ({s.s2WorldPos.join(',')}) góc:{s.s2WorldPitchDeg}°
                        </span>
                        <span
                          className={
                            s.status === 'CLASH'
                              ? 'font-bold text-red-700'
                              : s.status === 'TIGHT'
                                ? 'text-amber-700'
                                : 'text-emerald-800'
                          }
                        >
                          {s.minGapToStaticMm} mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* QA7.2: S2 hard shoulder contact */}
                <div className="rounded border border-slate-200 p-2 text-[10px]">
                  <div className="mb-1 font-bold text-slate-800">
                    QA7.2 · Mặt tỳ cứng S2 (hệ tọa độ tay cờ S4)
                  </div>
                  <div className="space-y-0.5 font-mono text-[9.5px]">
                    {audit.s2HardContactChecks.map((c) => (
                      <div key={c.deg} className="flex justify-between">
                        <span>
                          {c.deg}° tay:{c.bossToArmGapMm.toFixed(2)} cầu:{c.bossToBridgeGapMm.toFixed(2)} S:{c.contactAreaMm2}mm²
                        </span>
                        <span
                          className={
                            c.status === 'HARD_CONTACT'
                              ? 'font-bold text-emerald-800'
                              : 'font-bold text-red-700'
                          }
                        >
                          {c.status === 'HARD_CONTACT' ? `TỲ CỨNG · khe+${c.unloadedSideGapMm}` : c.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* QA7.2: Full 0..360 wheel revolution cross-section scan */}
                <div className="space-y-1.5 rounded border border-slate-200 p-2 text-[10px]">
                  <div className="font-bold text-slate-800">
                    QA7.2 · Quét tròn bánh 0°..345° (M1/M2 ↔ lốp/mâm/nan/hub/vít)
                  </div>
                  {audit.wheelFullRevChecks.map((w) => (
                    <div
                      key={w.mountId}
                      className={`rounded border p-1.5 font-mono text-[9px] ${
                        w.status === 'CLASH'
                          ? 'border-red-300 bg-red-50 text-red-900'
                          : w.status === 'TIGHT'
                            ? 'border-amber-300 bg-amber-50 text-amber-900'
                            : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      }`}
                    >
                      <div className="flex justify-between font-bold">
                        <span>
                          {w.mountId} · min {w.minGapMm.toFixed(2)} mm @{w.worstAngleDeg}°
                        </span>
                        <span>{w.status}</span>
                      </div>
                      <div>
                        Lốp:{w.perPartMinGapMm.tire} Mâm:{w.perPartMinGapMm.rim} Nan:{w.perPartMinGapMm.spokes} Hub:{w.perPartMinGapMm.hub} Vít:{w.perPartMinGapMm.bolts}
                      </div>
                      <div>
                        Cụm ổ/đệm min: {w.bearingStackMinGapMm.toFixed(2)} mm · công-xôn {w.shaftOverhangMm} mm
                      </div>
                      <div className="text-[8.5px] opacity-80">{w.worstPair}</div>
                      <div className="mt-0.5 font-sans text-[9px] text-amber-900">
                        {w.missingDataNote}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
