import { useCallback, useEffect, useRef, useState } from "react";
import { PixelButton } from "@/components/game/ui";
import { sfx } from "@/lib/useSound";

/**
 * Level 8 — Delivering a Letter to Zakho.
 *
 * Flappy-bird flight: gravity pulls the plane down, a tap gives it lift, and it
 * must pass through gaps between the Erbil clock tower (top) and the Mudhafaria
 * minaret (bottom). The Citadel sits on the left at the start and scrolls away
 * as the flight begins; Zakho and the girl arrive on the right at the end.
 *
 * Everything is measured in an 800x600 virtual playfield and scaled to fit the
 * screen, so the physics behave identically on a phone and on a desktop.
 */

/**
 * The playfield adapts to the device. A 4:3 field filled only about a third of
 * a portrait phone and overflowed in landscape; a tall field suits a phone (the
 * original Flappy Bird is portrait) while the wide one suits a desktop.
 *
 * These are `let`, not `const`, and are set in initDims() on the CLIENT. During
 * server rendering `window` does not exist, so deciding at module scope always
 * produced the desktop field and the phone layout never changed.
 */
let W = 800, H = 600, S = 1;
let PLANE_X = 190, PLANE_W = 68, PLANE_H = 63, HITBOX_W = 42;
let GRAVITY = 900, LIFT = -350, MAX_FALL = 620, SCROLL = 168, SPACING = 400;
let GATE_W = 76, GAP_MIN = 150, GAP_MAX = 250, GROUND = 56;
let FORGIVE = 12, SHAFT_INSET = 22, FIRST_GATE = 420;

function initDims() {
  // Runs during server rendering too, where there is no window — fall back to
  // the desktop field there and let the client re-measure on mount.
  if (typeof window === "undefined") return;
  const portrait = window.innerHeight > window.innerWidth;
  W = portrait ? 480 : 800;
  H = portrait ? 820 : 600;
  S = H / 600;                     // everything vertical scales by this
  const hx = W / 800;              // ...and everything horizontal by this
  const pig = Math.min(S, 1.15);   // keep the bird from dominating a narrow field

  PLANE_X = Math.round(W * 0.24);
  PLANE_W = Math.round(68 * pig);
  PLANE_H = Math.round(63 * pig);
  HITBOX_W = Math.round(42 * pig);
  GRAVITY = 900 * S; LIFT = -350 * S; MAX_FALL = 620 * S;
  // A portrait field is narrow, so the same relative speed reads as sluggish.
  // Push it up, and space the gates a little further apart to compensate.
  const speedBoost = portrait ? 1.45 : 1;
  SCROLL = 168 * hx * speedBoost;
  SPACING = Math.round(400 * hx * 1.15);
  FIRST_GATE = Math.round(420 * hx);
  GATE_W = Math.round(76 * S);
  GAP_MIN = 150 * S; GAP_MAX = 250 * S;
  GROUND = Math.round(56 * S);
  FORGIVE = 12 * S; SHAFT_INSET = Math.round(22 * S);
}

const GAP = 270;               // vertical gap between the two landmarks
const FLIGHT_MS_DEFAULT = 48_000;   // a longer trip before Zakho appears
const FLIGHT_MS =
  typeof window !== "undefined" &&
  (window as unknown as Record<string, unknown>)["__flyFast"]
    ? 2_500
    : FLIGHT_MS_DEFAULT;

const MNARA_RATIO = 241 / 336;    // the minaret is genuinely slimmer
const TOWER = ["tower-1", "tower-2", "tower-3", "tower-4"];
const MNARA = ["mnara-1", "mnara-2", "mnara-3"];

/** Native content sizes of the supplied lengths, shortest first. */
const LEN: Record<string, { w: number; h: number }> = {
  "tower-1": { w: 336, h: 619 }, "tower-2": { w: 336, h: 708 },
  "tower-3": { w: 336, h: 768 }, "tower-4": { w: 336, h: 831 },
  "mnara-1": { w: 241, h: 716 }, "mnara-2": { w: 241, h: 774 },
  "mnara-3": { w: 241, h: 835 },
};
const drawH = (key: string) => {
  const m = LEN[key]!;
  const w = GATE_W * (m.w === 241 ? MNARA_RATIO : 1);
  return m.h * (w / m.w);
};

/**
 * Pick one length for the top and one for the bottom such that BOTH landmarks
 * fit entirely on screen and the gap left between them is playable.
 */
function pickPair(swap: boolean) {
  const topSet = swap ? MNARA : TOWER;
  const botSet = swap ? TOWER : MNARA;
  const options: { topKey: string; botKey: string; gap: number }[] = [];
  for (const t of topSet) {
    for (const b of botSet) {
      const gap = H - GROUND - drawH(t) - drawH(b);
      if (gap >= GAP_MIN && gap <= GAP_MAX) options.push({ topKey: t, botKey: b, gap });
    }
  }
  if (!options.length) {
    const t = topSet[0]!, b = botSet[0]!;
    return { topKey: t, botKey: b, gap: Math.max(GAP_MIN, H - GROUND - drawH(t) - drawH(b)) };
  }
  return options[Math.floor(Math.random() * options.length)]!;
}


type Phase = "ready" | "flying" | "arriving" | "letter" | "dead";
type Gate = { x: number; gapY: number; passed: boolean; swap: boolean; topKey: string; botKey: string };

const LETTERS = [
  "Happy Birthday, Erivan! You make every ordinary day feel like something worth remembering. I hope this year brings you every single thing you have been quietly hoping for.",
  "To Erivan — from Hewler to Zakho, across every mountain in between, this little pigeon carried one message: you are loved, today and every day. Happy Birthday.",
  "Happy Birthday to you, Erivan. Thank you for your kindness, your laughter, and the way you make everything around you brighter. Here is to a year as wonderful as you are.",
];

export function Level8({ onComplete }: { onComplete: () => void }) {
  // The canvas keeps the size it was given during SERVER rendering, so setting
  // it from a useState initializer left the element at 800x600 while the draw
  // code used the portrait field — the picture came out corrupted. Measure
  // after mount and re-render, so element and drawing always agree.
  const [dims, setDims] = useState({ w: 800, h: 600 });
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  // The animation loop is started once, so it captured `draw` — and with it the
  // score — from that first render. State updates never reached the canvas, so
  // the number sat at 0 however many towers were passed. The loop reads this
  // ref instead.
  const scoreRef = useRef(0);
  const [letterStep, setLetterStep] = useState(0);   // 0 envelope · 1 opening · 2 note
  const [letterText] = useState(() => LETTERS[Math.floor(Math.random() * LETTERS.length)]!);

  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const raf = useRef<number>(0);

  // mutable game state kept in a ref so the loop never restarts mid-flight
  const g = useRef({
    y: H / 2, vy: 0, worldX: 0, gates: [] as Gate[], t: 0,
    phase: "ready" as Phase,
  });

  const imgs = useRef<Record<string, HTMLImageElement>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initDims();
    setDims({ w: W, h: H });
  }, []);

  useEffect(() => {
    const names: Record<string, string> = {
      pigeon: "/fly/pigeon.png",
      qelat: "/fly/qelat.png", zakho: "/fly/zakho.png", girl: "/fly/girl-zakho.png",
      // Four lengths of each landmark, supplied ready-made. Picking the right
      // LENGTH and drawing it at its native aspect is what stops them looking
      // broken — stretching one image to an arbitrary height was the problem.
      "tower-1": "/fly/gates/tower-1.png", "tower-2": "/fly/gates/tower-2.png",
      "tower-3": "/fly/gates/tower-3.png", "tower-4": "/fly/gates/tower-4.png",
      "mnara-1": "/fly/gates/mnara-1.png", "mnara-2": "/fly/gates/mnara-2.png",
      "mnara-3": "/fly/gates/mnara-3.png",
    };
    let left = Object.keys(names).length;
    for (const [k, src] of Object.entries(names)) {
      const im = new Image();
      im.onload = im.onerror = () => { if (--left === 0) setReady(true); };
      im.src = src;
      imgs.current[k] = im;
    }
  }, []);

  const reset = useCallback(() => {
    g.current = {
      y: H / 2, vy: 0, worldX: 0, t: 0, phase: "ready",
      gates: Array.from({ length: 6 }, (_, i) => {
        // Alternate which landmark hangs, with a little randomness. Pure
        // chance produced long runs of the same arrangement.
        const swap = i % 2 === 0 ? Math.random() < 0.75 : Math.random() < 0.25;
        const pair = pickPair(swap);
        return {
            x: W + FIRST_GATE + i * SPACING,
          // the gap sits exactly where the two chosen lengths leave room
          gapY: drawH(pair.topKey) + pair.gap / 2,
          passed: false,
          swap,
          topKey: pair.topKey,
          botKey: pair.botKey,
        };
      }),
    };
    scoreRef.current = 0; setScore(0); setLetterStep(0); setPhase("ready");
  }, []);

  useEffect(reset, [reset, dims]);

  const flap = useCallback(() => {
    const s = g.current;
    if (s.phase === "dead" || s.phase === "letter") return;
    if (s.phase === "ready") { s.phase = "flying"; setPhase("flying"); }
    s.vy = LIFT;
    sfx.blip();
  }, []);

  // input
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") { e.preventDefault(); flap(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [flap]);

  // main loop
  useEffect(() => {
    if (!ready) return;
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    // Canvas smooths images by default, which blurs pixel art — it was
    // smearing the girl's eyes and softening every landmark.
    ctx.imageSmoothingEnabled = false;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      const s = g.current;

      if (s.phase === "flying" || s.phase === "arriving") {
        s.t += dt * 1000;
        s.vy = Math.min(s.vy + GRAVITY * dt, MAX_FALL);
        s.y += s.vy * dt;
        s.worldX += SCROLL * dt;

        // no exhaust trail — a pigeon leaves no smoke

        if (s.phase === "flying") {
          for (const gate of s.gates) {
            gate.x -= SCROLL * dt;
            if (!gate.passed && gate.x + GATE_W / 2 < PLANE_X) {
              gate.passed = true;
              scoreRef.current += 1;
              setScore(scoreRef.current);
              sfx.blip();
            }
          }
          // recycle gates
          const maxX = Math.max(...s.gates.map((x) => x.x));
          for (const gate of s.gates) {
            if (gate.x < -GATE_W - 120) {
              gate.x = maxX + SPACING;
              gate.swap = !gate.swap ? Math.random() < 0.8 : Math.random() > 0.8;
              const pair = pickPair(gate.swap);
              gate.topKey = pair.topKey;
              gate.botKey = pair.botKey;
              gate.gapY = drawH(pair.topKey) + pair.gap / 2;
              gate.passed = false;
            }
          }
          // collisions
          // hitbox covers the aircraft only, not the flag it tows
          const px1 = PLANE_X + HITBOX_W / 2;
          const px0 = PLANE_X - HITBOX_W / 2;
          const py0 = s.y - PLANE_H / 2 + 12, py1 = s.y + PLANE_H / 2 - 12;
          for (const gate of s.gates) {
            // Both landmarks TAPER — the clock tower to a spire, the minaret to
            // a point. Treating the full 120px column as solid killed the plane
            // against empty sky beside the spire, which is what you saw. Only
            // the solid shaft counts, with a few pixels of forgiveness on the
            // gap edges so near-misses read as misses.
            const gx0 = gate.x + SHAFT_INSET, gx1 = gate.x + GATE_W - SHAFT_INSET;
            if (px1 > gx0 && px0 < gx1) {
              const top = drawH(gate.topKey) - FORGIVE;
              const bot = H - GROUND - drawH(gate.botKey) + FORGIVE;
              if (py0 < top || py1 > bot) {
                s.phase = "dead"; setPhase("dead"); sfx.error();
              }
            }
          }
          // The ceiling clamps rather than kills — rapid taps would otherwise
          // pin the plane to the top and end the run instantly, which is not
          // how a flappy game should feel. Only the ground is fatal.
          if (s.y < 30 * S) { s.y = 30 * S; if (s.vy < 0) s.vy = 0; }
          if (s.y > H - GROUND - 16) { s.phase = "dead"; setPhase("dead"); sfx.error(); }
          if (s.t > FLIGHT_MS) { s.phase = "arriving"; setPhase("arriving"); }
        } else {
          // arriving: gates fly out, Zakho slides in
          // Sweep the towers off fast, then leave 3 seconds of clear sky so
          // she and Zakho are plainly visible before the letter.
          for (const gate of s.gates) gate.x -= SCROLL * 3.4 * dt;
          if (s.t > FLIGHT_MS + 5200) {
            s.phase = "letter"; setPhase("letter"); setLetterStep(0); sfx.win();
          }
        }
      }

      // test hook: lets an automated run read altitude and shorten the flight
      (window as unknown as Record<string, unknown>)["__fly"] = {
        y: s.y, phase: s.phase, t: s.t,
        gates: s.gates.map((x) => ({ x: x.x, gapY: x.gapY })),
        planeX: PLANE_X,
      };
      draw(ctx, s);
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf.current);
  }, [ready, dims]);

  function draw(ctx: CanvasRenderingContext2D, s: typeof g.current) {
    const im = imgs.current;

    // ── flappy-style pixel sky ──────────────────────────────────────────
    ctx.fillStyle = "#5ec9d8"; ctx.fillRect(0, 0, W, H);

    // chunky cloud band, drawn as blocks so it stays pixel-art
    const cloudY = H - Math.round(190 * S);
    ctx.fillStyle = "#e9f7ee";
    const cScroll = (s.worldX * 0.18) % 96;
    for (let x = -96; x < W + 96; x += 96) {
      const bx = x - cScroll;
      ctx.fillRect(bx, cloudY + 26, 96, 40);
      ctx.fillRect(bx + 12, cloudY + 8, 34, 22);
      ctx.fillRect(bx + 54, cloudY + 2, 30, 28);
    }
    // distant city, one step slower than the clouds
    ctx.fillStyle = "#bfe6d8";
    const cityScroll = (s.worldX * 0.3) % 64;
    for (let x = -64; x < W + 64; x += 64) {
      const bx = x - cityScroll;
      ctx.fillRect(bx + 6, cloudY + 48, 20, 40);
      ctx.fillRect(bx + 32, cloudY + 36, 16, 52);
    }
    // bush line + ground, the flappy staples
    ctx.fillStyle = "#8fd96a"; ctx.fillRect(0, H - GROUND - 40 * S, W, 40 * S + 2);
    ctx.fillStyle = "#6fc44e";
    const bushScroll = (s.worldX * 0.6) % 32;
    for (let x = -32; x < W + 32; x += 32) {
      const bx = x - bushScroll;
      ctx.fillRect(bx, H - GROUND - 48 * S, 18, 12 * S); ctx.fillRect(bx + 18, H - GROUND - 42 * S, 14, 8 * S);
    }
    ctx.fillStyle = "#3f9e35"; ctx.fillRect(0, H - GROUND - 8 * S, W, 8 * S);
    ctx.fillStyle = "#e8d9a0"; ctx.fillRect(0, H - GROUND, W, GROUND);
    // Level 2's moving-road effect: dashes sliding by to sell the speed
    ctx.fillStyle = "#cbb87d";
    const dash = (s.worldX * 1.0) % 64;
    for (let x = -64; x < W + 64; x += 64) ctx.fillRect(x - dash, H - GROUND * 0.55, 34, 6);

    // ── Erbil Citadel on the left at the start ──────────────────────────
    const qx = 40 - s.worldX * 0.9;
    if (qx > -520 && im["qelat"]) {
      const qh = 210, qw = qh * (im["qelat"]!.width / im["qelat"]!.height);
      ctx.drawImage(im["qelat"]!, qx, H - GROUND - qh, qw, qh);
    }

    // ── gates ───────────────────────────────────────────────────────────
    // On the final approach they fade out as they sweep away, so nothing is
    // left hanging over Zakho while she is on screen.
    const gateFade =
      s.phase === "arriving" || s.phase === "letter"
        ? Math.max(0, 1 - (s.t - FLIGHT_MS) / 1500)
        : 1;
    ctx.globalAlpha = gateFade;
    for (const gate of s.gates) {
      const topH = drawH(gate.topKey);
      const botY = H - GROUND - drawH(gate.botKey);
      const topImg = im[gate.topKey], botImg = im[gate.botKey];
      if (topImg) {
        const w = GATE_W * (LEN[gate.topKey]!.w === 241 ? MNARA_RATIO : 1);
        ctx.save();
        ctx.translate(gate.x + (GATE_W - w) / 2, topH);
        ctx.scale(1, -1);                        // hangs from above, flipped
        ctx.drawImage(topImg, 0, 0, w, drawH(gate.topKey));
        ctx.restore();
      }
      if (botImg) {
        const w = GATE_W * (LEN[gate.botKey]!.w === 241 ? MNARA_RATIO : 1);
        ctx.drawImage(botImg, gate.x + (GATE_W - w) / 2, botY, w, drawH(gate.botKey));
      }
    }
    ctx.globalAlpha = 1;

    // ── Zakho + the girl arriving on the right ──────────────────────────
    if (s.phase === "arriving" || s.phase === "letter") {
      const p = Math.min((s.t - FLIGHT_MS) / 3000, 1);
      // Slide far enough left that the ENTIRE bridge clears the right edge —
      // it was previously stopping with its far end still off screen.
      const zh = 210;
      const zw = im["zakho"] ? zh * (im["zakho"]!.width / im["zakho"]!.height) : 420;
      const zx = W + 60 - p * (zw + 150);
      if (im["zakho"]) ctx.drawImage(im["zakho"]!, zx, H - GROUND - zh, zw, zh);
      if (im["girl"]) {
        // Bigger, and standing on the RIGHT-hand side of the bridge rather than
        // off to its left — she was small and easy to miss before.
        const gh = Math.round(320 * S);
        const gw = gh * (im["girl"]!.width / Math.max(im["girl"]!.height, 1));
        ctx.drawImage(im["girl"]!, zx + zw * 0.62 - gw / 2, H - GROUND - gh, gw, gh);
      }
    }

    // ── speed streaks, the same read as the driving level's road dashes ──
    ctx.fillStyle = "rgba(255,255,255,0.30)";
    for (let i = 0; i < 14; i++) {
      const sy = 60 + ((i * 137) % (H - 220));
      const len = 34 + (i % 3) * 22;
      const sx = (W + 200 - ((s.worldX * (2.1 + (i % 3) * 0.5) + i * 190) % (W + 400)));
      ctx.fillRect(sx, sy, len, 3);
    }


    // ── plane ───────────────────────────────────────────────────────────
    if (im["pigeon"]) {
      const tilt = Math.max(-0.35, Math.min(0.5, s.vy / 900));
      ctx.save();
      ctx.translate(PLANE_X, s.y);
      ctx.rotate(tilt);
      // a gentle wingbeat while climbing
      const beat = 1 + Math.sin(s.t / 90) * (s.vy < 0 ? 0.06 : 0.02);
      ctx.drawImage(im["pigeon"]!, -PLANE_W / 2, (-PLANE_H / 2) * beat, PLANE_W, PLANE_H * beat);
      ctx.restore();
    }

    // ── score, flappy style ─────────────────────────────────────────────
    ctx.font = "bold 40px monospace"; ctx.textAlign = "center";
    ctx.lineWidth = 6; ctx.strokeStyle = "#2b2b2b";
    ctx.strokeText(String(scoreRef.current), W / 2, 62);
    ctx.fillStyle = "#ffffff"; ctx.fillText(String(scoreRef.current), W / 2, 62);
  }

  // letter opens in three beats, like the reference
  useEffect(() => {
    if (phase !== "letter") return;
    // slower beats: the envelope should be seen, then open, then the note
    const a = setTimeout(() => setLetterStep(1), 1400);
    const b = setTimeout(() => setLetterStep(2), 5200);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [phase]);

  return (
    <div
      ref={wrap}
      className="fixed inset-0 z-40 flex select-none items-center justify-center bg-[#1a1026]"
      onPointerDown={(e) => { e.preventDefault(); if (phase !== "letter") flap(); }}
    >
      <style>{KEYFRAMES}</style>

      <div className="relative w-full" style={{ maxWidth: `min(100vw, ${((dims.w / dims.h) * 100).toFixed(1)}vh)`, maxHeight: "100vh", aspectRatio: `${dims.w} / ${dims.h}` }}>
        <canvas ref={canvas} width={dims.w} height={dims.h} className="pixelated h-full w-full" />

        {phase === "ready" && (
          <Overlay>
            <h2 className="text-[0.72rem] text-[var(--gold)] sm:text-base">A LETTER FOR ZAKHO ✉️</h2>
            <p className="max-w-[22rem] text-[0.55rem] leading-relaxed sm:text-xs">
              Fly from Hewler to Zakho. Tap or press Space to lift — mind the towers.
            </p>
            <PixelButton variant="gold" onClick={flap}>Take Off ▸</PixelButton>
          </Overlay>
        )}

        {phase === "dead" && (
          <Overlay>
            <h2 className="text-[0.72rem] text-[var(--rose)] sm:text-base">The letter didn't make it 💔</h2>
            <p className="text-[0.55rem] sm:text-xs">You passed {score} {score === 1 ? "tower" : "towers"}.</p>
            <PixelButton variant="gold" onClick={reset}>Try Again ↺</PixelButton>
          </Overlay>
        )}

        {phase === "letter" && (
          <div className="letter-veil absolute inset-0 z-20 flex items-center justify-center p-3">
            {letterStep < 2 ? (
              <Envelope step={letterStep} />
            ) : (
              <div className="flex w-full max-w-[34rem] flex-col items-center gap-3 px-1">
                <div className="note-float w-full">
                  {/* the heart peeks out from behind the top edge, as in the
                      reference, so the note reads as coming out of the envelope */}
                  <div className="note-wrap">
                    <img src="/fly/letter/heart.png" alt="" className="pixelated note-heart" draggable={false} />
                    <Note text={letterText} />
                  </div>
                </div>
                <PixelButton variant="gold" onClick={() => { sfx.win(); onComplete(); }}>
                  Continue ▸
                </PixelButton>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[rgba(12,6,20,.34)] p-4 text-center text-[var(--panel-ink)] backdrop-blur-[2px]">
      {children}
    </div>
  );
}

/**
 * The envelope opens the way you drew it: the TOP half lifts away upward, the
 * BOTTOM half drops downward, and the paper between them is revealed.
 *
 * Both halves are real pixel art (96x64 PNGs) scaled up with pixelated
 * rendering, rather than CSS clip-paths — smooth vector diagonals looked wrong
 * next to the rest of the game.
 */
function Envelope({ step }: { step: number }) {
  const opening = step >= 1;
  return (
    <div className={`env ${opening ? "env-open" : ""}`}>
      <div className="env-stage">
        {/* the sheet slides up out of the envelope and layers OVER it —
            including over the envelope's dark border */}
        <div className="env-paper">
          <span className="env-paper-text">A letter<br />for you</span>
        </div>
        {/* the body holds the LEFT, RIGHT and BOTTOM triangles — they used to
            be missing entirely, leaving the sides of the envelope empty */}
        <img src="/fly/letter/env-body.png" alt="" className="pixelated env-bottom" draggable={false} />
        {/* the flap is the TOP triangle, carrying the heart; it lifts away */}
        <img src="/fly/letter/env-flap.png" alt="" className="pixelated env-top" draggable={false} />
      </div>
    </div>
  );
}

/** Aged-paper note with a torn pixel edge, matching the reference design. */
function Note({ text }: { text: string }) {
  return (
    <div className="note">
      <p className="note-text">{text}</p>
    </div>
  );
}

const KEYFRAMES = `
/* the game's dusk sky, with a few drifting pixel hearts, instead of flat pink */
.letter-veil {
  background:
    radial-gradient(120% 90% at 50% 8%, rgba(255,214,240,.22), transparent 60%),
    linear-gradient(180deg, #2a1746 0%, #55306e 46%, #a8628c 100%);
}
.letter-veil::after {
  content: "";
  position: absolute; inset: 0; pointer-events: none;
  background-image:
    radial-gradient(3px 3px at 12% 22%, rgba(255,255,255,.5), transparent),
    radial-gradient(3px 3px at 78% 16%, rgba(255,255,255,.38), transparent),
    radial-gradient(3px 3px at 34% 74%, rgba(255,255,255,.32), transparent),
    radial-gradient(3px 3px at 88% 62%, rgba(255,255,255,.4), transparent);
}

.env { animation: envIn .8s ease both; }
.env-stage {
  position: relative; width: min(88vw, 384px); aspect-ratio: 96/64; margin: 0 auto;
}
.env-top, .env-bottom {
  position: absolute; left: 0; top: 0; width: 100%; height: 100%;
  z-index: 1;
  transition: transform 1.6s cubic-bezier(.34,.9,.36,1);
}
/* the flap lifts clear of the body; the body drops away beneath it */
.env-open .env-top    { transform: translateY(-104%); z-index: 2; }
.env-open .env-bottom { transform: translateY(74%); }

/* the note between them, framed with the torn pixel paper edge */
.env-paper {
  position: absolute; left: 9%; right: 9%; top: 6%; height: 84%;
  border: 12px solid transparent;
  border-image: url("/fly/letter/paper.png") 10 fill repeat;
  image-rendering: pixelated;
  display: grid; place-items: center; text-align: center;
  /* starts tucked down inside the envelope, hidden behind the flap */
  z-index: 3;
  transform: translateY(46%) scale(.9);
  opacity: 0;
  transition: transform 1.4s cubic-bezier(.3,.8,.3,1) .55s,
              opacity .5s ease .55s;
}
/* rises clear of the envelope, sitting above its paper AND its dark border */
.env-open .env-paper { transform: translateY(-14%) scale(1); opacity: 1; }
.env-paper-text {
  color: #2b2213; line-height: 1.7;
  font-family: var(--font-mono, monospace);
  font-size: clamp(0.7rem, 4vmin, 1.15rem);
}
.env-open .env-paper { opacity: 1; transform: none; }

@keyframes envIn { from { opacity: 0; transform: scale(.86) } to { opacity: 1; transform: none } }
.note-wrap { position: relative; padding-top: 6%; }
.note-heart {
  position: absolute; left: 50%; top: 0; width: 22%; max-width: 92px;
  transform: translate(-50%, -46%);
  z-index: 0; pointer-events: none;
}
.note { position: relative; z-index: 1; animation: noteIn 1s ease both; }
@keyframes noteIn { from { opacity: 0; transform: translateY(30px) scale(.95) } to { opacity: 1; transform: none } }

.note { animation: noteIn .9s ease both; }
@keyframes noteIn { from { opacity: 0; transform: translateY(26px) scale(.96) } to { opacity: 1; transform: none } }

.note {
  background: #e0cca6;
  border: 18px solid transparent;
  border-image: url("/fly/letter/paper.png") 10 fill repeat;
  image-rendering: pixelated;
  padding: 1rem 1.1rem;
  /* the same stepped outline the rest of the game's panels use */
  box-shadow:
    0 -5px 0 0 var(--gold), 0 5px 0 0 var(--gold),
    -5px 0 0 0 var(--gold), 5px 0 0 0 var(--gold),
    0 0 0 5px var(--ink-deep);
}
.note-text {
  margin: 0; color: #2b2213; line-height: 1.9;
  font-family: var(--font-mono, monospace);
  /* vmin, not vw: on a tall phone a vw-based size came out tiny */
  font-size: clamp(0.62rem, 2.9vmin, 0.9rem);
}
/* the note drifts gently up and down, as in the reference */
.note-float { animation: noteFloat 3.6s ease-in-out infinite; }
@keyframes noteFloat { 0%,100% { transform: translateY(-6px) } 50% { transform: translateY(6px) } }
`;
