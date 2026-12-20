import type { VisualSpec } from '../data/questions';

interface OptionVisualProps {
  visual: VisualSpec;
}

export function OptionVisual({ visual }: OptionVisualProps) {
  switch (visual.kind) {
    case 'thaiFlag':
      return (
        <svg viewBox="0 0 90 60" className="w-20 h-14 sm:w-24 sm:h-16 lg:w-28 lg:h-[4.5rem] rounded-xl shadow border border-slate-200">
          <rect width="90" height="60" fill="#A51931" />
          <rect y="10" width="90" height="40" fill="#F4F5F8" />
          <rect y="20" width="90" height="20" fill="#2D2A4A" />
        </svg>
      );
    case 'laoFlag':
      return (
        <svg viewBox="0 0 90 60" className="w-20 h-14 sm:w-24 sm:h-16 lg:w-28 lg:h-[4.5rem] rounded-xl shadow border border-slate-200">
          <rect width="90" height="60" fill="#CE1126" />
          <rect y="15" width="90" height="30" fill="#002868" />
          <circle cx="45" cy="30" r="12" fill="#FFFFFF" />
        </svg>
      );
    case 'goldenShower':
      return (
        <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-[4.5rem] sm:h-[4.5rem] lg:w-20 lg:h-20">
          <circle cx="50" cy="50" r="14" fill="#f59e0b" />
          <ellipse cx="50" cy="24" rx="13" ry="20" fill="#facc15" />
          <ellipse cx="50" cy="76" rx="13" ry="20" fill="#facc15" />
          <ellipse cx="24" cy="50" rx="20" ry="13" fill="#facc15" />
          <ellipse cx="76" cy="50" rx="20" ry="13" fill="#facc15" />
        </svg>
      );
    case 'champaFlower':
      return (
        <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-[4.5rem] sm:h-[4.5rem] lg:w-20 lg:h-20">
          <ellipse cx="50" cy="23" rx="14" ry="21" fill="#fff" stroke="#fde68a" strokeWidth="2" />
          <ellipse cx="76" cy="42" rx="14" ry="21" transform="rotate(72 76 42)" fill="#fff" stroke="#fde68a" strokeWidth="2" />
          <ellipse cx="66" cy="74" rx="14" ry="21" transform="rotate(144 66 74)" fill="#fff" stroke="#fde68a" strokeWidth="2" />
          <ellipse cx="34" cy="74" rx="14" ry="21" transform="rotate(-144 34 74)" fill="#fff" stroke="#fde68a" strokeWidth="2" />
          <ellipse cx="24" cy="42" rx="14" ry="21" transform="rotate(-72 24 42)" fill="#fff" stroke="#fde68a" strokeWidth="2" />
          <circle cx="50" cy="50" r="12" fill="#facc15" />
        </svg>
      );
    case 'currency':
      return (
        <div
          className={`w-16 h-16 sm:w-[4.5rem] sm:h-[4.5rem] lg:w-20 lg:h-20 rounded-full ${visual.bgClass} text-white flex flex-col items-center justify-center shadow border-4 border-white`}
        >
          <span className="font-display font-bold text-2xl sm:text-3xl leading-none">{visual.sym}</span>
          <span className="text-[10px] sm:text-xs font-bold mt-0.5">{visual.code}</span>
        </div>
      );
    case 'emoji':
      return (
        <div className="flex flex-col items-center">
          <span className="text-4xl sm:text-5xl lg:text-[3.25rem] leading-none">{visual.value}</span>
          {visual.sub ? (
            <span className="mt-1 text-[11px] font-bold text-slate-600 bg-white/85 px-2 py-0.5 rounded-full border border-slate-200/80">
              {visual.sub}
            </span>
          ) : null}
        </div>
      );
  }
}
