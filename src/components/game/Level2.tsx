import React, { useCallback, useEffect, useRef, useState } from "react";
import { BlinkingStars, DriftingClouds, ErbilCitadel, FloatingHearts, PiraDelal } from "@/components/pixel/Scenery";
import { Boy, Girl, PixelButton, ProgressHearts, Screen, SpeechBubble } from "@/components/game/ui";
import { sfx } from "@/lib/useSound";

// ─────────────────────────────────────────────────────────────────────────────
// LEVEL 2 SOUND EFFECTS
// All synthesised via Web Audio API — no extra audio files needed (except the
// gorani.mp3 background music which is loaded via an <audio> element).
// ─────────────────────────────────────────────────────────────────────────────

// ── AudioContext factory — fresh context per Level2 mount ────────────────────
// We do NOT use a module-level singleton because React hot-reload and
// navigation can leave a singleton in a "closed" or "suspended" state.
// Instead the mount effect creates one AC and closes it on unmount.
function makeAC(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    return new Ctor();
  } catch { return null; }
}

// ── Engine rumble — looped filtered noise with LFO volume pulse ──────────────
function startEngineRumble(ac: AudioContext): () => void {
  if (!ac) return () => {};
  try {
    const rate   = ac.sampleRate;
    const bufLen = Math.floor(rate * 1.0); // 1s buffer, looped
    const buf    = ac.createBuffer(1, bufLen, rate);
    const data   = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

    const src = ac.createBufferSource();
    src.buffer = buf; src.loop = true;

    // Low-pass at 120 Hz — only deep rumble gets through
    const lpf   = ac.createBiquadFilter();
    lpf.type    = "lowpass";
    lpf.frequency.value = 120;
    lpf.Q.value = 3;

    // Master volume for engine
    const vol = ac.createGain();
    vol.gain.value = 0.04;

    // LFO modulates gain independently (no ramp collision)
    const lfo     = ac.createOscillator();
    const lfoGain = ac.createGain();
    lfo.type            = "sine";
    lfo.frequency.value = 18;     // 18 Hz chug
    lfoGain.gain.value  = 0.015;  // ±0.015 around base 0.04 → never goes negative
    lfo.connect(lfoGain).connect(vol.gain);

    src.connect(lpf).connect(vol).connect(ac.destination);
    src.start(); lfo.start();

    return () => {
      try { src.stop(); } catch {}
      try { lfo.stop(); } catch {}
      try { vol.disconnect(); } catch {}
    };
  } catch { return () => {}; }
}

// ── Road/tyre hiss — narrow bandpass noise around 1.2 kHz ───────────────────
function startRoadHiss(ac: AudioContext): () => void {
  if (!ac) return () => {};
  try {
    const rate   = ac.sampleRate;
    const bufLen = Math.floor(rate * 1.0);
    const buf    = ac.createBuffer(1, bufLen, rate);
    const data   = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

    const src = ac.createBufferSource();
    src.buffer = buf; src.loop = true;

    // Narrow bandpass → distinct tyre hiss at ~1200 Hz
    const bpf   = ac.createBiquadFilter();
    bpf.type    = "bandpass";
    bpf.frequency.value = 1200;
    bpf.Q.value = 4.0; // narrow enough to sound like tyre hiss, not wind

    // Second HPF to cut below 800 Hz so it doesn't overlap with engine rumble
    const hpf   = ac.createBiquadFilter();
    hpf.type    = "highpass";
    hpf.frequency.value = 800;
    hpf.Q.value = 1;

    const vol = ac.createGain();
    vol.gain.value = 0.018;

    src.connect(bpf).connect(hpf).connect(vol).connect(ac.destination);
    src.start();

    return () => {
      try { src.stop(); } catch {}
      try { vol.disconnect(); } catch {}
    };
  } catch { return () => {}; }
}

// ── Car honk — two-tone horn beep-beep (A4 + E5) ────────────────────────────
function playHonk(ac: AudioContext) {
  if (!ac) return;
  try {
    // Two bursts: first at t=0 (A4), second at t=0.22 (E5) — "beep-beep"
    const notes: [number, number][] = [[440, 0], [659, 0.22]];
    const now = ac.currentTime;

    notes.forEach(([freq, delay]) => {
      const osc  = ac.createOscillator();
      const dist = ac.createWaveShaper();
      const vol  = ac.createGain();

      // Soft-clip distortion curve — compressed horn character
      const N = 512;
      const curve = new Float32Array(N);
      const k = 40;
      for (let i = 0; i < N; i++) {
        const x = (i * 2) / N - 1;
        curve[i] = ((Math.PI + k) * x) / (Math.PI + k * Math.abs(x));
      }
      dist.curve = curve;

      osc.type = "sawtooth";
      osc.frequency.value = freq;

      const t0 = now + delay;
      const t1 = t0 + 0.02;   // attack end
      const t2 = t0 + 0.15;   // sustain end
      const t3 = t0 + 0.20;   // release end

      vol.gain.setValueAtTime(0.0001, t0);
      vol.gain.linearRampToValueAtTime(0.10, t1);
      vol.gain.setValueAtTime(0.10, t2);
      vol.gain.exponentialRampToValueAtTime(0.0001, t3);

      osc.connect(dist).connect(vol).connect(ac.destination);
      osc.start(t0);
      osc.stop(t3 + 0.01);
    });
  } catch {}
}

// ── Sheep bleat — vibrato FM synthesis + descending pitch ────────────────────
function playSheepBleat(ac: AudioContext) {
  if (!ac) return;
  try {
    const now = ac.currentTime;

    // Carrier oscillator
    const carrier = ac.createOscillator();
    carrier.type  = "sine";
    carrier.frequency.setValueAtTime(580, now);
    // Descend from 580 → 440 over 380ms (natural baaa-a-a sound)
    carrier.frequency.exponentialRampToValueAtTime(440, now + 0.38);

    // Modulator for vibrato (connected to carrier frequency AudioParam)
    const mod     = ac.createOscillator();
    const modGain = ac.createGain();
    mod.type            = "sine";
    mod.frequency.value = 7;    // 7 Hz vibrato rate
    modGain.gain.value  = 55;   // ±55 Hz swing around carrier — nasal bleat
    mod.connect(modGain).connect(carrier.frequency);

    // Amplitude envelope: fast attack, slow fade
    const env = ac.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.09, now + 0.03);
    env.gain.setValueAtTime(0.09, now + 0.18);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

    // Slight formant filter to add nasal sheep-iness
    const filt = ac.createBiquadFilter();
    filt.type = "peaking";
    filt.frequency.value = 900;
    filt.Q.value = 2;
    filt.gain.value = 8; // boost 900 Hz for nasal character

    carrier.connect(filt).connect(env).connect(ac.destination);
    mod.start(now); carrier.start(now);
    carrier.stop(now + 0.44);
    mod.stop(now + 0.44);
  } catch {}
}

// ─────────────────────────────────────────────────────────────────────────────
// LAYOUT CONCEPT
//
//  ┌──────────────────────────────────────────────────────┐
//  │  TOP HALF (0–50vh)  →  Zakho / Pira Delal scenery   │  sky + bridge
//  │                                                      │
//  │══════════════════  ROAD  (44–56vh)  ════════════════│  horizontal strip
//  │                                                      │
//  │  BOT HALF (50–100vh) → Erbil Citadel scenery        │  sky + citadel
//  └──────────────────────────────────────────────────────┘
//
//  Car drives LEFT → RIGHT along the 3-lane road in the middle.
//  Obstacles come from the right.
//  Green direction signs sit ON the road shoulder, facing the player.
// ─────────────────────────────────────────────────────────────────────────────

// ── Player car — with spinning wheels and speed-blur for motion feel ─────────
function PixelCar({ shake }: { shake: boolean }) {
  // If /car.png is ever absent the browser shows a broken-image icon on the
  // road, so a missing file falls back to a drawn car instead.
  const [carFailed, setCarFailed] = useState(false);
  return (
    <div style={{
      position: "relative",
      display: "inline-block",
      transform: shake ? "translateY(-5px)" : "none",
      transition: "transform 0.08s steps(2)",
    }}>
      {/* Car body */}
      {carFailed ? (
        <svg
          viewBox="0 0 22 12"
          style={{ width: "min(22vw, 130px)", height: "auto", imageRendering: "pixelated", display: "block" }}
          shapeRendering="crispEdges"
        >
          <rect x={2} y={9} width={4} height={3} rx={1} fill="#1a1a2e" />
          <rect x={16} y={9} width={4} height={3} rx={1} fill="#1a1a2e" />
          <rect x={1} y={5} width={20} height={6} fill="#c0392b" />
          <rect x={4} y={2} width={14} height={4} fill="#922b21" />
          <rect x={5} y={2.5} width={5} height={3} fill="#aed6f1" />
          <rect x={11} y={2.5} width={5} height={3} fill="#aed6f1" />
          <rect x={13} y={6} width={5} height={1.2} fill="#e4272f" />
          <rect x={13} y={7.2} width={5} height={1.2} fill="#f4f2ee" />
          <rect x={13} y={8.4} width={5} height={1.2} fill="#2c9e4b" />
          <rect x={20} y={6} width={2} height={1.5} fill="#f9e547" />
        </svg>
      ) : (
        <img
          src="/car.png"
          alt="Car"
          draggable={false}
          onError={() => setCarFailed(true)}
          style={{
            width: "min(22vw, 130px)",
            height: "auto",
            imageRendering: "pixelated",
            objectFit: "contain",
            display: "block",
            filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.55))",
          }}
        />
      )}
      {/* Speed-lines — horizontal streaks behind car to imply motion */}
      <div style={{
        position: "absolute",
        right: "100%",
        top: "50%",
        transform: "translateY(-50%)",
        display: "flex",
        flexDirection: "column",
        gap: 3,
        pointerEvents: "none",
        opacity: 0.7,
      }}>
        {[18, 12, 22, 8, 16].map((w, i) => (
          <div key={i} style={{
            width: w,
            height: 2,
            background: "rgba(255,255,255,0.65)",
            borderRadius: 2,
            animation: `speedLine${i} ${0.22 + i * 0.06}s linear infinite`,
          }}/>
        ))}
      </div>
      {/* Dust cloud under wheels */}
      <div style={{
        position: "absolute",
        bottom: "-4px",
        left: "10%",
        right: "10%",
        height: 6,
        background: "radial-gradient(ellipse at center, rgba(180,160,120,0.45) 0%, transparent 70%)",
        animation: "dustPuff 0.4s steps(3) infinite",
        pointerEvents: "none",
      }}/>
    </div>
  );
}

// ── Obstacles ────────────────────────────────────────────────────────────────
function Rock() {
  return (
    <svg viewBox="0 0 10 8" style={{ width: "min(5vw,30px)", height: "auto", imageRendering: "pixelated" }} shapeRendering="crispEdges">
      <polygon points="5,0 10,8 0,8" fill="#7f8c8d" />
      <polygon points="5,2 9,8 1,8"  fill="#95a5a6" />
      <rect x={3} y={5} width={2} height={1} fill="#bdc3c7" />
    </svg>
  );
}
function Sheep() {
  return (
    <svg viewBox="0 0 14 12" style={{ width: "min(6vw,36px)", height: "auto", imageRendering: "pixelated" }} shapeRendering="crispEdges">
      <rect x={1} y={3} width={9}  height={6} fill="#ecf0f1" />
      <rect x={0} y={4} width={4}  height={4} fill="#ecf0f1" />
      <rect x={8} y={4} width={4}  height={4} fill="#ecf0f1" />
      <rect x={3} y={1} width={5}  height={3} fill="#ecf0f1" />
      <rect x={10} y={3} width={4} height={4} fill="#bdc3c7" />
      <rect x={11} y={4} width={1} height={1} fill="#2c3e50" />
      <rect x={2}  y={9} width={1} height={3} fill="#95a5a6" />
      <rect x={5}  y={9} width={1} height={3} fill="#95a5a6" />
      <rect x={8}  y={9} width={1} height={3} fill="#95a5a6" />
    </svg>
  );
}
function Pothole() {
  return (
    <svg viewBox="0 0 16 7" style={{ width: "min(8vw,44px)", height: "auto", imageRendering: "pixelated" }} shapeRendering="crispEdges">
      <ellipse cx={8} cy={3.5} rx={7}   ry={3}   fill="#1a1a2e" />
      <ellipse cx={8} cy={3.5} rx={4.5} ry={1.8} fill="#0d0d1a" />
      <rect x={4} y={2} width={2} height={1} fill="#2c2c4a" />
    </svg>
  );
}
function TrafficCone() {
  return (
    <svg viewBox="0 0 8 12" style={{ width: "min(4vw,24px)", height: "auto", imageRendering: "pixelated" }} shapeRendering="crispEdges">
      <rect x={1} y={10} width={6} height={2} fill="#bdc3c7" />
      <polygon points="4,0 7,10 1,10" fill="#e67e22" />
      <rect x={2} y={4} width={4} height={1.5} fill="#fff" opacity="0.7" />
      <rect x={2} y={7} width={4} height={1.5} fill="#fff" opacity="0.7" />
    </svg>
  );
}

// ── Pixel tree (road-side) ───────────────────────────────────────────────────
function PixelTree({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 10 16"
      style={{ width: "min(3.5vw,24px)", height: "auto", imageRendering: "pixelated", transform: flip ? "scaleX(-1)" : undefined }}
      shapeRendering="crispEdges"
    >
      <rect x={4} y={10} width={2} height={6} fill="#7d5a3c" />
      <polygon points="5,0 10,10 0,10" fill="#27ae60" />
      <polygon points="5,2 9,10 1,10"  fill="#2ecc71" />
    </svg>
  );
}

// ── Traffic-green arrow-shaped direction signs (SVG), centred ────────────────
function DirectionSign() {
  // Each sign is an SVG pentagon (pointing arrow) in traffic green #008450
  // Left sign: arrow points left (◀ HEWLÊR)  Right sign: arrow points right (ZAKHO ▶)
  const W = 88, H = 28, A = 12; // width, height, arrow depth
  const green = "#008450";
  const border = "#005c38";
  const textStyle: React.CSSProperties = {
    fontFamily: "'Press Start 2P', monospace",
    fontSize: 7,
    fill: "#ffffff",
    dominantBaseline: "middle",
    letterSpacing: 0.5,
  };
  return (
    <div style={{
      position: "absolute",
      left: "50%",
      transform: "translateX(-50%)",
      bottom: 0,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 0,
      zIndex: 8,
      pointerEvents: "none",
    }}>
      <div style={{ display: "flex", gap: 5, alignItems: "flex-end" }}>

        {/* ── HEWLÊR plate — left-pointing arrow ── */}
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ imageRendering: "pixelated", filter: "drop-shadow(1px 2px 0 rgba(0,0,0,0.5))" }}>
          {/* Pentagon: point on left */}
          <polygon
            points={`${A},0 ${W},0 ${W},${H} ${A},${H} 0,${H/2}`}
            fill={green} stroke={border} strokeWidth="1.5"
          />
          {/* White border inset */}
          <polygon
            points={`${A+3},3 ${W-3},3 ${W-3},${H-3} ${A+3},${H-3} 3,${H/2}`}
            fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1"
          />
          {/* Text */}
          <text x={A+10} y={H/2} style={textStyle as React.SVGProps<SVGTextElement>["style"]}
            dominantBaseline="middle" fontFamily="'Press Start 2P',monospace" fontSize={7} fill="#fff">
            HEWLÊR
          </text>
          {/* Reflective dot */}
          <circle cx={W-8} cy={H/2} r={2.5} fill="rgba(255,255,255,0.7)"/>
        </svg>

        {/* ── ZAKHO plate — right-pointing arrow ── */}
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ imageRendering: "pixelated", filter: "drop-shadow(1px 2px 0 rgba(0,0,0,0.5))" }}>
          {/* Pentagon: point on right */}
          <polygon
            points={`0,0 ${W-A},0 ${W},${H/2} ${W-A},${H} 0,${H}`}
            fill={green} stroke={border} strokeWidth="1.5"
          />
          {/* White border inset */}
          <polygon
            points={`3,3 ${W-A-3},3 ${W-3},${H/2} ${W-A-3},${H-3} 3,${H-3}`}
            fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1"
          />
          {/* Reflective dot */}
          <circle cx={8} cy={H/2} r={2.5} fill="rgba(255,255,255,0.7)"/>
          {/* Text */}
          <text x={14} y={H/2} style={textStyle as React.SVGProps<SVGTextElement>["style"]}
            dominantBaseline="middle" fontFamily="'Press Start 2P',monospace" fontSize={7} fill="#fff">
            ZAKHO
          </text>
        </svg>
      </div>

      {/* Post — steel grey, two-tone */}
      <div style={{
        width: 7, height: "min(4vw, 28px)",
        background: "linear-gradient(90deg, #888 0%, #ccc 40%, #999 100%)",
        boxShadow: "1px 0 0 #555",
      }}/>
    </div>
  );
}

// ── Pixel rose ───────────────────────────────────────────────────────────────
function Rose({ size = 40 }: { size?: number }) {
  return (
    <svg viewBox="0 0 8 12" style={{ width: size, height: "auto", imageRendering: "pixelated" }} shapeRendering="crispEdges">
      <rect x={3} y={4}  width={1} height={8} fill="#2c7a3f" />
      <rect x={4} y={8}  width={3} height={1} fill="#2c7a3f" />
      <rect x={1} y={1}  width={5} height={4} fill="#c0392b" />
      <rect x={2} y={0}  width={3} height={2} fill="#e74c3c" />
      <rect x={0} y={2}  width={2} height={2} fill="#e74c3c" />
      <rect x={5} y={2}  width={2} height={2} fill="#c0392b" />
      <rect x={2} y={4}  width={3} height={1} fill="#a93226" />
    </svg>
  );
}

// ── Types ────────────────────────────────────────────────────────────────────
type ObstacleKind = 0 | 1 | 2 | 3;
type Obstacle = { id: number; lane: number; x: number; kind: ObstacleKind };
type Tree = { id: number; x: number; top: boolean }; // top=above road, false=below

const GOAL_SECS = 20;
// 3 lanes mapped as % of road height (road is centred vertically)
const LANE_Y = ["18%", "50%", "82%"];

export function Level2({ onComplete }: { onComplete: () => void }) {
  const [lane,      setLane]      = useState(1);
  const [progress,  setProgress]  = useState(0);
  const [lives,     setLives]     = useState(3);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [trees,     setTrees]     = useState<Tree[]>([]);
  const [won,       setWon]       = useState(false);
  const [shake,     setShake]     = useState(false);
  const [handover,  setHandover]  = useState(false);

  const idRef      = useRef(0);
  const frameRef   = useRef<number>(0);
  const lastRef    = useRef<number>(0);
  const spawnObRef = useRef(0);
  const lastHitRef = useRef(0);
  const spawnTrRef = useRef(0);
  const touchRef   = useRef<{ y: number } | null>(null);

  // ── Background music ref ──────────────────────────────────────────────────
  const musicRef    = useRef<HTMLAudioElement | null>(null);
  // ── Engine/road ambient stop functions ────────────────────────────────────
  const stopEngRef  = useRef<(() => void) | null>(null);
  const stopRoadRef = useRef<(() => void) | null>(null);
  // ── Honk timer ────────────────────────────────────────────────────────────
  const honkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // ── Track which obstacle IDs have already bleated ─────────────────────────
  const bleatedRef  = useRef<Set<number>>(new Set());
  const laneRef   = useRef(lane);   laneRef.current   = lane;
  const wonRef    = useRef(won);    wonRef.current    = won;
  const livesRef  = useRef(lives);  livesRef.current  = lives;
  const progRef   = useRef(progress); progRef.current = progress;

  const spd = (p: number) => 0.016 + p * 0.00035; // gentle ramp

  const reset = useCallback(() => {
    setLane(1); setProgress(0); setLives(3);
    setObstacles([]); setTrees([]);
    setWon(false); setHandover(false);
    wonRef.current = false; progRef.current = 0; lastRef.current = 0; lastHitRef.current = 0;
  }, []);

  // ── Sound: create AudioContext + start all ambient audio on mount ───────────
  const acRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // ── AudioContext ──────────────────────────────────────────────────────────
    const ac = makeAC();
    acRef.current = ac;

    // Resume immediately (we're inside a user-gesture chain from clicking Start)
    if (ac && ac.state === "suspended") void ac.resume();

    // ── Background gorani music ───────────────────────────────────────────────
    const audio = new Audio("/gorani.mp3");
    audio.loop    = true;
    audio.volume  = 0.48;
    audio.preload = "auto";
    musicRef.current = audio;
    audio.play().catch(() => {
      const unlock = () => { void audio.play(); };
      window.addEventListener("pointerdown", unlock, { once: true });
    });

    // ── Ambient engine rumble + tyre hiss ─────────────────────────────────────
    if (ac) {
      stopEngRef.current  = startEngineRumble(ac);
      stopRoadRef.current = startRoadHiss(ac);
    }

    // ── Random honk every 4–9 seconds ────────────────────────────────────────

    // ── Cleanup: stop EVERYTHING when component unmounts ─────────────────────
    return () => {
      // Music: immediate stop — no fade (component is gone)
      audio.pause();
      audio.src = ""; // release media resource fully
      musicRef.current = null;

      // Ambient loops
      stopEngRef.current?.();
      stopRoadRef.current?.();

      // Honk timer
      if (honkTimerRef.current) clearTimeout(honkTimerRef.current);

      // Close the AudioContext — releases all DSP resources
      if (ac) void ac.close();
      acRef.current = null;
    };
  }, []);

  // ── Sheep bleat: fire when a sheep obstacle first enters screen ─────────────
  useEffect(() => {
    const ac = acRef.current;
    if (!ac || ac.state === "closed") return;
    // Resume if suspended (extra safety)
    if (ac.state === "suspended") void ac.resume();
    for (const ob of obstacles) {
      // kind 1 = sheep; trigger the moment it scrolls into view (x < 100)
      if (ob.kind === 1 && !bleatedRef.current.has(ob.id) && ob.x < 100) {
        bleatedRef.current.add(ob.id);
        playSheepBleat(ac);
      }
    }
  }, [obstacles]);

  // ── game loop ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const loop = (ts: number) => {
      if (wonRef.current) return;
      const dt = Math.min(ts - (lastRef.current || ts), 50);
      lastRef.current = ts;

      const np = Math.min(100, progRef.current + (100 / (GOAL_SECS * 1000)) * dt);
      setProgress(np);
      progRef.current = np;

      const v = spd(np);

      // spawn obstacles
      spawnObRef.current += dt;
      const obInt = Math.max(1100, 2400 - np * 13);
      if (spawnObRef.current > obInt) {
        spawnObRef.current = 0;
        const obLane = Math.floor(Math.random() * 3);
        const kind   = Math.floor(Math.random() * 4) as ObstacleKind;
        setObstacles(prev => [...prev, { id: idRef.current++, lane: obLane, x: 103, kind }]);
      }

      // spawn trees every ~1.4s alternating top/bottom of road
      spawnTrRef.current += dt;
      if (spawnTrRef.current > 1400) {
        spawnTrRef.current = 0;
        setTrees(prev => [...prev, { id: idRef.current++, x: 105, top: prev.length % 2 === 0 }]);
      }

      // move obstacles + collision (one hit = one heart, with brief invulnerability
      // so a cluster of obstacles in the same lane can't drain multiple hearts at once)
      setObstacles(prev => {
        const cur  = laneRef.current;
        const next = prev.map(o => ({ ...o, x: o.x - v * dt })).filter(o => o.x > -12);
        const inZone = (o: Obstacle) => o.x < 20 && o.x > 8 && o.lane === cur;
        if (next.some(inZone) && ts - lastHitRef.current > 700) {
          lastHitRef.current = ts;
          sfx.error();
          setShake(true);
          setTimeout(() => setShake(false), 300);
          const nl = livesRef.current - 1;
          setLives(nl); livesRef.current = nl;
          if (nl <= 0) { reset(); return []; }
          return next.filter(o => !inZone(o));
        }
        return next;
      });

      // move trees (slightly slower for depth)
      setTrees(prev  => prev.map(t => ({ ...t, x: t.x - v * dt * 0.7 })).filter(t => t.x > -8));

      if (np >= 100) {
        wonRef.current = true;

        // ── Stop all ambient audio immediately ────────────────────────────────
        stopEngRef.current?.();  stopEngRef.current  = null;
        stopRoadRef.current?.(); stopRoadRef.current = null;
        if (honkTimerRef.current) { clearTimeout(honkTimerRef.current); honkTimerRef.current = null; }

        // ── Fade out music over ~600ms then pause ─────────────────────────────
        const mus = musicRef.current;
        if (mus) {
          const startVol = mus.volume;
          const steps    = 12;
          let   step     = 0;
          const fadeInt  = setInterval(() => {
            step++;
            mus.volume = Math.max(0, startVol * (1 - step / steps));
            if (step >= steps) {
              clearInterval(fadeInt);
              mus.pause();
              mus.currentTime = 0;
            }
          }, 50); // 12 steps × 50ms = 600ms fade
        }

        sfx.win();
        setWon(true);
        setTimeout(() => setHandover(true), 1400);
        return;
      }
      frameRef.current = requestAnimationFrame(loop);
    };
    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [reset]);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (wonRef.current) return;
      if (e.key === "ArrowUp"   || e.key === "w") { sfx.slide(); setLane(l => Math.max(0, l - 1)); }
      if (e.key === "ArrowDown" || e.key === "s") { sfx.slide(); setLane(l => Math.min(2, l + 1)); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onTouchStart = (e: React.TouchEvent) => { touchRef.current = { y: e.touches[0]!.clientY }; };
  const onTouchEnd   = (e: React.TouchEvent) => {
    if (!touchRef.current) return;
    const dy = e.changedTouches[0]!.clientY - touchRef.current.y;
    touchRef.current = null;
    if (Math.abs(dy) < 14) return;
    sfx.slide();
    if (dy < 0) setLane(l => Math.max(0, l - 1));
    else        setLane(l => Math.min(2, l + 1));
  };

  // Road is centred: 38%–62% of screen height  →  24% thick
  const ROAD_TOP    = 38; // vh %
  const ROAD_HEIGHT = 24; // vh %

  return (
    <Screen sky="golden" className="touch-none overflow-hidden">
      <BlinkingStars count={20} />
      <DriftingClouds />
      <FloatingHearts count={6} />
      <ProgressHearts level={2} />

      {/* ── TOP HALF: Zakho / Pira Delal ──────────────────────────────── */}
      <div
        className="pointer-events-none absolute left-0 right-0"
        style={{ top: 0, height: `${ROAD_TOP}%`, overflow: "hidden" }}
      >
        {/* sky gradient for top */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#4a2d7a 0%,#8a5bbf 60%,#d4a0c8 100%)" }} />
        {/* Pira Delal — anchored to bottom of top half */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "100%" }}>
          <PiraDelal lit={won} />
        </div>
        {/* label */}
        <div style={{
          position: "absolute", top: 8, left: "50%", transform: "translateX(-50%)",
          fontFamily: "'Press Start 2P', monospace", fontSize: "min(1.8vw,9px)",
          color: "#f9e547", textShadow: "1px 1px 0 #3a2060",
        }}>
          ZAKHO — PIRA DELAL 🌉
        </div>
        {/* ── direction sign, fixed on the road shoulder (does not scroll) ── */}
        <DirectionSign />
      </div>

      {/* ── BOTTOM HALF: Erbil Citadel ────────────────────────────────── */}
      <div
        className="pointer-events-none absolute left-0 right-0"
        style={{ top: `${ROAD_TOP + ROAD_HEIGHT}%`, bottom: 0, overflow: "hidden" }}
      >
        {/* flip vertically so Citadel appears upside-down / mirrored below the road */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#d4a0c8 0%,#8a5bbf 50%,#4a2d7a 100%)" }} />
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          height: "100%",
        }}>
          <ErbilCitadel />
        </div>
        {/* label */}
        <div style={{
          position: "absolute", bottom: 8, left: "50%", transform: "translateX(-50%)",
          fontFamily: "'Press Start 2P', monospace", fontSize: "min(1.8vw,9px)",
          color: "#f9e547", textShadow: "1px 1px 0 #3a2060",
        }}>
          ERBIL — QELAY HEWLÊR 🏰
        </div>
      </div>

      {/* ── ROAD STRIP (centred) ──────────────────────────────────────── */}
      {!won && (
        <div
          style={{
            position: "absolute",
            left: 0, right: 0,
            top: `${ROAD_TOP}%`,
            height: `${ROAD_HEIGHT}%`,
            overflow: "hidden",
          }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* road surface */}
          <div style={{
            position: "absolute", inset: 0,
            background: "repeating-linear-gradient(90deg,#34495e 0px,#34495e 44px,#2c3e50 44px,#2c3e50 88px)",
          }} />

          {/* top kerb (border between top scenery and road) */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 5, background: "#f39c12", zIndex: 5 }} />
          {/* bottom kerb */}
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 5, background: "#f39c12", zIndex: 5 }} />

          {/* lane divider dashes */}
          {[34, 67].map(yp => (
            <div key={yp} style={{ position: "absolute", top: `${yp}%`, left: 0, right: 0, height: 3, zIndex: 4 }}>
              {Array.from({ length: 15 }, (_, i) => (
                <div key={i} style={{
                  position: "absolute",
                  left: `${i * 8}%`, width: "5%", height: "100%",
                  background: "#f9e547", opacity: 0.6,
                  animation: "roadLine 0.85s linear infinite",
                  animationDelay: `${-i * 0.057}s`,
                }} />
              ))}
            </div>
          ))}

          {/* trees scrolling above and below road shoulder */}
          {trees.map(t => (
            <div key={t.id} style={{
              position: "absolute",
              left: `${t.x}%`,
              top: t.top ? "-24px" : "auto",
              bottom: t.top ? "auto" : "-24px",
              zIndex: 6,
            }}>
              <PixelTree flip={!t.top} />
            </div>
          ))}

          {/* CAR */}
          <div style={{
            position: "absolute",
            left: "12%",
            top: LANE_Y[lane],
            transform: "translateY(-50%)",
            transition: "top 0.12s steps(3)",
            zIndex: 20,
          }}>
            <PixelCar shake={shake} />
          </div>

          {/* OBSTACLES */}
          {obstacles.map(o => (
            <div key={o.id} style={{
              position: "absolute",
              left: `${o.x}%`,
              top: LANE_Y[o.lane],
              transform: "translateY(-50%)",
              zIndex: 15,
            }}>
              {o.kind === 0 ? <Rock />
                : o.kind === 1 ? <Sheep />
                : o.kind === 2 ? <Pothole />
                : <TrafficCone />}
            </div>
          ))}
        </div>
      )}

      {/* ── HUD (overlaid on whole screen) ───────────────────────────── */}
      {!won && (
        <>
          <h1 style={{
            position: "absolute", top: 8, left: "50%", transform: "translateX(-50%)",
            fontFamily: "'Press Start 2P', monospace",
            fontSize: "min(1.6vw, 8px)", color: "var(--gold)",
            textShadow: "1px 1px 0 #3a2060", zIndex: 40, whiteSpace: "nowrap",
          }}>
            Road to Zakho 🚗
          </h1>

          {/* lives */}
          <div style={{ position: "absolute", top: 8, left: 8, zIndex: 40, display: "flex", gap: 4 }}>
            {[0,1,2].map(i => (
              <span key={i} style={{ fontSize: "min(4vw,20px)", opacity: i < lives ? 1 : 0.2 }}>❤️</span>
            ))}
          </div>

          {/* controls hint */}
          <div style={{
            position: "absolute", zIndex: 40,
            top: `${ROAD_TOP + ROAD_HEIGHT + 1}%`,
            left: "50%", transform: "translateX(-50%)",
            fontFamily: "'Press Start 2P', monospace",
            fontSize: "min(1.3vw, 6px)", color: "var(--panel-ink)",
            whiteSpace: "nowrap",
          }}>
            ↑ ↓ switch lane · dodge obstacles
          </div>

          {/* mobile buttons */}
          <div style={{
            position: "absolute", right: 8, zIndex: 40,
            top: `${ROAD_TOP + ROAD_HEIGHT / 2}%`, transform: "translateY(-50%)",
            display: "flex", flexDirection: "column", gap: 4,
          }} className="sm:hidden">
            <PixelButton variant="ghost" onClick={() => { sfx.slide(); setLane(l => Math.max(0, l-1)); }}>▲</PixelButton>
            <PixelButton variant="ghost" onClick={() => { sfx.slide(); setLane(l => Math.min(2, l+1)); }}>▼</PixelButton>
          </div>
        </>
      )}

      {/* ── WIN SCENE ────────────────────────────────────────────────── */}
      {won && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4" style={{ zIndex: 50 }}>
          <div className="flex items-end justify-center gap-0 sm:gap-2">
            <div className="relative">
              <Boy className="h-[24vh] w-auto max-w-[38vw] object-contain" />
              {handover && (
                <div style={{
                  position: "absolute", right: "-10%", top: "45%", zIndex: 2,
                  animation: "bob 1.8s steps(4) infinite",
                }}>
                  <Rose size={Math.round(window.innerHeight * 0.055)} />
                </div>
              )}
            </div>
            <Girl className="h-[24vh] w-auto max-w-[38vw] object-contain" sparkle />
          </div>
          <SpeechBubble>
            I drove all the way from Erbil to Zakho just to give you this rose. 🌹 Happy Birthday, Erivan.
          </SpeechBubble>
          {handover && <PixelButton onClick={onComplete}>Next ▸</PixelButton>}
        </div>
      )}

      <style>{`
        @keyframes roadLine {
          from { transform: translateX(0); }
          to   { transform: translateX(-1600%); }
        }
        @keyframes speedLine0 { 0%{opacity:0.9;transform:translateX(0)} 100%{opacity:0;transform:translateX(-14px)} }
        @keyframes speedLine1 { 0%{opacity:0.7;transform:translateX(0)} 100%{opacity:0;transform:translateX(-18px)} }
        @keyframes speedLine2 { 0%{opacity:0.8;transform:translateX(0)} 100%{opacity:0;transform:translateX(-12px)} }
        @keyframes speedLine3 { 0%{opacity:0.6;transform:translateX(0)} 100%{opacity:0;transform:translateX(-20px)} }
        @keyframes speedLine4 { 0%{opacity:0.75;transform:translateX(0)} 100%{opacity:0;transform:translateX(-16px)} }
        @keyframes dustPuff   { 0%{opacity:0.5;transform:scaleX(1)} 50%{opacity:0.3;transform:scaleX(1.15)} 100%{opacity:0.5;transform:scaleX(1)} }
      `}</style>
    </Screen>
  );
}
