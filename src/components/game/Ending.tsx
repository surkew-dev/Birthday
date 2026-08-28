import { useEffect, useRef, useState } from "react";
import { BlinkingStars, DriftingClouds, ErbilCitadel, FloatingHearts } from "@/components/pixel/Scenery";
import { Boy, Girl, PixelButton, Screen, SpeechBubble } from "@/components/game/ui";
import { sfx } from "@/lib/useSound";


const CONFETTI = Array.from({ length: 46 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: -(i * 0.33),
  dur: 5 + ((i * 3) % 6),
  color: ["var(--gold)", "var(--heart)", "var(--lavender)", "var(--rose)", "var(--tear)"][i % 5],
}));

const FIREWORKS = Array.from({ length: 9 }, (_, i) => ({
  left: 6 + ((i * 11) % 88),
  top: 5 + ((i * 17) % 40),
  delay: i * 0.42,
  color: ["var(--gold)", "var(--heart)", "var(--lavender)"][i % 3],
}));

// Funny messages shown above the runaway button on each tap (taps 1–5)
const RUNAWAY_TEXTS = [
  "No no no, you just started! 😤",
 "Can you please? 🏃",
  "The citadel took 5000 years to build… give the game 5 mins! 🏰",
  "Okay okay FINE… just kidding 😂 nope!",
  "Last chance to change your mind… 👀",
];

// After tap 6 — surrender message before restarting
const SURRENDER_TEXT = "ugh FINE. replaying… 😩💖";

export function Ending({
  onRestart,
  onFashion,
  giftPlayed = false,
}: {
  onRestart: () => void;
  onFashion: () => void;
  giftPlayed?: boolean;
}) {
  // Whether the gift button has been clicked (unlock Play Again)
  // useEffect syncs if parent re-renders with updated giftPlayed after fashion game
  const [giftDone, setGiftDone] = useState(giftPlayed);
  useEffect(() => { if (giftPlayed) setGiftDone(true); }, [giftPlayed]);

  // How many times Play Again has been tapped
  const [tapCount, setTapCount] = useState(0);

  // Current funny message (null = none showing)
  const [funnyMsg, setFunnyMsg] = useState<string | null>(null);
  const msgTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Button position (for running away)
  const [btnPos, setBtnPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const btnRef = useRef<HTMLDivElement>(null);

  // Surrendered = tap 6 reached
  const [surrendered, setSurrendered] = useState(false);

  // Clear message timer on unmount
  useEffect(() => () => { if (msgTimer.current) clearTimeout(msgTimer.current); }, []);

  const handleGift = () => {
    sfx.blip();
    setGiftDone(true);
    onFashion();
  };

  const handlePlayAgain = () => {
    if (surrendered) return; // already restarting

    const next = tapCount + 1;
    setTapCount(next);

    if (next >= 6) {
      // Final tap — surrender
      setSurrendered(true);
      setFunnyMsg(SURRENDER_TEXT);
      sfx.win();
      setTimeout(() => {
        onRestart();
      }, 1400);
      return;
    }

    // Taps 1–5: show message and run away
    sfx.blip();
    const msg = RUNAWAY_TEXTS[next - 1]!;
    setFunnyMsg(msg);
    if (msgTimer.current) clearTimeout(msgTimer.current);
    msgTimer.current = setTimeout(() => setFunnyMsg(null), 2200);

    // Nudge within a small safe zone around centre — never goes off screen
    // Each tap moves at most 120px in X and 80px in Y from centre
    const maxDx = 110;
    const maxDy = 70;
    const dx = (Math.random() < 0.5 ? -1 : 1) * (50 + Math.random() * maxDx);
    const dy = (Math.random() < 0.5 ? -1 : 1) * (30 + Math.random() * maxDy);
    // Clamp so button stays at least 20px inside viewport
    const bw = 150, bh = 44, pad = 20;
    const cx = window.innerWidth  / 2 - bw / 2;
    const cy = window.innerHeight / 2 - bh / 2;
    const newX = Math.max(pad, Math.min(window.innerWidth  - bw - pad, cx + dx));
    const newY = Math.max(pad, Math.min(window.innerHeight - bh - pad, cy + dy));
    setBtnPos({ x: newX, y: newY });
  };

  return (
    <Screen sky="golden">
      <BlinkingStars count={26} />
      <ErbilCitadel glow />
      <DriftingClouds />
      <FloatingHearts count={26} />

      {/* ── Confetti + fireworks ── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {CONFETTI.map((c, i) => (
          <span
            key={i}
            className="animate-confetti absolute top-[-16px] h-3 w-[6px]"
            style={{
              left: `${c.left}%`,
              background: c.color,
              animationDelay: `${c.delay}s`,
              animationDuration: `${c.dur}s`,
            }}
          />
        ))}
        {FIREWORKS.map((f, i) => (
          <span
            key={`f${i}`}
            className="animate-firework absolute h-2 w-2"
            style={{
              left: `${f.left}%`,
              top: `${f.top}%`,
              background: f.color,
              animationDelay: `${f.delay}s`,
            }}
          />
        ))}
      </div>

      {/* ── The painting, hung behind them in a gold frame ──────────────────
          Sits under the characters (z-0) so they stand in front of it, and is
          dimmed slightly so the pixel figures stay readable against it. */}
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
        <div
          className="relative"
          style={{
            height: "min(74vh, 92vw)",
            aspectRatio: "520 / 924",
            marginTop: "-4vh",
          }}
        >
          {/* outer gold frame */}
          <div
            className="absolute -inset-[10px] sm:-inset-[14px]"
            style={{
              background: "linear-gradient(160deg,#f0cf87,#b98c3c 45%,#f6e0a4 60%,#8f6a28)",
              boxShadow: "0 10px 0 rgba(0,0,0,.35), inset 0 0 0 3px rgba(255,255,255,.25)",
            }}
          />
          {/* inner shadow line */}
          <div className="absolute -inset-[2px]" style={{ background: "#2a1a12" }} />
          <img
            src="/kiss-painting.png"
            alt=""
            draggable={false}
            className="pixelated absolute inset-0 h-full w-full object-cover"
            style={{ opacity: 0.72 }}
          />
          {/* a soft vignette so the characters read against the canvas */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(24,12,34,.35) 0%, rgba(24,12,34,.28) 45%, rgba(24,12,34,.72) 100%)",
            }}
          />
        </div>
      </div>

      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 px-3">
        <SpeechBubble>Enjoy your birthday!!!!</SpeechBubble>

        {/* Characters */}
        <div className="flex items-end justify-center gap-0 sm:gap-1">
          <div className="relative">
            <Boy className="h-[26vh] w-auto max-w-[40vw] object-contain sm:h-[30vh]" />
            {/* rose */}
            <svg
              viewBox="0 0 6 8"
              className="pixelated absolute right-[-4px] top-[52%] z-[2] h-[4.2vh] sm:h-[5vh]"
              shapeRendering="crispEdges"
            >
              <rect x={2} y={3} width={1} height={5} fill="#2c7a3f" />
              <rect x={1} y={1} width={3} height={2} fill="var(--rose)" />
              <rect x={2} y={0} width={2} height={1} fill="var(--heart)" />
              <rect x={3} y={4} width={2} height={1} fill="#2c7a3f" />
            </svg>
          </div>
          <Girl className="h-[25vh] w-auto max-w-[40vw] object-contain sm:h-[28vh]" sparkle />
        </div>

        <p
          className="text-center text-[0.5rem] leading-[2] text-[var(--gold)] sm:text-[0.68rem]"
          style={{ fontFamily: "'Press Start 2P', monospace" }}
        >
          From Kurdistan, with all my love 🌹
        </p>

        {/* ── Button row ── */}
        <div className="flex flex-col items-center gap-2">
          {/* One More Gift — always visible; greyed out after played */}
          <PixelButton
            variant="gold"
            onClick={giftDone ? undefined : handleGift}
            className={giftDone ? "opacity-40 cursor-not-allowed" : ""}
          >
            🎀 {giftDone ? "Gift Opened ✓" : "One More Gift"}
          </PixelButton>

          {/* Play Again — visible ALWAYS (even before gift), hidden only while running */}
          {tapCount === 0 && !surrendered && (
            <PixelButton onClick={handlePlayAgain}>
              Play Again ↩
            </PixelButton>
          )}
        </div>

        {/* ── Runaway button — floats freely after first tap ── */}
        {tapCount > 0 && !surrendered && (
          <div
            style={{
              position: "fixed",
              left: btnPos.x,
              top: btnPos.y,
              zIndex: 55,
              transition: "left 0.18s steps(4), top 0.18s steps(4)",
            }}
          >
            <PixelButton onClick={handlePlayAgain}>
              Play Again ↩
            </PixelButton>
          </div>
        )}

        {/* ── Surrender button — centred, after 6 taps ── */}
        {surrendered && (
          <div style={{ position: "fixed", bottom: "22%", left: "50%", transform: "translateX(-50%)", zIndex: 55 }}>
            <PixelButton onClick={() => {}}>
              Fine… ↩
            </PixelButton>
          </div>
        )}

        {/* ── Funny message bubble ── */}
        {funnyMsg && (
          <div
            style={{
              position: "fixed",
              bottom: "18%",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 60,
              background: "var(--panel)",
              border: "2px solid var(--gold)",
              padding: "8px 14px",
              fontFamily: "'Press Start 2P', monospace",
              fontSize: "min(1.6vw, 8px)",
              color: "var(--gold)",
              textAlign: "center",
              maxWidth: "min(80vw, 420px)",
              lineHeight: 1.9,
              boxShadow: "3px 3px 0 rgba(0,0,0,0.5)",
              animation: "msgPop 0.2s steps(2) forwards",
            }}
          >
            {funnyMsg}
          </div>
        )}

        {/* ── Tap counter dots (only shown after gift is done and before surrender) ── */}
        {!surrendered && tapCount > 0 && (
          <div
            style={{
              display: "flex",
              gap: 6,
              alignItems: "center",
              marginTop: 4,
            }}
          >
            {Array.from({ length: 5 }, (_, i) => (
              <div
                key={i}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: i < tapCount ? "var(--heart)" : "rgba(255,255,255,0.2)",
                  border: "1px solid var(--gold)",
                  transition: "background 0.2s",
                }}
              />
            ))}
            <span
              style={{
                fontFamily: "'Press Start 2P', monospace",
                fontSize: "min(1.2vw, 6px)",
                color: "var(--panel-ink)",
                marginLeft: 4,
              }}
            >
              {5 - tapCount} more…
            </span>
          </div>
        )}
      </div>

      <style>{`
        @keyframes msgPop {
          0%   { transform: translateX(-50%) scale(0.7); opacity: 0; }
          100% { transform: translateX(-50%) scale(1);   opacity: 1; }
        }
      `}</style>
    </Screen>
  );
}
