import { useEffect, useState } from 'react';
import { LEVEL_ORDER, QUESTION_BANK, type LevelKey } from '../data/questions';
import { formatLeaderboardDate, type LeaderboardEntry } from '../utils/leaderboard';

type FilterKey = 'all' | LevelKey;

interface LeaderboardModalProps {
  open: boolean;
  entries: LeaderboardEntry[];
  highlightIds?: string[];
  onClose: () => void;
  onClear: () => void;
}

export function LeaderboardModal({
  open,
  entries,
  highlightIds = [],
  onClose,
  onClear,
}: LeaderboardModalProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmClear(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = filter === 'all' ? entries : entries.filter((e) => e.level === filter);
  const winsA = filtered.filter((e) => e.team === 'A' && e.outcome === 'win').length;
  const winsB = filtered.filter((e) => e.team === 'B' && e.outcome === 'win').length;
  const topScore = filtered.length > 0 ? filtered[0].score : 0;
  const highlightSet = new Set(highlightIds);

  const filterOptions: { key: FilterKey; label: string }[] = [
    { key: 'all', label: 'ทั้งหมด' },
    ...LEVEL_ORDER.map((key) => ({ key, label: QUESTION_BANK[key].label })),
  ];

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onClear();
    setConfirmClear(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaderboard-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-[2rem] p-4 sm:p-6 max-w-xl w-full max-h-[88dvh] flex flex-col gap-3 shadow-2xl border-4 border-amber-200 animate-pop-center">
        {/* Title */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl" aria-hidden="true">
              🏆
            </span>
            <div>
              <h3
                id="leaderboard-title"
                className="font-display font-bold text-xl sm:text-2xl text-slate-800 leading-tight"
              >
                กระดานคะแนนสูงสุด
              </h3>
              <p className="text-xs text-slate-500">
                บันทึกสถิติทีมที่ดีที่สุดไว้ในเครื่องอัตโนมัติ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างกระดานคะแนน"
            className="btn-tactile w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-2xl shrink-0">
          {filterOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => {
                setFilter(opt.key);
                setConfirmClear(false);
              }}
              className={`btn-tactile flex-1 px-2.5 py-1.5 rounded-xl font-display font-bold text-xs whitespace-nowrap transition-colors ${
                filter === opt.key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Summary Metrics Row */}
        <div className="grid grid-cols-3 gap-2 text-center shrink-0">
          <div className="bg-sky-50 border border-sky-200 rounded-2xl px-2 py-1.5">
            <div className="text-[11px] font-bold text-sky-700">🐘 ช้างน้อยชนะ</div>
            <div className="font-display font-bold text-lg text-sky-900 tabular-nums">{winsA} ครั้ง</div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-2 py-1.5">
            <div className="text-[11px] font-bold text-amber-800">สถิติสูงสุด</div>
            <div className="font-display font-bold text-lg text-amber-900 tabular-nums">
              {topScore} คะแนน
            </div>
          </div>
          <div className="bg-rose-50 border border-rose-200 rounded-2xl px-2 py-1.5">
            <div className="text-[11px] font-bold text-rose-700">🌸 ดอกจำปาชนะ</div>
            <div className="font-display font-bold text-lg text-rose-900 tabular-nums">{winsB} ครั้ง</div>
          </div>
        </div>

        {/* Ranked Entries List */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pr-1">
          {filtered.length === 0 ? (
            <div className="text-center py-8 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <div className="text-4xl mb-2">📊</div>
              <div className="font-display font-bold text-base text-slate-700">
                ยังไม่มีสถิติคะแนนในหมวดนี้
              </div>
              <p className="text-xs text-slate-500 mt-1">
                ลองเล่นจบหนึ่งรอบแล้วคะแนนทีมจะถูกบันทึกที่นี่ทันทีครับ
              </p>
            </div>
          ) : (
            filtered.slice(0, 10).map((entry, idx) => {
              const rank = idx + 1;
              const isNew = highlightSet.has(entry.id);
              const rankDisplay =
                rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}`;
              const teamBg =
                entry.team === 'A'
                  ? 'bg-sky-50/90 border-sky-200'
                  : 'bg-rose-50/90 border-rose-200';
              const teamText = entry.team === 'A' ? 'text-sky-900' : 'text-rose-900';

              return (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between gap-2.5 rounded-2xl border px-3 py-2 ${teamBg} ${
                    isNew ? 'ring-2 ring-amber-400' : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 text-center font-display font-bold text-base text-slate-700 shrink-0 tabular-nums">
                      {rankDisplay}
                    </span>
                    <span className="text-2xl shrink-0" aria-hidden="true">
                      {entry.team === 'A' ? '🐘' : '🌸'}
                    </span>
                    <div className="min-w-0">
                      <div className={`font-display font-bold text-sm leading-tight truncate ${teamText}`}>
                        {entry.teamName}
                        {entry.outcome === 'draw' ? ' (เสมอ)' : ''}
                        {isNew ? (
                          <span className="ml-1.5 text-[11px] text-amber-700 font-semibold">
                            · ใหม่
                          </span>
                        ) : null}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {entry.levelLabel} · {entry.mode === 'simultaneous' ? 'แข่งพร้อมกัน' : 'แข่งยกมือ'} ·{' '}
                        {formatLeaderboardDate(entry.playedAt)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-display font-bold text-base sm:text-lg text-slate-800 tabular-nums leading-none">
                      {entry.score}/{entry.totalQuestions}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 tabular-nums mt-0.5">
                      {entry.outcome === 'draw' ? 'ผลเสมอ' : 'ชนะคู่แข่ง'} {entry.score}–{entry.opponentScore}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-2 pt-1 shrink-0">
          {entries.length > 0 ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleClearClick}
                className={`btn-tactile px-3 py-2 rounded-2xl font-display font-bold text-xs whitespace-nowrap border ${
                  confirmClear
                    ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-600'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                }`}
              >
                {confirmClear ? 'ยืนยันล้างทั้งหมด?' : '🗑️ ล้างสถิติ'}
              </button>
              {confirmClear && (
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="btn-tactile px-2.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-display font-bold text-xs"
                >
                  ยกเลิก
                </button>
              )}
            </div>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile px-6 py-2 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-900 font-display font-bold text-sm shadow-[0_3px_0_#d97706] whitespace-nowrap"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
