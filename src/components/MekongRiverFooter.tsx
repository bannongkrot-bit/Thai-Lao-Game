export function MekongRiverFooter() {
  return (
    <section
      aria-hidden="true"
      className="glass-panel rounded-2xl sm:rounded-3xl p-1.5 sm:p-2 border-2 border-sky-200/90 bg-gradient-to-r from-sky-100/90 via-cyan-100/90 to-teal-100/90 relative overflow-hidden shrink-0"
    >
      <div className="relative rounded-xl sm:rounded-2xl border border-white/80 overflow-hidden flex flex-col justify-end">
        {/* Grassy Meadow Strip */}
        <div className="relative laptop-meadow-height w-full bg-gradient-to-b from-sky-100 via-lime-200 to-emerald-400 border-b-2 border-amber-300/90 overflow-hidden">
          <div className="absolute inset-x-0 bottom-0 flex justify-around text-sm sm:text-base opacity-90 pointer-events-none select-none">
            <span>🌿</span>
            <span>🌼</span>
            <span>🌱</span>
            <span>🌿</span>
            <span>🌸</span>
            <span>🌻</span>
            <span>🌿</span>
            <span>🌼</span>
          </div>

          {/* 3D Chibi Elephant #1 (Sky/Silver) */}
          <div className="absolute inset-y-0 left-0 z-10 flex items-end pb-0.5 animate-chibi-elephant-a select-none">
            <svg
              viewBox="0 0 220 150"
              className="laptop-elephant-size drop-shadow-[0_10px_10px_rgba(15,23,42,0.28)]"
            >
              <defs>
                <linearGradient id="chibiBodyA" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#e0f2fe" />
                  <stop offset="55%" stopColor="#94a3b8" />
                  <stop offset="100%" stopColor="#475569" />
                </linearGradient>
                <linearGradient id="chibiEarA" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#bae6fd" />
                  <stop offset="100%" stopColor="#64748b" />
                </linearGradient>
                <radialGradient id="chibiShadowA" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(15,23,42,0.34)" />
                  <stop offset="100%" stopColor="rgba(15,23,42,0)" />
                </radialGradient>
              </defs>
              <ellipse cx="112" cy="140" rx="58" ry="7" fill="url(#chibiShadowA)" />
              <g className="elephant-3d-leg-back">
                <rect x="68" y="96" width="22" height="36" rx="11" fill="#64748b" />
                <rect x="68" y="123" width="22" height="9" rx="4" fill="#f8fafc" />
              </g>
              <g className="elephant-3d-leg-front">
                <rect x="132" y="96" width="22" height="36" rx="11" fill="#64748b" />
                <rect x="132" y="123" width="22" height="9" rx="4" fill="#f8fafc" />
              </g>
              <path d="M54 84 Q34 90 38 110" fill="none" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
              <ellipse cx="106" cy="84" rx="54" ry="38" fill="url(#chibiBodyA)" />
              <g className="elephant-3d-leg-front">
                <rect x="80" y="100" width="24" height="36" rx="12" fill="url(#chibiBodyA)" />
                <rect x="80" y="127" width="24" height="9" rx="4" fill="#f8fafc" />
              </g>
              <g className="elephant-3d-leg-back">
                <rect x="120" y="100" width="24" height="36" rx="12" fill="url(#chibiBodyA)" />
                <rect x="120" y="127" width="24" height="9" rx="4" fill="#f8fafc" />
              </g>
              <circle cx="152" cy="66" r="36" fill="url(#chibiBodyA)" />
              <g className="elephant-3d-trunk">
                <path
                  d="M174 72 Q206 78 200 112 Q196 124 184 120 Q177 118 180 108 Q184 92 166 86 Z"
                  fill="url(#chibiBodyA)"
                />
              </g>
              <path d="M166 88 Q184 92 188 79" fill="none" stroke="#fffbeb" strokeWidth="5.5" strokeLinecap="round" />
              <g className="elephant-3d-ear">
                <ellipse cx="128" cy="68" rx="20" ry="28" fill="url(#chibiEarA)" />
              </g>
              <circle cx="164" cy="58" r="6" fill="#0f172a" />
              <circle cx="166" cy="55.5" r="2.2" fill="#ffffff" />
              <ellipse cx="156" cy="72" rx="7" ry="4.5" fill="#fda4af" opacity="0.7" />
              <ellipse cx="110" cy="60" rx="26" ry="10" fill="#ffffff" opacity="0.28" />
            </svg>
          </div>

          {/* 3D Chibi Elephant #2 (Rose/Warm Cream) */}
          <div className="absolute inset-y-0 left-0 z-10 flex items-end pb-0.5 animate-chibi-elephant-b select-none">
            <svg
              viewBox="0 0 220 150"
              className="laptop-elephant-size drop-shadow-[0_10px_10px_rgba(15,23,42,0.28)]"
            >
              <defs>
                <linearGradient id="chibiBodyB" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffe4e6" />
                  <stop offset="55%" stopColor="#fda4af" />
                  <stop offset="100%" stopColor="#be123c" />
                </linearGradient>
                <linearGradient id="chibiEarB" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fecdd3" />
                  <stop offset="100%" stopColor="#e11d48" />
                </linearGradient>
                <radialGradient id="chibiShadowB" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(15,23,42,0.34)" />
                  <stop offset="100%" stopColor="rgba(15,23,42,0)" />
                </radialGradient>
              </defs>
              <ellipse cx="112" cy="140" rx="58" ry="7" fill="url(#chibiShadowB)" />
              <g className="elephant-3d-leg-back">
                <rect x="68" y="96" width="22" height="36" rx="11" fill="#be123c" />
                <rect x="68" y="123" width="22" height="9" rx="4" fill="#fff1f2" />
              </g>
              <g className="elephant-3d-leg-front">
                <rect x="132" y="96" width="22" height="36" rx="11" fill="#be123c" />
                <rect x="132" y="123" width="22" height="9" rx="4" fill="#fff1f2" />
              </g>
              <path d="M54 84 Q34 90 38 110" fill="none" stroke="#be123c" strokeWidth="6" strokeLinecap="round" />
              <ellipse cx="106" cy="84" rx="54" ry="38" fill="url(#chibiBodyB)" />
              <g className="elephant-3d-leg-front">
                <rect x="80" y="100" width="24" height="36" rx="12" fill="url(#chibiBodyB)" />
                <rect x="80" y="127" width="24" height="9" rx="4" fill="#fff1f2" />
              </g>
              <g className="elephant-3d-leg-back">
                <rect x="120" y="100" width="24" height="36" rx="12" fill="url(#chibiBodyB)" />
                <rect x="120" y="127" width="24" height="9" rx="4" fill="#fff1f2" />
              </g>
              <circle cx="152" cy="66" r="36" fill="url(#chibiBodyB)" />
              <g className="elephant-3d-trunk">
                <path
                  d="M174 72 Q206 78 200 112 Q196 124 184 120 Q177 118 180 108 Q184 92 166 86 Z"
                  fill="url(#chibiBodyB)"
                />
              </g>
              <path d="M166 88 Q184 92 188 79" fill="none" stroke="#fffbeb" strokeWidth="5.5" strokeLinecap="round" />
              <g className="elephant-3d-ear">
                <ellipse cx="128" cy="68" rx="20" ry="28" fill="url(#chibiEarB)" />
              </g>
              <circle cx="164" cy="58" r="6" fill="#0f172a" />
              <circle cx="166" cy="55.5" r="2.2" fill="#ffffff" />
              <ellipse cx="156" cy="72" rx="7" ry="4.5" fill="#fef08a" opacity="0.75" />
              <ellipse cx="110" cy="60" rx="26" ry="10" fill="#ffffff" opacity="0.28" />
            </svg>
          </div>
        </div>

        {/* Flowing Mekong River Strip */}
        <div className="relative laptop-river-height w-full bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-500 overflow-hidden flex flex-col justify-between">
          <svg
            viewBox="0 0 1200 36"
            preserveAspectRatio="none"
            className="animate-river-current h-3 text-white/55 shrink-0"
            aria-hidden="true"
          >
            <path
              d="M0,18 Q75,4 150,18 T300,18 T450,18 T600,18 T750,18 T900,18 T1050,18 T1200,18 L1200,36 L0,36 Z"
              fill="currentColor"
            />
            <path
              d="M1200,18 Q1275,4 1350,18 T1500,18 T1650,18 T1800,18 T1950,18 T2100,18 T2250,18 T2400,18 L2400,36 L1200,36 Z"
              fill="currentColor"
            />
          </svg>
          <div className="animate-river-ripple flex-1 flex items-center text-sm leading-none text-white/95 select-none whitespace-nowrap pb-1">
            <div className="w-1/2 flex justify-around shrink-0 items-center">
              <span>🌊</span>
              <span>〰️</span>
              <span>🐟</span>
              <span>〰️</span>
              <span>🛶</span>
              <span>〰️</span>
              <span>🌊</span>
              <span>〰️</span>
            </div>
            <div className="w-1/2 flex justify-around shrink-0 items-center">
              <span>🌊</span>
              <span>〰️</span>
              <span>🐟</span>
              <span>〰️</span>
              <span>🛶</span>
              <span>〰️</span>
              <span>🌊</span>
              <span>〰️</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
