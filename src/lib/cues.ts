let ctx: AudioContext | null = null;

function ac() {
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Call from a user gesture so iOS allows audio later. */
export function unlockAudio() {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  g.gain.value = 0;
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + 0.01);
}

function tone(freq: number, start: number, dur: number, vol: number) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  const t = c.currentTime + start;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** Soft two-note chime: a new step starts now. */
export function chime() {
  tone(784, 0, 0.9, 0.18); // G5
  tone(1175, 0.12, 1.1, 0.12); // D6
}

/** Quiet tick: a step is 3 s away. */
export function tick() {
  tone(988, 0, 0.18, 0.06);
}

export function buzz(pattern: number | number[]) {
  if ('vibrate' in navigator) navigator.vibrate(pattern);
}

// --- Wake Lock ------------------------------------------------------------
type Sentinel = { release: () => Promise<void>; released: boolean };
let lock: Sentinel | null = null;

export async function keepAwake(on: boolean) {
  try {
    const wl = (navigator as unknown as { wakeLock?: { request: (t: 'screen') => Promise<Sentinel> } }).wakeLock;
    if (on && wl && (!lock || lock.released)) lock = await wl.request('screen');
    if (!on && lock) {
      await lock.release();
      lock = null;
    }
    return !!lock;
  } catch {
    return false;
  }
}
