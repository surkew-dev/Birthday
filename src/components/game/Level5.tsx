import { useEffect, useRef, useState } from "react";
import { BlinkingStars, DriftingClouds, ErbilCitadel, FloatingHearts, PiraDelal } from "@/components/pixel/Scenery";
import { Girl, PixelButton, ProgressHearts, Screen, SpeechBubble } from "@/components/game/ui";
import { sfx } from "@/lib/useSound";

// ─────────────────────────────────────────────────────────────────────────────
// LEVEL 5 — "Shield Her Heart"
//
// Full-viewport layout:
//   TOP SCENERY  ─ 22vh  (Zakho Pira Delal + night sky — slim, just for mood)
//   LANE AREA    ─ 56vh  (items fall from very top of this zone to bottom)
//   CHAR ZONE    ─ 22vh  (boy-shield stands at base of lanes, girl behind)
//
// • Items spawn at y=0 of the lane area and fall to y=100
// • Shield intercept row: y ≈ 78 (boy's shield is inside lane area)
// • Blocked items explode AT the shield row — crash anim, gone instantly
// • Allowed items continue past shield row and reach girl at y ≈ 96
// • 70% blocked / 30% allowed spawns
// ─────────────────────────────────────────────────────────────────────────────

const BLOCKED_ITEMS = ["💔", "🥷🏿", "🪳", "🦗", "🐒", "☄️", "🚬", "💣", "🗡️", "🤡", "🇮🇶", "🇹🇷"];
const ALLOWED_ITEMS = ["😹", "💝", "💵", "💐", "🦋", "👗", "🍫", "☕", "🎉", "🎁", "🧳", "🕋"];

const GOAL_FILLS    = 15;     // need 15 allowed items — more to fill her joy
const BLOCKED_RATIO = 0.70;   // 70% of spawns are blocked
const SPAWN_BASE    = 1800;   // ms between spawns
const SPAWN_MIN     = 850;    // never faster than this
const FALL_SPEED    = 9;      // slower fall — longer air-to-ground journey
const SPEED_RAMP    = 0.06;   // very gentle speed ramp

// Layout — scenery thin, lanes very tall for long fall distance
const SCENE_TOP    = 10; // vh  — slim top strip
const LANES_HEIGHT = 68; // vh  — tall fall zone
const CHAR_ZONE    = 22; // vh

// Narrow lanes with wide gutters on both sides
const LANE_LEFT  = ["14%", "41%", "68%"];
const LANE_WIDTH = "18%";

// Shield intercept row — as % of lane height
const SHIELD_Y = 76;
// Girl row — as % of lane height
const GIRL_Y   = 95;

// ── Crash particle type ─────────────────────────────────────────────────────
type CrashParticle = {
  id: number;
  laneIdx: number;
  y: number;         // % inside lane area where crash occurred
  emoji: string;     // the original blocked emoji
  tick: number;      // 0→1 animation progress
};

type Spark = {
  id: number;
  laneIdx: number;
  y: number;
  type: "collect";
};

type FallingItem = {
  id: number;
  lane: number;
  y: number;         // % inside lane area (0 = top, 100 = bottom)
  emoji: string;
  isBlocked: boolean;
  state: "falling" | "crashed" | "collected" | "missed";
};

// ─────────────────────────────────────────────────────────────────────────────
export function Level5({ onComplete }: { onComplete: () => void }) {
  const [lane,      setLane]    = useState(1);
  const [items,     setItems]   = useState<FallingItem[]>([]);
  const [crashes,   setCrashes] = useState<CrashParticle[]>([]);
  const [sparks,    setSparks]  = useState<Spark[]>([]);
  const [joyFills,  setJoyFills] = useState(0);
  const [shieldHit, setShieldHit] = useState(false);
  const [won,       setWon]    = useState(false);
  const [spawned,   setSpawned] = useState(0);

  const idRef      = useRef(0);
  const frameRef   = useRef<number>(0);
  const lastRef    = useRef<number>(0);
  const spawnTimer = useRef(0);
  const crashTimer = useRef<Map<number, NodeJS.Timeout>>(new Map());

  // ── Guaranteed minimum-2 spawn pool ─────────────────────────────────────
  // Each emoji appears at least 2× before any repeats; blocked pool refills
  // when exhausted, allowed pool refills too.
  const buildPool = (arr: string[], minTimes: number) => {
    const pool: string[] = [];
    for (let i = 0; i < minTimes; i++) pool.push(...arr);
    // Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j]!, pool[i]!];
    }
    return pool;
  };
  const blockedPool = useRef<string[]>(buildPool(BLOCKED_ITEMS, 2));
  const allowedPool = useRef<string[]>(buildPool(ALLOWED_ITEMS, 2));

  const laneRef    = useRef(lane);
  const wonRef     = useRef(won);
  const joyRef     = useRef(joyFills);
  const spawnedRef = useRef(spawned);

  laneRef.current    = lane;
  wonRef.current     = won;
  joyRef.current     = joyFills;
  spawnedRef.current = spawned;

  // ── Game loop ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const loop = (ts: number) => {
      if (wonRef.current) return;
      const dt = Math.min(ts - (lastRef.current || ts), 50);
      lastRef.current = ts;

      // ── SPAWN ────────────────────────────────────────────────────────────
      const interval = Math.max(SPAWN_MIN, SPAWN_BASE - spawnedRef.current * 10);
      spawnTimer.current += dt;
      if (spawnTimer.current >= interval) {
        spawnTimer.current = 0;
        const isBlocked = Math.random() < BLOCKED_RATIO;
        // Draw from shuffled pool; refill with fresh shuffle when empty
        const poolRef = isBlocked ? blockedPool : allowedPool;
        const sourceArr = isBlocked ? BLOCKED_ITEMS : ALLOWED_ITEMS;
        if (poolRef.current.length === 0) {
          poolRef.current = buildPool(sourceArr, 2);
        }
        const emoji = poolRef.current.pop()!;
        const spawnLane = Math.floor(Math.random() * 3);
        setSpawned(s => s + 1);
        setItems(prev => [...prev, {
          id: idRef.current++,
          lane: spawnLane,
          y: -6,          // spawn above the lane so it slides in cleanly
          emoji,
          isBlocked,
          state: "falling",
        }]);
      }

      // ── MOVE ITEMS ───────────────────────────────────────────────────────
      setItems(prev => {
        const speed = FALL_SPEED + spawnedRef.current * SPEED_RAMP;
        const dy = (speed * dt) / 1000;
        const next: FallingItem[] = [];

        for (const item of prev) {
          // Already resolved — keep briefly for exit fade then drop
          if (item.state !== "falling") {
            if (item.y > 115) continue;
            next.push({ ...item, y: item.y + dy * 2.5 });
            continue;
          }

          const newY = item.y + dy;

          // ── SHIELD INTERCEPT ────────────────────────────────────────────
          if (newY >= SHIELD_Y && item.y < SHIELD_Y && item.lane === laneRef.current) {
            if (item.isBlocked) {
              // Explode at shield — trigger crash effect
              sfx.blip();
              setShieldHit(true);
              setTimeout(() => setShieldHit(false), 180);

              const crashId = idRef.current++;
              const particle: CrashParticle = {
                id: crashId,
                laneIdx: item.lane,
                y: SHIELD_Y,
                emoji: item.emoji,
                tick: 0,
              };
              setCrashes(prev => [...prev, particle]);

              // Animate crash over 600ms then remove
              const startTs = performance.now();
              const animate = () => {
                const elapsed = performance.now() - startTs;
                const t = Math.min(1, elapsed / 600);
                setCrashes(prev =>
                  t >= 1
                    ? prev.filter(c => c.id !== crashId)
                    : prev.map(c => c.id === crashId ? { ...c, tick: t } : c)
                );
                if (t < 1) requestAnimationFrame(animate);
              };
              requestAnimationFrame(animate);

              // Item is done — mark crashed and don't move further
              next.push({ ...item, y: SHIELD_Y, state: "crashed" });
              continue;
            }
            // Allowed — passes through shield, keep falling
          }

          // ── GIRL INTERCEPT ───────────────────────────────────────────────
          if (newY >= GIRL_Y && item.y < GIRL_Y) {
            if (!item.isBlocked) {
              sfx.blip();
              const sid = idRef.current++;
              setSparks(prev => [...prev, { id: sid, laneIdx: item.lane, y: GIRL_Y, type: "collect" }]);
              setTimeout(() => setSparks(prev => prev.filter(s => s.id !== sid)), 600);

              const newJoy = Math.min(GOAL_FILLS, joyRef.current + 1);
              joyRef.current = newJoy;
              setJoyFills(newJoy);
              if (newJoy >= GOAL_FILLS) {
                wonRef.current = true;
                sfx.win();
                setWon(true);
              }
              next.push({ ...item, y: GIRL_Y, state: "collected" });
              continue;
            }
            // Blocked item that got past boy (he's in another lane) — just vanish
            next.push({ ...item, y: newY, state: "missed" });
            continue;
          }

          next.push({ ...item, y: newY });
        }

        return next.filter(i => i.y < 116);
      });

      frameRef.current = requestAnimationFrame(loop);
    };
    frameRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frameRef.current);
      // eslint-disable-next-line react-hooks/exhaustive-deps
      crashTimer.current.forEach(t => clearTimeout(t));
    };
  }, []); // eslint-disable-line

  // ── Keyboard ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (wonRef.current) return;
      if (e.key === "ArrowLeft"  || e.key === "a") { sfx.slide(); setLane(l => Math.max(0, l - 1)); }
      if (e.key === "ArrowRight" || e.key === "d") { sfx.slide(); setLane(l => Math.min(2, l + 1)); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ── Touch swipe ───────────────────────────────────────────────────────────
  const touchRef = useRef<{ x: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchRef.current = { x: e.touches[0]!.clientX };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchRef.current) return;
    const dx = e.changedTouches[0]!.clientX - touchRef.current.x;
    touchRef.current = null;
    if (Math.abs(dx) < 18) return;
    sfx.slide();
    if (dx < 0) setLane(l => Math.max(0, l - 1));
    else        setLane(l => Math.min(2, l + 1));
  };

  const joyPct = Math.round((joyFills / GOAL_FILLS) * 100);

  return (
    <Screen sky="night" className="touch-none">
      <BlinkingStars count={55} bright />
      <DriftingClouds />
      <FloatingHearts count={5} />
      <ProgressHearts level={3} />

      {/* ══════════════════════════════════════════════════════════════════════
          TOP SCENERY — Pira Delal (Zakho) at night, slim strip for atmosphere
         ══════════════════════════════════════════════════════════════════════ */}
      <div
        className="pointer-events-none absolute left-0 right-0"
        style={{ top: 0, height: `${SCENE_TOP}vh`, overflow: "hidden" }}
      >
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(180deg,#06031a 0%,#120a30 60%,#1e1048 100%)",
        }} />
        <PiraDelal night lit />

        {/* HUD lives inside scenery to mirror Level2 */}
        <h1 style={{
          position: "absolute", top: 8, left: "50%", transform: "translateX(-50%)",
          fontFamily: "'Press Start 2P', monospace",
          fontSize: "min(1.6vw, 8px)", color: "var(--gold)",
          textShadow: "1px 1px 0 #1a0840", zIndex: 40, whiteSpace: "nowrap",
        }}>
          Shield Her Heart 🛡️
        </h1>

        {/* Joy progress bar — same position/style as Level2's progress bar */}
        <div style={{
          position: "absolute", bottom: 6, left: 12, right: 12, zIndex: 40,
          height: 5,
          background: "rgba(0,0,0,0.45)",
          border: "1px solid rgba(249,229,71,0.3)",
        }}>
          <div style={{
            height: "100%",
            width: `${joyPct}%`,
            background: "linear-gradient(90deg, var(--heart-soft), var(--heart))",
            transition: "width 0.35s ease",
          }} />
        </div>

        {/* Joy hearts row above bar */}
        <div style={{
          position: "absolute", bottom: 14, right: 12, zIndex: 40,
          display: "flex", gap: 3, alignItems: "center",
        }}>
          <span style={{
            fontFamily: "'Press Start 2P', monospace",
            fontSize: "min(1.3vw, 6px)", color: "var(--gold)",
          }}>[name]'s Joy</span>
          {Array.from({ length: GOAL_FILLS }, (_, i) => (
            <span key={i} style={{
              fontSize: "min(2.2vw, 11px)",
              fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif',
              opacity: i < joyFills ? 1 : 0.2,
              filter: i < joyFills ? "drop-shadow(0 0 3px var(--heart))" : undefined,
              transition: "opacity 0.2s",
            }}>💖</span>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          LANE AREA — full-height fall zone + character row fused at bottom
         ══════════════════════════════════════════════════════════════════════ */}
      {!won && (
        <div
          style={{
            position: "absolute",
            left: 0, right: 0,
            top: `${SCENE_TOP}vh`,
            height: `${LANES_HEIGHT + CHAR_ZONE}vh`,
            overflow: "hidden",
          }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* ── Background: dark for lanes, citadel glow at bottom ── */}
          <div style={{
            position: "absolute", inset: 0,
            background: `linear-gradient(180deg,
              #0c0824 0%,
              #110930 ${LANES_HEIGHT * 0.6}%,
              #1a0f42 ${LANES_HEIGHT}%,
              #0e0620 100%)`,
          }} />

          {/* Citadel as a background element in the lower char zone */}
          <div style={{
            position: "absolute",
            bottom: 0, left: 0, right: 0,
            height: `${CHAR_ZONE}vh`,
            overflow: "hidden",
            opacity: 0.55,
          }}>
            <ErbilCitadel night />
          </div>

          {/* ── Top kerb (top of fall zone) ── */}
          <div style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 5,
            background: "#f39c12", zIndex: 6,
          }} />

          {/* ── Bottom kerb (floor of char zone) ── */}
          <div style={{
            position: "absolute", bottom: 0, left: 0, right: 0, height: 5,
            background: "#f39c12", zIndex: 6,
          }} />

          {/* ── 3 lane column boxes — only over the LANE height, not char zone ── */}
          {[0, 1, 2].map(i => {
            const laneHeightPct = (LANES_HEIGHT / (LANES_HEIGHT + CHAR_ZONE)) * 100;
            return (
              <div key={i} style={{
                position: "absolute",
                left: LANE_LEFT[i],
                top: "0.5%",
                width: LANE_WIDTH,
                height: `${laneHeightPct - 1}%`,
                background: i === lane
                  ? "rgba(249,229,71,0.06)"
                  : "rgba(255,255,255,0.025)",
                border: i === lane
                  ? "2px solid rgba(249,229,71,0.5)"
                  : "2px solid rgba(255,255,255,0.1)",
                boxSizing: "border-box",
                zIndex: 3,
                transition: "border-color 0.08s, background 0.08s",
              }} />
            );
          })}

          {/* ── 2 vertical divider lines between columns ── */}
          {/* Between lane 0 (ends at 14+18=32%) and lane 1 (starts at 41%): mid = 36.5% */}
          {/* Between lane 1 (ends at 41+18=59%) and lane 2 (starts at 68%): mid = 63.5% */}
          {["36.5%", "63.5%"].map(left => (
            <div key={left} style={{
              position: "absolute",
              left,
              top: 0,
              height: `${(LANES_HEIGHT / (LANES_HEIGHT + CHAR_ZONE)) * 100}%`,
              width: 3,
              background: "linear-gradient(180deg,transparent 0%,#f39c12 5%,#f39c12 95%,transparent 100%)",
              zIndex: 5,
              opacity: 0.7,
            }} />
          ))}

          {/* ── Column labels ── */}
          {["I", "II", "III"].map((label, i) => (
            <div key={i} style={{
              position: "absolute",
              left: LANE_LEFT[i], width: LANE_WIDTH,
              top: 10, textAlign: "center",
              fontFamily: "'Press Start 2P', monospace",
              fontSize: "min(1.2vw, 6px)",
              color: i === lane ? "#f9e547" : "rgba(255,255,255,0.25)",
              zIndex: 7,
              letterSpacing: 2,
              transition: "color 0.1s",
            }}>{label}</div>
          ))}

          {/* ── Falling items ── */}
          {items.map(item => {
            const laneRatio = LANES_HEIGHT / (LANES_HEIGHT + CHAR_ZONE);
            // Crashed items freeze visually at SHIELD_Y, not wherever they were
            const displayY = item.state === "crashed" ? SHIELD_Y : item.y;
            const topPct = displayY * laneRatio;
            const isFalling = item.state === "falling";
            // Hide crashed items immediately (explosion takes over visually)
            // Hide collected/missed items too
            if (!isFalling) return null;
            return (
              <div key={item.id} style={{
                position: "absolute",
                left: LANE_LEFT[item.lane],
                width: LANE_WIDTH,
                top: `${topPct}%`,
                height: "6%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "min(5.5vw, 30px)",
                fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif',
                zIndex: 20,
                filter: item.isBlocked
                  ? "drop-shadow(0 0 5px rgba(255,60,0,0.8))"
                  : "drop-shadow(0 0 5px rgba(80,255,120,0.7))",
                pointerEvents: "none",
              }}>
                {item.emoji}
              </div>
            );
          })}

          {/* ── Crash particles — blocked emoji shatters exactly at the shield ── */}
          {crashes.map(c => {
            const t = c.tick;
            // Compute crash center in px:
            //   X = lane left% of viewport width + half lane width
            //   Y = SCENE_TOP vh + (SHIELD_Y/100 * LANES_HEIGHT) vh  → convert to px
            const laneLeftPct  = parseFloat(LANE_LEFT[c.laneIdx]!);
            const laneWidthPct = parseFloat(LANE_WIDTH);
            const cx = `${laneLeftPct + laneWidthPct / 2}vw`;
            // SHIELD_Y is % of lane height; lane starts at SCENE_TOP vh
            const cyVh = SCENE_TOP + (SHIELD_Y / 100) * LANES_HEIGHT;
            const fragments = [
              { dx: -40, dy: -30 }, { dx:  40, dy: -30 },
              { dx: -55, dy:   0 }, { dx:  55, dy:   0 },
              { dx: -30, dy:  30 }, { dx:  30, dy:  30 },
              { dx:   0, dy: -44 }, { dx:   0, dy:  34 },
            ];
            return (
              <div key={c.id} style={{ position: "fixed", inset: 0, zIndex: 60, pointerEvents: "none" }}>
                {/* Central 💥 flash at exact shield position */}
                <div style={{
                  position: "absolute",
                  left: cx,
                  top: `${cyVh}vh`,
                  transform: `translate(-50%, -50%) scale(${1 + t * 1.4})`,
                  fontSize: "min(9vw, 48px)",
                  fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif',
                  opacity: Math.max(0, 1 - t * 2.2),
                  transition: "none",
                }}>
                  💥
                </div>
                {/* Debris fragments */}
                {fragments.map((f, fi) => (
                  <div key={fi} style={{
                    position: "absolute",
                    left: cx,
                    top: `${cyVh}vh`,
                    fontSize: "min(3.5vw, 19px)",
                    fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif',
                    opacity: Math.max(0, 1 - t),
                    transform: `translate(calc(-50% + ${f.dx * t * 2.4}px), calc(-50% + ${f.dy * t * 2.4}px)) rotate(${t * 380}deg) scale(${Math.max(0, 1 - t * 0.65)})`,
                    transition: "none",
                    filter: "brightness(0.65) saturate(0.35)",
                  }}>
                    {c.emoji}
                  </div>
                ))}
              </div>
            );
          })}

          {/* ── Collect sparks ── */}
          {sparks.map(s => {
            const laneRatio = LANES_HEIGHT / (LANES_HEIGHT + CHAR_ZONE);
            const topPct = s.y * laneRatio;
            return (
              <div key={s.id} style={{
                position: "absolute",
                left: LANE_LEFT[s.laneIdx],
                width: LANE_WIDTH,
                top: `${topPct}%`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "min(6.5vw, 34px)",
                fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif',
                zIndex: 30,
                pointerEvents: "none",
                animation: "spark5 0.6s steps(4) forwards",
              }}>
                ✨
              </div>
            );
          })}

          {/* ── Shield character (boy-shield.png) in active lane ──
               Sits at the bottom of the lane area / top of char zone.
               Using the uploaded image directly. ── */}
          <div style={{
            position: "absolute",
            left: LANE_LEFT[lane],
            width: LANE_WIDTH,
            // Shield y = SHIELD_Y% of lane area, converted to combined zone %
            top: `${(SHIELD_Y / 100) * (LANES_HEIGHT / (LANES_HEIGHT + CHAR_ZONE)) * 100}%`,
            transform: "translateY(-18%)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            zIndex: 28,
            transition: "left 0.1s steps(3)",
            filter: shieldHit
              ? "drop-shadow(0 0 12px #ff4010) brightness(1.35)"
              : "drop-shadow(0 4px 8px rgba(0,0,0,0.7))",
          }}>
            <img
              src="/characters/boy-shield.png"
              alt="Kurdish hero with shield"
              style={{
                height: `min(${CHAR_ZONE * 0.85}vh, 110px)`,
                width: "auto",
                objectFit: "contain",
                imageRendering: "auto",
                animation: "bob 1.9s ease-in-out infinite",
              }}
            />
          </div>

          {/* ── Girl behind the hero, centred, in the char zone ── */}
          <div style={{
            position: "absolute",
            left: 0, right: 0,
            bottom: "6%",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            zIndex: 18,
            pointerEvents: "none",
          }}>
            <Girl style={{
              height: `min(${CHAR_ZONE * 0.8}vh, 130px)`,
              width: "auto",
            }} sparkle />
          </div>

          {/* ── Legend panel — left side ── */}
          <div style={{
            position: "absolute",
            left: 6,
            top: "2%",
            zIndex: 40,
            background: "var(--panel)",
            border: "2px solid rgba(249,229,71,0.25)",
            padding: "5px 7px",
            fontFamily: "'Press Start 2P', monospace",
            fontSize: "min(1.4vw, 6px)",
            color: "var(--panel-ink)",
            lineHeight: 2,
            boxShadow: "2px 2px 0 rgba(0,0,0,0.5)",
            maxWidth: "min(17vw, 84px)",
          }}>
            <div style={{ color: "#ff7070", marginBottom: 2 }}>⛔ BLOCK</div>
            <div style={{ letterSpacing: "0.04em", marginBottom: 5, lineHeight: 2.1 }}>
              {BLOCKED_ITEMS.map(e => <span key={e} style={{fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif'}}>{e}</span>)}
            </div>
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", margin: "3px 0" }} />
            <div style={{ color: "#80ffaa", marginBottom: 2 }}>✅ LET IN</div>
            <div style={{ letterSpacing: "0.04em", lineHeight: 2.1 }}>
              {ALLOWED_ITEMS.map(e => <span key={e} style={{fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif'}}>{e}</span>)}
            </div>
          </div>

          {/* ── Mobile ← → buttons ── */}
          <div style={{
            position: "absolute",
            right: 8, bottom: 28, zIndex: 40,
            display: "flex", gap: 6,
          }} className="sm:hidden">
            <PixelButton variant="ghost" onClick={() => { sfx.slide(); setLane(l => Math.max(0, l - 1)); }}>◀</PixelButton>
            <PixelButton variant="ghost" onClick={() => { sfx.slide(); setLane(l => Math.min(2, l + 1)); }}>▶</PixelButton>
          </div>

          {/* ── Controls hint ── */}
          <div style={{
            position: "absolute",
            bottom: 8, left: "50%", transform: "translateX(-50%)",
            zIndex: 40,
            fontFamily: "'Press Start 2P', monospace",
            fontSize: "min(1.3vw, 6px)",
            color: "var(--panel-ink)",
            whiteSpace: "nowrap",
          }}>
            ← → switch lane · block 🔴 · let in 🟢
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          WIN SCENE
         ══════════════════════════════════════════════════════════════════════ */}
      {won && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-5"
          style={{ zIndex: 50 }}
        >
          <div className="flex items-end justify-center gap-6">
            <img
              src="/characters/boy-shield.png"
              alt="Kurdish hero"
              style={{
                height: "min(30vh, 160px)",
                width: "auto",
                objectFit: "contain",
                imageRendering: "auto",
                animation: "bob 1.9s ease-in-out infinite",
              }}
            />
            <Girl style={{ height: "min(30vh, 160px)", width: "auto" }} sparkle />
          </div>
          <SpeechBubble>
            The world can throw whatever it wants my way, but as long as you have me, You're Safe. 🌟🛡️
          </SpeechBubble>
          <PixelButton onClick={onComplete}>Next ▸</PixelButton>
        </div>
      )}

      <style>{`
        @keyframes spark5 {
          0%   { transform: scale(0.3) rotate(0deg); opacity: 1; }
          50%  { transform: scale(1.9) rotate(180deg); opacity: 0.7; }
          100% { transform: scale(2.6) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </Screen>
  );
}
