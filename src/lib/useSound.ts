let ctx: AudioContext | null = null;
let audioBroken = false;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined" || audioBroken) return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    // audio unavailable/blocked in this environment (autoplay policy, sandboxed
    // preview, etc.) — never let that break the actual game interaction.
    audioBroken = true;
    return null;
  }
}

type Tone = { freq: number; dur?: number; type?: OscillatorType; gain?: number; delay?: number };

function tone({ freq, dur = 0.09, type = "square", gain = 0.06, delay = 0 }: Tone) {
  try {
    const ac = getCtx();
    if (!ac) return;
    const osc = ac.createOscillator();
    const vol = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime + delay);
    vol.gain.setValueAtTime(0.0001, ac.currentTime + delay);
    vol.gain.exponentialRampToValueAtTime(gain, ac.currentTime + delay + 0.01);
    vol.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + delay + dur);
    osc.connect(vol).connect(ac.destination);
    osc.start(ac.currentTime + delay);
    osc.stop(ac.currentTime + delay + dur + 0.02);
  } catch {
    // never let a sound-effect failure block the caller's actual action
  }
}

type Noise = {
  dur?: number;
  gain?: number;
  filterType?: BiquadFilterType;
  filterFreq?: number;
  filterQ?: number;
  delay?: number;
};

// A short burst of filtered white noise — the building block for percussive,
// non-musical sounds like a gunshot crack, which a pure oscillator tone()
// can never really sound like.
function noiseBurst({ dur = 0.15, gain = 0.2, filterType = "lowpass", filterFreq = 1200, filterQ = 1, delay = 0 }: Noise) {
  try {
    const ac = getCtx();
    if (!ac) return;
    const bufferSize = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;
    filter.Q.value = filterQ;
    const vol = ac.createGain();
    const t0 = ac.currentTime + delay;
    vol.gain.setValueAtTime(gain, t0);
    vol.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(vol).connect(ac.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  } catch {
    // never let a sound-effect failure block the caller's actual action
  }
}

export const sfx = {
  blip: () => tone({ freq: 660 }),
  shoot: () => {
    // sharp high-passed transient — the "crack"
    noiseBurst({ dur: 0.05, gain: 0.55, filterType: "highpass", filterFreq: 2400, filterQ: 0.6 });
    // lowpass-filtered noise body — the "boom"
    noiseBurst({ dur: 0.17, gain: 0.42, filterType: "lowpass", filterFreq: 1000, filterQ: 0.8, delay: 0.004 });
    // sub-bass thump underneath, for weight/punch
    tone({ freq: 78, dur: 0.15, type: "sine", gain: 0.28, delay: 0.005 });
  },
  toggle: () => {
    tone({ freq: 520 });
    tone({ freq: 780, delay: 0.05 });
  },
  slide: () => tone({ freq: 340, dur: 0.07, type: "triangle", gain: 0.07 }),
  sparkle: () => {
    tone({ freq: 880, dur: 0.06, type: "triangle" });
    tone({ freq: 1320, dur: 0.06, type: "triangle", delay: 0.05 });
  },
  error: () => tone({ freq: 180, dur: 0.14, type: "sawtooth", gain: 0.04 }),
  win: () => {
    [523, 659, 784, 1047].forEach((f, i) =>
      tone({ freq: f, dur: 0.16, type: "square", gain: 0.05, delay: i * 0.11 }),
    );
  },
};
