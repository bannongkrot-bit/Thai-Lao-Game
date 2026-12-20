let audioCtx: AudioContext | null = null;

export function ensureAudio(): void {
  if (typeof window === 'undefined') return;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextCtor) {
      audioCtx = new AudioContextCtor();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function playTone(
  enabled: boolean,
  freq: number,
  dur = 0.14,
  type: OscillatorType = 'sine',
  vol = 0.2
): void {
  if (!enabled) return;
  try {
    ensureAudio();
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch {
    // Ignore audio errors when autoplay is blocked
  }
}

export function playClickSfx(enabled: boolean): void {
  if (!enabled) return;
  try {
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.045);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  } catch {
    // Ignore audio errors when autoplay is blocked
  }
}

export function playStartSfx(enabled: boolean): void {
  playTone(enabled, 880, 0.18, 'sine', 0.2);
}

export function playCorrectSfx(enabled: boolean): void {
  playTone(enabled, 523.25, 0.12, 'sine', 0.2);
  window.setTimeout(() => playTone(enabled, 659.25, 0.12, 'sine', 0.2), 100);
  window.setTimeout(() => playTone(enabled, 783.99, 0.26, 'triangle', 0.22), 200);
}

export function playWrongSfx(enabled: boolean): void {
  playTone(enabled, 260, 0.16, 'sawtooth', 0.11);
  window.setTimeout(() => playTone(enabled, 200, 0.24, 'sawtooth', 0.11), 150);
}
