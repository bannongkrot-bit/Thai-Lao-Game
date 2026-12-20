import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChoiceKey, TeamKey } from '../data/questions';

type Sensitivity = 'low' | 'medium' | 'high';

interface WaveState {
  pctA: number;
  pctB: number;
  sideA: 'L' | 'R' | null;
  sideB: 'L' | 'R' | null;
  countAL: number;
  countAR: number;
  countBL: number;
  countBR: number;
}

interface CameraWavePanelProps {
  isOpen: boolean;
  roundActive: boolean;
  resetSignal: number;
  noPenalty: boolean;
  onNoPenaltyChange: (checked: boolean) => void;
  onWaveChoice: (choice: ChoiceKey, team: TeamKey) => void;
}

const EMPTY_WAVE: WaveState = {
  pctA: 0,
  pctB: 0,
  sideA: null,
  sideB: null,
  countAL: 0,
  countAR: 0,
  countBL: 0,
  countBR: 0,
};

export function CameraWavePanel({
  isOpen,
  roundActive,
  resetSignal,
  noPenalty,
  onNoPenaltyChange,
  onWaveChoice,
}: CameraWavePanelProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const motionCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const warmUpUntilRef = useRef<number>(0);
  const waveHistoryRef = useRef<{
    A: { L: number[]; R: number[] };
    B: { L: number[]; R: number[] };
  }>({ A: { L: [], R: [] }, B: { L: [], R: [] } });
  const lastTriggerRef = useRef<{ A: number; B: number }>({ A: 0, B: 0 });
  const runningRef = useRef(false);

  const [sensitivity, setSensitivity] = useState<Sensitivity>('medium');
  const [swapped, setSwapped] = useState(false);
  const [statusText, setStatusText] = useState('📷 กล้องพร้อมใช้งาน');
  const [wave, setWave] = useState<WaveState>(EMPTY_WAVE);

  // Refs for latest props/state inside animation loop
  const roundActiveRef = useRef(roundActive);
  const sensitivityRef = useRef(sensitivity);
  const swappedRef = useRef(swapped);
  const onWaveChoiceRef = useRef(onWaveChoice);

  useEffect(() => {
    roundActiveRef.current = roundActive;
  }, [roundActive]);
  useEffect(() => {
    sensitivityRef.current = sensitivity;
  }, [sensitivity]);
  useEffect(() => {
    swappedRef.current = swapped;
  }, [swapped]);
  useEffect(() => {
    onWaveChoiceRef.current = onWaveChoice;
  }, [onWaveChoice]);

  const resetWaveState = useCallback((withWarmup = false) => {
    prevFrameRef.current = null;
    waveHistoryRef.current = { A: { L: [], R: [] }, B: { L: [], R: [] } };
    lastTriggerRef.current = { A: 0, B: 0 };
    if (withWarmup && runningRef.current) {
      warmUpUntilRef.current = performance.now() + 1400;
    }
    setWave(EMPTY_WAVE);
  }, []);

  useEffect(() => {
    if (resetSignal > 0) {
      resetWaveState(true);
    }
  }, [resetSignal, resetWaveState]);

  useEffect(() => {
    if (!isOpen) {
      runningRef.current = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      resetWaveState(false);
      return;
    }

    let cancelled = false;
    let timeoutId: number | null = null;
    let rafId: number | null = null;

    if (!motionCanvasRef.current) {
      motionCanvasRef.current = document.createElement('canvas');
    }

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatusText('เบราว์เซอร์นี้ไม่รองรับกล้อง');
        return;
      }

      try {
        setStatusText('⏳ กำลังเปิดกล้อง...');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => {});
        }
        runningRef.current = true;
        warmUpUntilRef.current = performance.now() + 1400;
        resetWaveState(false);
        setStatusText('📷 กล้องพร้อมใช้งาน');
        loopMotion();
      } catch {
        runningRef.current = false;
        setStatusText('❌ ไม่สามารถเปิดกล้องได้ (ตรวจสอบสิทธิ์กล้อง)');
      }
    };

    const loopMotion = () => {
      if (cancelled || !runningRef.current) return;
      const video = videoRef.current;
      const canvas = motionCanvasRef.current;
      const ctx = canvas?.getContext('2d', { willReadFrequently: true });
      const now = performance.now();

      if (video && canvas && ctx && video.readyState >= 2) {
        const w = 64;
        const h = 48;
        canvas.width = w;
        canvas.height = h;
        ctx.drawImage(video, 0, 0, w, h);
        const curr = ctx.getImageData(0, 0, w, h).data;

        if (!prevFrameRef.current) {
          prevFrameRef.current = new Uint8ClampedArray(curr);
        } else if (now < warmUpUntilRef.current) {
          prevFrameRef.current.set(curr);
          const leftSec = Math.max(0, (warmUpUntilRef.current - now) / 1000).toFixed(1);
          setStatusText(`⏳ กำลังปรับแสงกล้อง (${leftSec} วิ)...`);
          setWave(EMPTY_WAVE);
        } else {
          setStatusText('📷 พร้อมตรวจจับการโบกมือ (โบกต่อเนื่องเพื่อยืนยัน)');
          const sens = sensitivityRef.current;
          const diffThreshold = sens === 'high' ? 55 : sens === 'low' ? 95 : 75;
          const minHits = sens === 'high' ? 3 : sens === 'low' ? 6 : 4;
          const waveGate = sens === 'high' ? 14 : sens === 'low' ? 28 : 20;
          const dominanceRatio = 1.25;

          let diffAL = 0;
          let diffAR = 0;
          let diffBL = 0;
          let diffBR = 0;
          const edgeMarginY = Math.max(2, Math.floor(h * 0.05));
          const prev = prevFrameRef.current;

          for (let y = edgeMarginY; y < h - edgeMarginY; y++) {
            for (let x = 0; x < w; x++) {
              const i = (y * w + x) * 4;
              const d =
                Math.abs(curr[i] - prev[i]) +
                Math.abs(curr[i + 1] - prev[i + 1]) +
                Math.abs(curr[i + 2] - prev[i + 2]);
              if (d > diffThreshold) {
                const mirroredX = w - 1 - x;
                const col = Math.min(3, Math.floor((mirroredX / w) * 4));
                const mappedCol = swappedRef.current ? (col + 2) % 4 : col;
                if (mappedCol === 0) diffAL++;
                else if (mappedCol === 1) diffAR++;
                else if (mappedCol === 2) diffBL++;
                else diffBR++;
              }
            }
          }
          prev.set(curr);

          const hist = waveHistoryRef.current;
          if (diffAL > waveGate && diffAL > diffAR * dominanceRatio) hist.A.L.push(now);
          if (diffAR > waveGate && diffAR > diffAL * dominanceRatio) hist.A.R.push(now);
          if (diffBL > waveGate && diffBL > diffBR * dominanceRatio) hist.B.L.push(now);
          if (diffBR > waveGate && diffBR > diffBL * dominanceRatio) hist.B.R.push(now);

          (['A', 'B'] as const).forEach((team) => {
            hist[team].L = hist[team].L.filter((t) => now - t <= 950);
            hist[team].R = hist[team].R.filter((t) => now - t <= 950);
          });

          const countAL = hist.A.L.length;
          const countAR = hist.A.R.length;
          const countBL = hist.B.L.length;
          const countBR = hist.B.R.length;
          const sideA: 'L' | 'R' | null =
            countAL === 0 && countAR === 0 ? null : countAL >= countAR ? 'L' : 'R';
          const sideB: 'L' | 'R' | null =
            countBL === 0 && countBR === 0 ? null : countBL >= countBR ? 'L' : 'R';
          const maxA = Math.max(countAL, countAR);
          const maxB = Math.max(countBL, countBR);

          setWave({
            pctA: Math.min(100, Math.round((maxA / minHits) * 100)),
            pctB: Math.min(100, Math.round((maxB / minHits) * 100)),
            sideA,
            sideB,
            countAL,
            countAR,
            countBL,
            countBR,
          });

          if (
            roundActiveRef.current &&
            now - lastTriggerRef.current.A > 1400 &&
            maxA >= minHits &&
            maxA >= maxB
          ) {
            const choiceA: ChoiceKey = countAL >= countAR ? 'A' : 'B';
            lastTriggerRef.current = { A: now, B: now };
            hist.A = { L: [], R: [] };
            hist.B = { L: [], R: [] };
            onWaveChoiceRef.current(choiceA, 'A');
          } else if (
            roundActiveRef.current &&
            now - lastTriggerRef.current.B > 1400 &&
            maxB >= minHits &&
            maxB > maxA
          ) {
            const choiceB: ChoiceKey = countBL >= countBR ? 'A' : 'B';
            lastTriggerRef.current = { A: now, B: now };
            hist.A = { L: [], R: [] };
            hist.B = { L: [], R: [] };
            onWaveChoiceRef.current(choiceB, 'B');
          }
        }
      }

      timeoutId = window.setTimeout(() => {
        rafId = requestAnimationFrame(loopMotion);
      }, 66);
    };

    startCamera();

    return () => {
      cancelled = true;
      runningRef.current = false;
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, resetWaveState]);

  if (!isOpen) return null;

  const handleSwapTeams = () => {
    setSwapped((prev) => {
      const next = !prev;
      setStatusText(
        next
          ? '🔀 สลับฝั่งกล้องแล้ว: ซ้าย = ดอกจำปา, ขวา = ช้างน้อย'
          : '🔀 สลับฝั่งกล้องแล้ว: ซ้าย = ช้างน้อย, ขวา = ดอกจำปา'
      );
      return next;
    });
    resetWaveState(false);
  };

  const columns = swapped
    ? [
        { key: 'B_L', label: '🌸 ดอกจำปา • A', slot: 'ช่อง 1', badge: 'bg-rose-500/90', active: wave.pctB >= 45 && wave.sideB === 'L', activeClass: 'zone-wave-b', border: 'border-r-2 border-dashed border-rose-300/85' },
        { key: 'B_R', label: '🌸 ดอกจำปา • B', slot: 'ช่อง 2', badge: 'bg-rose-700/90', active: wave.pctB >= 45 && wave.sideB === 'R', activeClass: 'zone-wave-b', border: 'border-r-2 border-white/80' },
        { key: 'A_L', label: '🐘 ช้างน้อย • A', slot: 'ช่อง 3', badge: 'bg-sky-500/90', active: wave.pctA >= 45 && wave.sideA === 'L', activeClass: 'zone-wave-a', border: 'border-r-2 border-dashed border-sky-300/85' },
        { key: 'A_R', label: '🐘 ช้างน้อย • B', slot: 'ช่อง 4', badge: 'bg-sky-700/90', active: wave.pctA >= 45 && wave.sideA === 'R', activeClass: 'zone-wave-a', border: '' },
      ]
    : [
        { key: 'A_L', label: '🐘 ช้างน้อย • A', slot: 'ช่อง 1', badge: 'bg-sky-500/90', active: wave.pctA >= 45 && wave.sideA === 'L', activeClass: 'zone-wave-a', border: 'border-r-2 border-dashed border-sky-300/85' },
        { key: 'A_R', label: '🐘 ช้างน้อย • B', slot: 'ช่อง 2', badge: 'bg-sky-700/90', active: wave.pctA >= 45 && wave.sideA === 'R', activeClass: 'zone-wave-a', border: 'border-r-2 border-white/80' },
        { key: 'B_L', label: '🌸 ดอกจำปา • A', slot: 'ช่อง 3', badge: 'bg-rose-500/90', active: wave.pctB >= 45 && wave.sideB === 'L', activeClass: 'zone-wave-b', border: 'border-r-2 border-dashed border-rose-300/85' },
        { key: 'B_R', label: '🌸 ดอกจำปา • B', slot: 'ช่อง 4', badge: 'bg-rose-700/90', active: wave.pctB >= 45 && wave.sideB === 'R', activeClass: 'zone-wave-b', border: '' },
      ];

  return (
    <div className="glass-panel rounded-2xl p-2 sm:p-2.5 flex flex-col gap-1.5 h-full min-h-[280px]">
      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-bold shrink-0">
        <span className="text-emerald-700 truncate">{statusText}</span>
        <div className="flex flex-wrap items-center gap-1">
          <label className="text-slate-600 sr-only" htmlFor="sensitivitySelect">
            ความไว
          </label>
          <select
            id="sensitivitySelect"
            value={sensitivity}
            onChange={(e) => setSensitivity(e.target.value as Sensitivity)}
            className="bg-slate-100 border border-slate-300 rounded-lg px-1.5 py-0.5 text-[11px] text-slate-700"
          >
            <option value="low">ความไว: ต่ำ</option>
            <option value="medium">ความไว: กลาง</option>
            <option value="high">ความไว: สูง</option>
          </select>
          <button
            type="button"
            onClick={handleSwapTeams}
            className="btn-tactile px-2 py-0.5 rounded-lg bg-indigo-100 hover:bg-indigo-200 text-indigo-800 border border-indigo-200 whitespace-nowrap"
          >
            🔀 สลับฝั่ง
          </button>
          <button
            type="button"
            onClick={() => resetWaveState(false)}
            className="btn-tactile px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 whitespace-nowrap"
          >
            🧹 ล้างค่า
          </button>
          <label className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg text-emerald-800 cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={noPenalty}
              onChange={(e) => onNoPenaltyChange(e.target.checked)}
              className="rounded"
            />
            <span>ไม่หักแต้ม</span>
          </label>
        </div>
      </div>

      {/* Live Wave Meters */}
      <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold shrink-0">
        <div className="bg-sky-50 border border-sky-200 rounded-xl px-2 py-1 space-y-0.5">
          <div className="flex justify-between text-sky-900">
            <span className="truncate">🐘 ช้างน้อย</span>
            <span className="tabular-nums">{wave.pctA}%</span>
          </div>
          <div className="h-1.5 bg-sky-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-500 transition-all duration-100"
              style={{ width: `${wave.pctA}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-sky-700">
            <span className="truncate">
              {wave.sideA ? `ฝั่ง${wave.sideA === 'L' ? 'ซ้าย (A)' : 'ขวา (B)'}` : 'รอโบก'}
            </span>
            <span className="tabular-nums">
              L:{wave.countAL} R:{wave.countAR}
            </span>
          </div>
        </div>

        <div className="bg-rose-50 border border-rose-200 rounded-xl px-2 py-1 space-y-0.5">
          <div className="flex justify-between text-rose-900">
            <span className="truncate">🌸 ดอกจำปา</span>
            <span className="tabular-nums">{wave.pctB}%</span>
          </div>
          <div className="h-1.5 bg-rose-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-rose-500 transition-all duration-100"
              style={{ width: `${wave.pctB}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-rose-700">
            <span className="truncate">
              {wave.sideB ? `ฝั่ง${wave.sideB === 'L' ? 'ซ้าย (A)' : 'ขวา (B)'}` : 'รอโบก'}
            </span>
            <span className="tabular-nums">
              L:{wave.countBL} R:{wave.countBR}
            </span>
          </div>
        </div>
      </div>

      {/* Large Mirrored Camera Video Feed */}
      <div className="relative flex-1 min-h-[190px] w-full bg-slate-900 rounded-2xl overflow-hidden border-2 border-white shadow-inner">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="mirror-view w-full h-full object-cover"
        />
        <div className="absolute inset-0 grid grid-cols-4 pointer-events-none">
          {columns.map((col) => (
            <div
              key={col.key}
              className={`${col.border} p-1.5 flex flex-col justify-between transition-colors ${
                col.active ? col.activeClass : ''
              }`}
            >
              <span className={`self-start ${col.badge} text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap`}>
                {col.label}
              </span>
              <span className="self-start bg-slate-900/65 text-white/95 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                {col.slot}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Compact 2x2 Quick Wave Buttons */}
      <div className="grid grid-cols-2 gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onWaveChoice('A', 'A')}
          className="btn-tactile py-1.5 px-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-display font-bold text-xs border border-sky-300 whitespace-nowrap"
        >
          🐘 ช้างน้อยซ้าย (A)
        </button>
        <button
          type="button"
          onClick={() => onWaveChoice('B', 'A')}
          className="btn-tactile py-1.5 px-2 rounded-xl bg-sky-200 hover:bg-sky-300 text-sky-950 font-display font-bold text-xs border border-sky-400 whitespace-nowrap"
        >
          🐘 ช้างน้อยขวา (B)
        </button>
        <button
          type="button"
          onClick={() => onWaveChoice('A', 'B')}
          className="btn-tactile py-1.5 px-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 font-display font-bold text-xs border border-rose-300 whitespace-nowrap"
        >
          🌸 ดอกจำปาซ้าย (A)
        </button>
        <button
          type="button"
          onClick={() => onWaveChoice('B', 'B')}
          className="btn-tactile py-1.5 px-2 rounded-xl bg-rose-200 hover:bg-rose-300 text-rose-950 font-display font-bold text-xs border border-rose-400 whitespace-nowrap"
        >
          🌸 ดอกจำปาขวา (B)
        </button>
      </div>
    </div>
  );
}
