let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let loopTimer: number | null = null;

function ensure() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function blip(freq = 660, dur = 0.09, type: OscillatorType = "square") {
  const c = ensure();
  if (!c || !master) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.5, c.currentTime + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(master);
  o.start();
  o.stop(c.currentTime + dur + 0.02);
}

const MELODY: Array<[number, number]> = [
  [523, 0.4], [659, 0.4], [784, 0.4], [659, 0.4],
  [880, 0.6], [784, 0.2], [659, 0.4], [587, 0.8],
  [523, 0.4], [587, 0.4], [659, 0.4], [784, 0.4],
  [880, 0.8], [659, 0.4], [523, 1.0],
];

export function startMelody() {
  const c = ensure();
  if (!c || loopTimer !== null) return;
  const playOnce = () => {
    let t = 0;
    for (const [f, d] of MELODY) {
      window.setTimeout(() => blip(f, Math.min(d * 0.9, 0.5), "triangle"), t * 1000);
      window.setTimeout(() => blip(f / 2, 0.14, "square"), t * 1000);
      t += d * 0.55;
    }
    return t * 1000;
  };
  const total = playOnce();
  loopTimer = window.setInterval(playOnce, total + 900);
}

export function stopMelody() {
  if (loopTimer !== null) {
    window.clearInterval(loopTimer);
    loopTimer = null;
  }
}

export function fanfare() {
  const notes = [523, 659, 784, 1046, 1318];
  notes.forEach((f, i) => window.setTimeout(() => blip(f, 0.22, "triangle"), i * 110));
}
