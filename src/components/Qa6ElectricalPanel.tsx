import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, ScanSearch, ShieldAlert, X } from 'lucide-react';
import {
  QA6_PARTS_CLASSIFICATION,
  QA6_SPEC,
  computeQa6BomReport,
  computeQa6HarnessMetrics,
  computeQa6HelicalDrumState,
  type Qa6WireRouteId,
} from '../domain/qa6Electrical';
import type { Qa6CollisionAuditReport } from '../domain/f1CollisionAudit';
import type { F1M4GearConfig } from '../domain/f1MassAndWinch';
import type { Qa5BarSectionId } from '../domain/qa5ClimbPhysics';

type Qa6Tab = 'routes' | 'parts' | 'collision' | 'bom';

interface Qa6ElectricalPanelProps {
  m4Config: F1M4GearConfig;
  barSection: Qa5BarSectionId;
  routeVis: Record<Qa6WireRouteId, boolean>;
  showShell: boolean;
  qa5PreviewVisible: boolean;
  audit: Qa6CollisionAuditReport | null;
  onClose: () => void;
  onToggleRoute: (id: Qa6WireRouteId) => void;
  onSetRoutePreset: (preset: 'all' | 'power' | 'signal' | 'none') => void;
  onToggleShell: () => void;
  onToggleQa5Preview: () => void;
  onGoView: (view: 'f1Chassis' | 'f1Pcb' | 'f1Winch' | 'f1Overview') => void;
  onRunAudit: () => void;
}

export const Qa6ElectricalPanel: React.FC<Qa6ElectricalPanelProps> = ({
  m4Config,
  barSection,
  routeVis,
  showShell,
  qa5PreviewVisible,
  audit,
  onClose,
  onToggleRoute,
  onSetRoutePreset,
  onToggleShell,
  onToggleQa5Preview,
  onGoView,
  onRunAudit,
}) => {
  const [tab, setTab] = useState<Qa6Tab>('routes');

  const harness = useMemo(() => computeQa6HarnessMetrics(m4Config), [m4Config]);
  const bom = useMemo(() => computeQa6BomReport(m4Config, barSection), [m4Config, barSection]);
  const drumStates = useMemo(
    () => [0, 130, 260].map((ext) => ({ ext, ...computeQa6HelicalDrumState(ext) })),
    []
  );

  const keeperGapMm = Number(
    (QA6_SPEC.hookKeeperBarR - QA6_SPEC.hookKeeperBarDiaMm / 2 - QA6_SPEC.hookSheaveFlangeR).toFixed(2)
  );

  const sevBadgeClass = (sev: 'clash' | 'tight' | 'ok') =>
    sev === 'clash'
      ? 'font-bold text-red-700'
      : sev === 'tight'
        ? 'font-semibold text-amber-700'
        : 'text-emerald-800';

  const statusTone = (status: 'CLASH' | 'TIGHT' | 'CLEAR') =>
    status === 'CLASH'
      ? 'border-red-400 bg-red-50 text-red-900'
      : status === 'TIGHT'
        ? 'border-amber-400 bg-amber-50 text-amber-900'
        : 'border-emerald-400 bg-emerald-50 text-emerald-900';

  return (
    <div className="pointer-events-auto absolute top-3 right-3 z-30 flex max-h-[calc(100vh-88px)] w-[372px] flex-col rounded-lg border border-slate-300 bg-white text-slate-900 shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
        <div>
          <div className="text-[12.5px] font-bold text-slate-900">
            QA6 Điện, giữ dây &amp; Puly/Tang (F1-610 · M4-{m4Config})
          </div>
          <div className="text-[10px] text-slate-600">
            PCB 86×62×14 sau thấp · UBEC tách rời · W01–W08 có kẹp C · Giữ QA4/QA5/M4 cũ
          </div>
        </div>
        <button
          onClick={onClose}
          title="Đóng bảng QA6"
          className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
        >
          <X size={14} />
        </button>
      </div>

      {/* Quick inspection bar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold">
        <button
          onClick={() => onGoView('f1Chassis')}
          className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-slate-800 hover:bg-slate-100"
        >
          Đáy
        </button>
        <button
          onClick={() => onGoView('f1Pcb')}
          className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-slate-800 hover:bg-slate-100"
        >
          Mạch
        </button>
        <button
          onClick={() => onGoView('f1Winch')}
          className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 text-slate-800 hover:bg-slate-100"
        >
          Tời
        </button>
        <button
          onClick={onToggleShell}
          className={`flex items-center gap-1 rounded border px-1.5 py-0.5 ${
            showShell
              ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              : 'border-amber-600 bg-amber-50 text-amber-900'
          }`}
        >
          {showShell ? <EyeOff size={10} /> : <Eye size={10} />}
          {showShell ? 'Ẩn vỏ' : 'Hiện vỏ'}
        </button>
        <button
          onClick={onToggleQa5Preview}
          title="Bật/tắt cụm cột + tang xoắn Ø24 + puly móc rãnh U để soi trực tiếp"
          className={`rounded border px-1.5 py-0.5 ${
            qa5PreviewVisible
              ? 'border-rose-700 bg-rose-50 text-rose-900'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {qa5PreviewVisible ? 'Ẩn tang QA5' : 'Soi tang QA5'}
        </button>
        <button
          onClick={() => {
            onRunAudit();
            setTab('collision');
          }}
          className="ml-auto flex items-center gap-1 rounded border border-teal-700 bg-teal-700 px-2 py-0.5 text-white hover:bg-teal-800"
        >
          <ScanSearch size={10} /> Quét
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white text-[10.5px] font-semibold">
        {(
          [
            ['routes', 'Tuyến W01–08'],
            ['parts', 'Puly & Tang'],
            ['collision', 'Va chạm'],
            ['bom', 'BOM & Bền'],
          ] as [Qa6Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => {
              setTab(id);
              if (id === 'collision' && !audit) onRunAudit();
            }}
            className={`flex-1 border-b-2 py-1.5 ${
              tab === id
                ? 'border-teal-700 bg-teal-50/70 text-teal-900'
                : 'border-transparent text-slate-600 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-3 py-2 text-[10.5px] leading-snug">
        {tab === 'routes' && (
          <div className="space-y-2">
            {/* Summary strip */}
            <div className="grid grid-cols-3 gap-1 text-[9.5px]">
              <div className="rounded border border-slate-200 bg-slate-50 p-1.5">
                <div className="text-slate-500">Tổng dài dây</div>
                <div className="font-mono font-bold text-slate-900">
                  {harness.totalLengthMm.toFixed(0)} mm
                </div>
                <div className="text-[9px] text-slate-500">
                  N:{harness.powerLengthMm.toFixed(0)} · T:{harness.signalLengthMm.toFixed(0)}
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-1.5">
                <div className="text-slate-500">Khối dây + kẹp</div>
                <div className="font-mono font-bold text-slate-900">
                  {(harness.totalWireMassG + harness.totalClipMassG).toFixed(1)} g
                </div>
                <div className="text-[9px] text-slate-500">
                  {harness.totalClipCount} kẹp C ({harness.totalClipMassG.toFixed(1)} g)
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-1.5">
                <div className="text-slate-500">Tách N ↔ T</div>
                <div
                  className={`font-mono font-bold ${
                    harness.minPowerSignalSepMm < 4
                      ? 'text-red-700'
                      : harness.minPowerSignalSepMm < 10
                        ? 'text-amber-700'
                        : 'text-emerald-800'
                  }`}
                >
                  {harness.minPowerSignalSepMm.toFixed(1)} mm
                </div>
                <div className="truncate text-[9px] text-slate-500" title={harness.closestPowerSignalPair}>
                  {harness.closestPowerSignalPair}
                </div>
              </div>
            </div>

            {/* Filter preset buttons */}
            <div className="flex items-center gap-1 text-[9.5px] font-semibold">
              <span className="text-slate-600 mr-1">Hiện:</span>
              {(
                [
                  ['all', 'Tất cả'],
                  ['power', 'Chỉ nguồn'],
                  ['signal', 'Chỉ tín hiệu'],
                  ['none', 'Ẩn hết'],
                ] as const
              ).map(([preset, label]) => (
                <button
                  key={preset}
                  onClick={() => onSetRoutePreset(preset)}
                  className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-slate-700 hover:bg-slate-100"
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Route checkboxes */}
            <div className="space-y-1">
              {harness.routes.map((r) => {
                const checked = !!routeVis[r.id];
                return (
                  <label
                    key={r.id}
                    className={`flex cursor-pointer items-start gap-2 rounded border p-1.5 ${
                      checked ? 'border-slate-300 bg-white' : 'border-slate-200 bg-slate-50 opacity-65'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleRoute(r.id)}
                      className="mt-0.5 accent-teal-700"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-slate-900">
                          {r.id}{' '}
                          <span
                            className={`ml-0.5 rounded px-1 py-0 text-[8.5px] font-bold uppercase ${
                              r.kind === 'power'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-sky-100 text-sky-800'
                            }`}
                          >
                            {r.kind === 'power' ? 'Nguồn' : 'Tín hiệu'}
                          </span>
                        </span>
                        <span className="font-mono text-[9.5px] text-slate-700">
                          {r.lengthMm.toFixed(0)} mm · {r.massG.toFixed(1)} g
                        </span>
                      </div>
                      <div className="text-[9.5px] text-slate-700">{r.name}</div>
                      <div className="flex flex-wrap items-center gap-x-2 text-[9px] text-slate-500">
                        <span>{r.awg}</span>
                        <span>{r.clipCount} kẹp C</span>
                        <span>{r.hasServiceLoop ? 'Có vòng chùng khớp' : 'Cố định dọc khung'}</span>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'parts' && (
          <div className="space-y-2 text-[10px]">
            {/* Bought GT2 vs QA5 U-groove & helical drum specs */}
            <div className="rounded border border-slate-200 bg-slate-50 p-2 space-y-1">
              <div className="font-bold text-slate-800">
                Puly GT2 mua sẵn (đai 6 mm · KHÔNG rãnh U)
              </div>
              <div className="text-[9.5px] text-slate-700">
                36T×4, 40T×1, 16T×1 và cặp phụ QA4 (38T/32T + 16T): thân răng GT2 phẳng, 2 vành chặn
                rộng lòng <b>{QA6_SPEC.gt2InnerFlangeGapMm} mm</b>, dày {QA6_SPEC.gt2FlangeThickMm} mm,
                gờ +{QA6_SPEC.gt2FlangeLipHeightMm} mm.
              </div>
            </div>

            <div className="rounded border border-slate-200 p-2 space-y-1">
              <div className="font-bold text-slate-800">
                Puly móc QA5 rãnh U bo tròn &amp; thanh chặn chống bật
              </div>
              <div className="text-[9.5px] text-slate-700">
                Cáp Ø{QA6_SPEC.drumCableDiaMm} · R đáy <b>{QA6_SPEC.hookSheaveCoreRootR}</b> · R tâm{' '}
                <b>{QA6_SPEC.hookSheaveCenterR}</b> · bo U R{QA6_SPEC.hookSheaveGrooveR} · gờ R
                {QA6_SPEC.hookSheaveFlangeR} · thanh chặn Ø{QA6_SPEC.hookKeeperBarDiaMm} ở R
                {QA6_SPEC.hookKeeperBarR} (khe <b>{keeperGapMm} mm</b> &lt; Ø{QA6_SPEC.drumCableDiaMm} cáp).
              </div>
            </div>

            <div className="rounded border border-slate-200 p-2 space-y-1.5">
              <div className="font-bold text-slate-800">
                Tang rãnh xoắn Ø24 · lòng 16 · vành Ø31 · bước {QA6_SPEC.drumGroovePitchMm}
              </div>
              <div className="text-[9.5px] text-slate-600">
                Tổng {QA6_SPEC.drumTotalTurns} vòng ({QA6_SPEC.drumDeadTurns} vòng giữ) · R tâm{' '}
                <b>{QA6_SPEC.drumCenterR} mm</b> · neo vít M2.5 tại đầu vòng #0
              </div>
              <table className="w-full text-left text-[9.5px] border border-slate-200">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="px-1.5 py-1">Hành trình</th>
                    <th className="px-1.5 py-1 text-right">Còn (vòng)</th>
                    <th className="px-1.5 py-1 text-right">Vòng giữ</th>
                    <th className="px-1.5 py-1 text-right">X thoát</th>
                  </tr>
                </thead>
                <tbody>
                  {drumStates.map((d) => (
                    <tr key={d.ext} className="border-t border-slate-200 font-mono">
                      <td className="px-1.5 py-1 font-sans">+{d.ext} mm</td>
                      <td className="px-1.5 py-1 text-right">{d.turnsOnDrum.toFixed(2)}</td>
                      <td
                        className={`px-1.5 py-1 text-right font-bold ${
                          d.preservesDeadTurns ? 'text-emerald-800' : 'text-red-700'
                        }`}
                      >
                        {d.deadTurnsRemaining.toFixed(2)}
                      </td>
                      <td className="px-1.5 py-1 text-right">{d.exitWorldX.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="text-[9px] text-slate-600">
                Bề rộng 10 bước: <b>{drumStates[0].activeHelixSpanMm.toFixed(2)} mm</b> / 16 mm · dư mỗi vành{' '}
                <b>{drumStates[0].flangeMarginMm.toFixed(2)} mm</b> · dung lượng {drumStates[0].grooveCapLenMm} mm
              </div>
            </div>

            {/* Supply classification */}
            <div>
              <div className="mb-1 font-bold text-slate-800">Phân loại MUA / IN / GIA CÔNG</div>
              <div className="overflow-x-auto rounded border border-slate-200">
                <table className="w-full text-left text-[9px]">
                  <thead className="bg-slate-100 text-slate-700">
                    <tr>
                      <th className="px-1.5 py-1">Chi tiết</th>
                      <th className="px-1 py-1">Loại</th>
                      <th className="px-1 py-1 text-right">SL</th>
                      <th className="px-1.5 py-1 text-right">g</th>
                    </tr>
                  </thead>
                  <tbody>
                    {QA6_PARTS_CLASSIFICATION.map((p) => (
                      <tr key={p.id} className="border-t border-slate-200">
                        <td className="px-1.5 py-1">
                          <div className="font-medium text-slate-900">{p.name}</div>
                          <div className="text-[8.5px] text-slate-500">{p.spec}</div>
                        </td>
                        <td className="px-1 py-1 align-top">
                          <span
                            className={`rounded px-1 py-0.5 text-[8px] font-bold ${
                              p.supply === 'MUA'
                                ? 'bg-blue-100 text-blue-800'
                                : p.supply === 'IN'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {p.supply}
                          </span>
                        </td>
                        <td className="px-1 py-1 text-right font-mono align-top">{p.qty}</td>
                        <td className="px-1.5 py-1 text-right font-mono align-top">{p.massG.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === 'collision' && (
          <div className="space-y-2 text-[10px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-700">Quét va chạm 3D thật (QA4 + QA5 + Điện)</span>
              <button
                onClick={onRunAudit}
                className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[9.5px] font-semibold hover:bg-slate-100"
              >
                Quét lại
              </button>
            </div>

            {!audit && (
              <div className="rounded border border-slate-200 bg-slate-50 p-3 text-center text-slate-600">
                Bấm <b>Quét lại</b> để đo bao tĩnh thực, gối M4, dây W01–W08 và tang xoắn.
              </div>
            )}

            {audit && (
              <>
                <div className={`rounded border p-2 ${statusTone(audit.status)}`}>
                  <div className="flex items-center justify-between">
                    <span>
                      Trạng thái đo: <b>{audit.status}</b>
                    </span>
                    <span className="font-mono">
                      Va chạm: <b>{audit.clashCount}</b> · Sát: <b>{audit.tightCount}</b>
                    </span>
                  </div>
                  <div className="mt-0.5">
                    Bao tĩnh (gập S1, QA5 TẮT):{' '}
                    <b>
                      {audit.stowedBboxQa5Off.widthX}×{audit.stowedBboxQa5Off.heightY}×
                      {audit.stowedBboxQa5Off.depthZ} mm
                    </b>
                  </div>
                  <div>
                    Bao tĩnh (gập S1, QA5 BẬT):{' '}
                    <b>
                      {audit.stowedBbox.widthX}×{audit.stowedBbox.heightY}×{audit.stowedBbox.depthZ} mm
                    </b>{' '}
                    (
                    <span
                      className={
                        audit.stowedBbox.within295x500x295 && audit.stowedBboxQa5Off.within295x500x295
                          ? 'text-emerald-800'
                          : 'text-red-700 font-bold'
                      }
                    >
                      {audit.stowedBbox.within295x500x295 && audit.stowedBboxQa5Off.within295x500x295
                        ? '≤295×500×295'
                        : 'VƯỢT BAO!'}
                    </span>
                    )
                  </div>
                  <div>
                    Tang ở +260 mm: còn <b>{audit.drumExitCheck.turnsOnDrumAtMax}</b> vòng (giữ{' '}
                    <b>{audit.drumExitCheck.deadTurnsAtMax}</b>) · tiếp tuyến min{' '}
                    <b>{audit.drumExitCheck.minTangentDistToCoreMm} mm</b>
                  </div>
                  <div>
                    Tách nguồn ↔ tín hiệu min: <b>{audit.minPowerSignalSepMm} mm</b> ({audit.closestPowerSignalPair})
                  </div>
                </div>

                {/* Honest M4 post checks */}
                <div>
                  <div className="mb-1 font-bold text-slate-800">Kiểm gối M4 (báo trung thực)</div>
                  <div className="space-y-0.5">
                    {audit.m4PostFindings.map((f) => (
                      <div
                        key={f.pair}
                        className="flex items-center justify-between rounded border border-slate-200 px-1.5 py-1 text-[9.5px]"
                      >
                        <span className="truncate pr-2">{f.pair}</span>
                        <span className={`font-mono ${sevBadgeClass(f.severity)}`}>
                          {f.minGapMm.toFixed(2)} mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Wire clearances during QA4 & QA5 motion */}
                <div>
                  <div className="mb-1 font-bold text-slate-800">Khe dây W01–W08 khi QA4 &amp; QA5 chuyển động</div>
                  <div className="overflow-x-auto rounded border border-slate-200">
                    <table className="w-full text-left text-[9px]">
                      <thead className="bg-slate-100 text-slate-700">
                        <tr>
                          <th className="px-1.5 py-1">Tuyến</th>
                          <th className="px-1 py-1 text-right">QA4 (mm)</th>
                          <th className="px-1 py-1 text-right">QA5 (mm)</th>
                          <th className="px-1.5 py-1">Sát nhất</th>
                        </tr>
                      </thead>
                      <tbody>
                        {audit.wireClearances.map((w) => (
                          <tr key={w.id} className="border-t border-slate-200">
                            <td className="px-1.5 py-1 font-mono font-bold">{w.id}</td>
                            <td className={`px-1 py-1 text-right font-mono ${sevBadgeClass(w.minGapQa4Mm < 0 ? 'clash' : w.minGapQa4Mm < 2 ? 'tight' : 'ok')}`}>
                              {w.minGapQa4Mm.toFixed(1)}
                            </td>
                            <td className={`px-1 py-1 text-right font-mono ${sevBadgeClass(w.minGapQa5Mm < 0 ? 'clash' : w.minGapQa5Mm < 2 ? 'tight' : 'ok')}`}>
                              {w.minGapQa5Mm.toFixed(1)}
                            </td>
                            <td className="px-1.5 py-1 text-slate-600 truncate max-w-[140px]">
                              {w.minGapQa4Mm <= w.minGapQa5Mm ? w.qa4Blocker : w.qa5Blocker}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Electronics static pairs */}
                <div>
                  <div className="mb-1 font-bold text-slate-800">Khe cụm điện tử, tang &amp; puly móc</div>
                  <div className="space-y-0.5">
                    {audit.electronicsFindings.map((f) => (
                      <div
                        key={f.pair}
                        className="flex items-center justify-between rounded border border-slate-200 px-1.5 py-1 text-[9.5px]"
                      >
                        <span className="truncate pr-2">{f.pair}</span>
                        <span className={`font-mono ${sevBadgeClass(f.severity)}`}>
                          {f.minGapMm.toFixed(2)} mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {tab === 'bom' && (
          <div className="space-y-2 text-[10px]">
            <div className="rounded border border-slate-200 bg-slate-50 p-2 space-y-1">
              <div className="font-bold text-slate-800">Cân lại BOM QA6 (cơ sở QA5 · xà {barSection})</div>
              <div>
                Gốc QA5: rỗng <b>{bom.baseQa5DryG} g</b> · +9 bóng <b>{bom.baseQa5Loaded9G} g</b>
              </div>
              <div>
                Thêm mới QA6: +{bom.qa6AddedPartsG} g gá/khay/PS2/chặn · +{bom.qa6HarnessWireG} g dây · +
                {bom.qa6ClipsG} g kẹp C · trừ -{bom.qa6RemovedLegacyWireAndTrayG} g khay/dây bay cũ
              </div>
              <div>
                Chênh ròng QA6: <b>{bom.qa6NetDeltaG >= 0 ? `+${bom.qa6NetDeltaG}` : bom.qa6NetDeltaG} g</b>
              </div>
              <div className="pt-0.5 border-t border-slate-200">
                Tổng QA6 rỗng: <b>{bom.qa6DryTotalG} g</b> (dư {bom.marginDry2400G} g) · +9 bóng:{' '}
                <b>{bom.qa6Loaded9TotalG} g</b>{' '}
                <span className={bom.marginLoaded92400G >= 0 ? 'text-emerald-800 font-bold' : 'text-red-700 font-bold'}>
                  ({bom.marginLoaded92400G >= 0 ? `dư ${bom.marginLoaded92400G} g` : `vượt ${-bom.marginLoaded92400G} g`})
                </span>
              </div>
              <div className="text-[9px] text-slate-600">
                Danh mục: {bom.boughtPartsCount} MUA · {bom.printedPartsCount} IN · {bom.machinedPartsCount} GIA CÔNG
              </div>
            </div>

            <div className="rounded border border-slate-200 p-2 space-y-1">
              <div className="font-bold text-slate-800">Tình trạng gối M4 (không giấu lỗi cũ)</div>
              {bom.m4PostChecks.map((c) => (
                <div key={c.label} className="rounded border border-slate-200 bg-slate-50 p-1.5 text-[9.5px]">
                  <div className="flex items-center justify-between font-semibold">
                    <span>{c.label}</span>
                    <span
                      className={
                        c.status === 'CLASH'
                          ? 'text-red-700'
                          : c.status === 'TIGHT'
                            ? 'text-amber-700'
                            : 'text-emerald-800'
                      }
                    >
                      {c.status}
                    </span>
                  </div>
                  <div className="text-[9px] text-slate-600 mt-0.5">{c.note}</div>
                </div>
              ))}
            </div>

            <div className="rounded border border-amber-300 bg-amber-50 p-2 space-y-1">
              <div className="flex items-center gap-1 font-bold text-amber-900">
                <ShieldAlert size={11} /> Các hạng mục CHƯA KIỂM thực nghiệm
              </div>
              {bom.unverifiedItems.map((item) => (
                <div key={item} className="text-[9px] text-amber-900">
                  • {item}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
