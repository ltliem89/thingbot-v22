import React, { useMemo, useState } from 'react';
import { ScanSearch, Wrench, X } from 'lucide-react';
import {
  QA7_MOUNT_TABLE,
  QA7_PARAM_SPECS,
  computeQa7MassSummary,
} from '../domain/qa7Mounts';
import type { Qa7AuditReport } from '../domain/f1CollisionAudit';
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
  onClose: () => void;
  onSelectMount: (id: F1MountId | null) => void;
  onToggleHighlight: () => void;
  onChangeExplode: (val: number) => void;
  onToggleToolZones: () => void;
  onChangeFlagArmDeg: (deg: number) => void;
  onRunAudit: () => void;
}

export const Qa7MountsPanel: React.FC<Qa7MountsPanelProps> = ({
  selectedMount,
  highlightLoadPath,
  explodeAmount,
  toolZonesVisible,
  flagArmDeg,
  audit,
  onClose,
  onSelectMount,
  onToggleHighlight,
  onChangeExplode,
  onToggleToolZones,
  onChangeFlagArmDeg,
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
