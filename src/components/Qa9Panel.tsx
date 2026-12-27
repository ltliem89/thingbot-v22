import React from 'react';
import { ScanSearch, X } from 'lucide-react';
import type { Qa9AuditReport } from '../domain/qa9FullIntegration';

interface Qa9PanelProps {
  enabled: boolean;
  labelsVisible: boolean;
  audit: Qa9AuditReport | null;
  onClose: () => void;
  onToggleEnabled: () => void;
  onToggleLabels: () => void;
  onRunAudit: () => void;
  onFocus: () => void;
}

const statusTone = (status: 'CLASH' | 'TIGHT' | 'CLEAR' | 'OK') => {
  if (status === 'CLASH') return 'border-red-400 bg-red-50 text-red-900';
  if (status === 'TIGHT') return 'border-amber-400 bg-amber-50 text-amber-900';
  return 'border-emerald-400 bg-emerald-50 text-emerald-900';
};

/**
 * Bảng QA9 ngắn gọn tiếng Việt — 100% số liệu lấy từ auditQa9FullRobot() trên cảnh 3D thật
 * (không bịa số, không ẩn phát hiện; rung động luôn là CHUA_DUYET_RUNG).
 */
export const Qa9Panel: React.FC<Qa9PanelProps> = ({
  enabled,
  labelsVisible,
  audit,
  onClose,
  onToggleEnabled,
  onToggleLabels,
  onRunAudit,
  onFocus,
}) => {
  const holesOk = audit ? audit.holeRaycasts.filter((h) => h.open).length : 0;
  const holesTotal = audit ? audit.holeRaycasts.length : 0;

  return (
    <div className="pointer-events-auto absolute top-3 right-3 z-30 flex max-h-[calc(100vh-88px)] w-[372px] flex-col rounded-lg border border-slate-300 bg-white text-slate-900 shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
        <div>
          <div className="text-[12.5px] font-bold text-slate-900">
            QA9 · Tích hợp toàn xe (mặc định BẬT)
          </div>
          <div className="text-[10px] text-slate-600">
            P1–P4 dời/tai Ø2.4 · QM-Ø10×1 · 4 pát M3 · sàn thoi 7 lỗ · dây W01b/W05b
          </div>
        </div>
        <button
          onClick={onClose}
          title="Đóng bảng QA9"
          className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
        >
          <X size={14} />
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold">
        <button
          onClick={onToggleEnabled}
          className={`rounded border px-1.5 py-0.5 font-bold ${
            enabled
              ? 'border-fuchsia-800 bg-fuchsia-700 text-white hover:bg-fuchsia-800'
              : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
          }`}
          title="Bật/tắt toàn bộ cụm QA9 (P1–P4, QM-Ø10×1, M3, khoét dầm/sàn thoi, dây dẫn lại)"
        >
          {enabled ? 'QA9 ON' : 'QA9 OFF'}
        </button>
        <button
          onClick={onToggleLabels}
          className={`rounded border px-1.5 py-0.5 ${
            labelsVisible
              ? 'border-sky-600 bg-sky-50 text-sky-900'
              : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
          title="Hiện/ẩn 7 nhãn 3D QA9"
        >
          {labelsVisible ? 'Nhãn 3D: hiện' : 'Nhãn 3D: ẩn'}
        </button>
        <button
          onClick={onFocus}
          className="flex items-center gap-0.5 rounded border border-fuchsia-700 bg-white px-1.5 py-0.5 text-fuchsia-900 hover:bg-fuchsia-50"
          title="Xoay góc nhìn soi cụm máng P1–P4 + cầu M3"
        >
          <ScanSearch size={11} /> Soi QA9
        </button>
        <button
          onClick={onRunAudit}
          className="ml-auto rounded border border-slate-400 bg-slate-50 px-1.5 py-0.5 text-slate-800 hover:bg-slate-100"
          title="Chạy lại kiểm 3D thật (raycast lỗ, khe hở, quét bóng, cân bằng tải)"
        >
          Kiểm 3D ngay
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-2 overflow-y-auto px-3 py-2.5 text-[10.5px] leading-snug">
        {!audit ? (
          <div className="rounded border border-slate-300 bg-slate-50 px-2 py-2 text-slate-700">
            Chưa có kết quả kiểm 3D. Bấm <b>Kiểm 3D ngay</b> để chạy auditQa9FullRobot trên cảnh thật.
          </div>
        ) : (
          <>
            {/* Tổng trạng thái */}
            <div className="flex flex-wrap items-center gap-1">
              <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${statusTone(audit.status)}`}>
                {audit.status} · cấn {audit.clashCount} · sát {audit.tightCount}
              </span>
              <span className="rounded border border-amber-400 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                Rung: {audit.vibrationStatus}
              </span>
              <span
                className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                  audit.ballCorridorClear ? statusTone('OK') : statusTone('CLASH')
                }`}
              >
                Lòng bóng 44: {audit.ballCorridorClear ? 'SẠCH' : 'XÂM PHẠM'}
              </span>
            </div>

            {/* Raycast lỗ thật */}
            <div>
              <div className="mb-0.5 flex items-center justify-between text-[10px] font-bold uppercase text-slate-600">
                <span>Lỗ thật raycast</span>
                <span className={holesOk === holesTotal ? 'text-emerald-700' : 'text-red-700'}>
                  {holesOk}/{holesTotal} mở
                </span>
              </div>
              <div className="grid grid-cols-1 gap-0.5">
                {audit.holeRaycasts.map((h) => (
                  <div
                    key={h.id}
                    className={`flex items-center justify-between rounded border px-1.5 py-[1px] text-[9.5px] ${
                      h.open ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900' : 'border-red-300 bg-red-50 text-red-900 font-bold'
                    }`}
                  >
                    <span>{h.open ? 'OK' : 'BỊ CHẶN'} · {h.id}</span>
                    <span className="ml-1 truncate text-slate-500" title={h.detail}>{h.detail}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* P1–P4 */}
            <div>
              <div className="mb-0.5 text-[10px] font-bold uppercase text-slate-600">Pát P1–P4</div>
              <div className="space-y-0.5">
                {audit.brackets.map((b) => (
                  <div key={b.id} className="rounded border border-slate-200 bg-slate-50 px-1.5 py-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{b.id}</span>
                      <span className={`rounded border px-1 text-[9.5px] font-bold ${statusTone(b.status)}`}>
                        {b.status} · min {b.minClearanceMm.toFixed(2)} mm
                      </span>
                    </div>
                    <div className="text-[9.5px] text-slate-600">
                      Tai Ø2.4: {b.earHolesOpen ? 'HỞ' : 'BÍT'}
                      {b.beltGapMm !== null ? ` · Khe đai: ${b.beltGapMm.toFixed(2)} mm` : ''} · {b.massG.toFixed(2)} g
                    </div>
                    <div className="truncate text-[9.5px] text-slate-500" title={b.closestObstacle}>
                      Gần nhất: {b.closestObstacle}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pát M3 */}
            <div>
              <div className="mb-0.5 flex items-center justify-between text-[10px] font-bold uppercase text-slate-600">
                <span>4 pát M3 mặt trước (máng lên)</span>
                <span className="normal-case text-slate-500">
                  giằng chéo {audit.m3CrossBraceMassG.toFixed(2)} g · vít {audit.m3FastenersG.toFixed(1)} g
                </span>
              </div>
              <div className="space-y-0.5">
                {audit.m3Brackets.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5">
                    <span className="font-bold">{m.id}</span>
                    <span className={`rounded border px-1 text-[9.5px] font-bold ${statusTone(m.status)}`}>
                      {m.status} · min {m.minClearanceMm.toFixed(2)} mm · lỗ {m.holesOpen ? 'HỞ' : 'BÍT'}
                    </span>
                  </div>
                ))}
                {audit.m3Brackets.map((m) => (
                  <div key={`${m.id}-obs`} className="truncate px-1 text-[9px] text-slate-500" title={m.closestObstacle}>
                    {m.id}: {m.closestObstacle}
                  </div>
                ))}
              </div>
            </div>

            {/* Quét động */}
            <div>
              <div className="mb-0.5 text-[10px] font-bold uppercase text-slate-600">Quét bóng / cơ cấu động</div>
              <div className="space-y-0.5">
                {audit.sweeps.map((s, i) => (
                  <div
                    key={`${s.group}-${s.step}-${i}`}
                    className="flex items-center justify-between gap-1 rounded border border-slate-200 bg-white px-1.5 py-[1px]"
                  >
                    <span className="truncate">
                      <b>{s.group}</b> · {s.step}
                    </span>
                    <span className={`shrink-0 rounded border px-1 text-[9.5px] font-bold ${statusTone(s.status)}`} title={s.closestPair}>
                      {s.status} {s.minGapMm.toFixed(2)} mm
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Phát hiện thật */}
            <div>
              <div className="mb-0.5 text-[10px] font-bold uppercase text-slate-600">
                Phát hiện thật ({audit.findings.length})
              </div>
              {audit.findings.length === 0 ? (
                <div className="rounded border border-emerald-300 bg-emerald-50 px-1.5 py-1 text-emerald-900">
                  Không có cấn / khe hẹp &lt; 1.0 mm.
                </div>
              ) : (
                <div className="space-y-0.5">
                  {audit.findings.map((f) => (
                    <div
                      key={f.id}
                      className={`rounded border px-1.5 py-0.5 ${
                        f.severity === 'CLASH'
                          ? 'border-red-300 bg-red-50 text-red-900'
                          : f.severity === 'TIGHT'
                            ? 'border-amber-300 bg-amber-50 text-amber-900'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold">
                        <span>{f.severity} {f.scope}</span>
                        <span>{f.measuredMm.toFixed(2)} mm</span>
                      </div>
                      <div className="text-[9.5px]">{f.pair}</div>
                      <div className="text-[9px] opacity-80">{f.note}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Khối lượng & CG */}
            <div>
              <div className="mb-0.5 text-[10px] font-bold uppercase text-slate-600">Khối lượng &amp; CG (tính từ hình học thật)</div>
              <div className="rounded border border-slate-200 bg-slate-50 px-1.5 py-1 text-[9.5px]">
                <div>
                  Máng+bóng {audit.massSummary.troughAndBallsG.toFixed(2)} g · P1–P4+ống {audit.massSummary.bracketsAndP2TubeG.toFixed(2)} g · vít P {audit.massSummary.bracketsFastenersG.toFixed(2)} g
                </div>
                <div>
                  M3+giằng {audit.massSummary.m3BracketsAndBracesG.toFixed(2)} g · vít M3 {audit.massSummary.m3FastenersG.toFixed(1)} g · sàn thoi tiết kiệm −{audit.massSummary.deckDiamondSavedG.toFixed(2)} g
                </div>
                <div className="font-semibold text-slate-800">
                  Tăng ròng so QA7.7: +{audit.massSummary.netDeltaVsQa77G.toFixed(2)} g · Máng+nặng QA9: {audit.massSummary.loadedTroughAndQa9G.toFixed(2)} g
                </div>
                <div>
                  CG: [{audit.massSummary.combinedCgMm.map((v) => v.toFixed(2)).join(', ')}] mm
                </div>
              </div>
            </div>

            {/* Cân bằng tải */}
            <div>
              <div className="mb-0.5 text-[10px] font-bold uppercase text-slate-600">Phản lực gối R1–R4 (N)</div>
              <div className="space-y-0.5">
                {audit.loadCases.map((l) => (
                  <div key={l.label} className="rounded border border-slate-200 bg-white px-1.5 py-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{l.label}</span>
                      <span className={`rounded border px-1 text-[9px] font-bold ${l.hasLiftOff ? 'border-amber-400 bg-amber-50 text-amber-900' : 'border-emerald-300 bg-emerald-50 text-emerald-900'}`}>
                        {l.hasLiftOff ? 'BONG GỐI' : 'KHÔNG BONG'} · max {l.maxAbsReactionN.toFixed(3)}
                      </span>
                    </div>
                    <div className="font-mono text-[9.5px] text-slate-700">
                      R1={l.r1N.toFixed(3)} · R2={l.r2N.toFixed(3)} · R3={l.r3N.toFixed(3)} · R4={l.r4N.toFixed(3)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sàn thoi */}
            <div>
              <div className="mb-0.5 text-[10px] font-bold uppercase text-slate-600">Sàn đáy khoét hình thoi thật</div>
              <div className="rounded border border-slate-200 bg-slate-50 px-1.5 py-1 text-[9.5px]">
                <div>
                  Áp dụng {audit.deckReport.holesApplied} lỗ · bỏ {audit.deckReport.holesSkippedFrontLeft} (front-left giữ đặc cho S1/S3)
                </div>
                <div>
                  Thể tích bỏ: {audit.deckReport.totalRemovedVolMm3.toFixed(0)} mm³ → tiết kiệm {audit.deckReport.totalSavedMassG.toFixed(2)} g
                </div>
                <div>
                  Gân giữa còn {audit.deckReport.minEdgeToEdgeRibMm.toFixed(2)} mm · mép {audit.deckReport.minBorderMarginMm.toFixed(2)} mm · vùng né {audit.deckReport.minKeepoutMarginMm.toFixed(2)} mm · gân X giữ: {audit.deckReport.xRibPreserved ? 'CÓ' : 'KHÔNG'}
                </div>
                <div className="mt-0.5 flex flex-wrap gap-0.5">
                  {audit.deckReport.holes.map((h) => (
                    <span key={h.id} className="rounded border border-slate-300 bg-white px-1 text-[9px]" title={h.reason}>
                      {h.id} {h.sideMm} mm
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Dây & P2 */}
            <div className="rounded border border-slate-200 bg-slate-50 px-1.5 py-1 text-[9.5px] text-slate-700">
              <div><b>Dây:</b> {audit.wireRerouteNote}</div>
              <div className="mt-0.5"><b>P2:</b> {audit.p2CorridorNote}</div>
            </div>

            {/* Dữ liệu còn thiếu */}
            <div>
              <div className="mb-0.5 text-[10px] font-bold uppercase text-slate-600">Chưa đủ dữ liệu / chưa duyệt</div>
              <ul className="list-disc space-y-0.5 pl-4 text-[9.5px] text-amber-900">
                {audit.missingData.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
