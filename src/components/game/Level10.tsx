/**
 * Level 10 — Birthday Cake Studio.
 *
 * The uploaded pixel-cake game, merged in as a level rather than its own page.
 * Two things had to change for it to live here:
 *   · its components sat in src/components/pixel/, which this project already
 *     uses for the Kurdish levels, so they moved to src/components/cake/;
 *   · its route wrapper is gone — it is a component taking onComplete, so the
 *     stage router can move on when the wish is made.
 * Its stylesheet needed no scoping: every token is --px- prefixed and every
 * class is .pixel-*, and none of them collide with this project's theme.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BASES,
  SHAPES,
  DECOS,
  FROSTINGS,
  PixelCake,
  TOPPERS,
  type BaseId,
  type ShapeId,
  type CakeConfig,
  type Candle,
  type DecoId,
  type FrostingId,
  type Placed,
  type TopperId,
} from "@/components/cake/PixelCake";
import { PixelSky } from "@/components/cake/PixelSky";
import { PixelButton, PixelChip, PixelPanel } from "@/components/cake/CakeUI";
import { blip, fanfare, startMelody, stopMelody } from "@/lib/retro-audio";

type Phase = "decorate" | "result" | "room" | "cinematic" | "reveal";

const STEPS = ["Cake Base", "Frosting", "Decorations", "Candles", "Final Touch"];

/** She turns 22, so the cake can carry that many. */
const MAX_CANDLES = 21;

/**
 * Lay n candles out across the top of the cake. Past eight they wrap onto a
 * second and third row, so 22 still fit without piling on top of each other.
 */
function layoutCandles(n: number, shape: ShapeId = "classic"): Candle[] {
  const count = Math.max(0, Math.min(MAX_CANDLES, n));
  if (count === 0) return [];

  /**
   * Fill the top tier, spill down to the next, then the next. If every tier
   * already has a row, start a second row on each rather than stacking above
   * the cake — a smaller cake (the heart, the two-tier) has less room, and
   * the leftovers were ending up floating in mid-air.
   */
  // CandleSprite draws its base assuming a tier top at y = 26, so offsets are
  // measured from THAT, not from the first tier. Measuring from the first tier
  // left the heart and two-tier cakes with candles floating above them, because
  // their top tier sits lower than 26.
  const CANDLE_BASE_Y = 26;
  const tiers = SHAPES[shape]?.tiers ?? SHAPES.classic.tiers;
  const out: Candle[] = [];
  let placed = 0;

  for (let row = 0; row < 3 && placed < count; row++) {
    for (let t = 0; t < tiers.length && placed < count; t++) {
      const tier = tiers[t]!;
      const inset = 5 + row * 4;                 // back rows sit narrower
      const a = tier.x + inset, b = tier.x + tier.w - inset;
      if (b - a < 8) continue;
      const capacity = Math.max(1, Math.floor((b - a) / 6));
      const take = Math.min(capacity, count - placed);
      const dy = tier.y - CANDLE_BASE_Y - row * 7;   // stand on THIS tier
      for (let i = 0; i < take; i++) {
        const f = take === 1 ? 0.5 : i / (take - 1);
        out.push({ id: 900 + placed, x: Math.round(a + f * (b - a)), y: dy });
        placed++;
      }
    }
  }
  return out;
}

const MESSAGE_LINES = [
  "Happy Birthday.",
  "Every candle here is a wish I keep for you.",
  "You make ordinary days feel like festivals,",
  "and quiet moments feel like home.",
  "Thank you for your warmth, your laughter,",
  "and for the way you make everything softer.",
  "This little pixel world exists only to say:",
  "you are deeply, endlessly loved. 💖",
];

function useSparkles() {
  const [sparks, setSparks] = useState<{ id: number; x: number; y: number }[]>([]);
  const idRef = useRef(0);
  const add = useCallback((x: number, y: number) => {
    const id = ++idRef.current;
    setSparks((s) => [...s, { id, x, y }]);
    window.setTimeout(() => setSparks((s) => s.filter((p) => p.id !== id)), 750);
  }, []);
  const layer = (
    <>
      {sparks.map((s) => (
        <span key={s.id} className="pixel-sparkle-burst" style={{ left: s.x, top: s.y }} aria-hidden>
          {Array.from({ length: 8 }).map((_, i) => (
            <i key={i} style={{ transform: `rotate(${i * 45}deg) translateY(-16px)` }} />
          ))}
        </span>
      ))}
    </>
  );
  return { add, layer };
}

export function Level10({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<Phase>("decorate");
  const [step, setStep] = useState(0);
  const [config, setConfig] = useState<CakeConfig>({
    shape: "classic",
    base: "vanilla",
    frosting: "cream",
    decorations: [],
    candles: [],
    topper: null,
  });
  const [activeDeco, setActiveDeco] = useState<DecoId>("flower");
  const idRef = useRef(1);
  const { add: sparkle, layer: sparkLayer } = useSparkles();

  const set = <K extends keyof CakeConfig>(k: K, v: CakeConfig[K]) => setConfig((c) => ({ ...c, [k]: v }));

  const onCakeClick = (x: number, y: number, ev?: React.MouseEvent) => {
    if (phase !== "decorate") return;
    if (step === 2) {
      if (y < 24 || y > 96) return;
      setConfig((c) => ({
        ...c,
        decorations: [...c.decorations, { id: idRef.current++, x, y, type: activeDeco } as Placed],
      }));
      blip(880, 0.07);
    } else if (step === 3) {
      if (config.candles.length >= MAX_CANDLES) return;
      const cx = Math.min(78, Math.max(42, x));
      setConfig((c) => ({ ...c, candles: [...c.candles, { id: idRef.current++, x: cx } as Candle] }));
      blip(660, 0.08);

    } else return;
    if (ev) sparkle(ev.clientX, ev.clientY);
  };

  const canNext = step !== 4 || config.topper !== null;

  return (
    <main className="pixel-root relative h-screen w-screen overflow-hidden select-none">
      <PixelSky night={phase === "cinematic" || phase === "reveal"} />
      {sparkLayer}
      {phase === "decorate" && (
        <DecorateScene
          step={step}
          setStep={setStep}
          config={config}
          set={set}
          activeDeco={activeDeco}
          setActiveDeco={setActiveDeco}
          onCakeClick={onCakeClick}
          canNext={canNext}
          onFinish={() => {
            fanfare();
            setPhase("result");
          }}
          sparkle={sparkle}
        />
      )}
      {phase === "result" && <ResultScene config={config} onNext={() => setPhase("room")} />}
      {(phase === "room" || phase === "cinematic" || phase === "reveal") && (
        <RoomScene phase={phase} setPhase={setPhase} config={config} onComplete={onComplete} />
      )}
    </main>
  );
}

/* ---------------- Decorating ---------------- */

function DecorateScene({
  step,
  setStep,
  config,
  set,
  activeDeco,
  setActiveDeco,
  onCakeClick,
  canNext,
  onFinish,
  sparkle,
}: {
  step: number;
  setStep: (n: number) => void;
  config: CakeConfig;
  set: <K extends keyof CakeConfig>(k: K, v: CakeConfig[K]) => void;
  activeDeco: DecoId;
  setActiveDeco: (d: DecoId) => void;
  onCakeClick: (x: number, y: number, e?: React.MouseEvent) => void;
  canNext: boolean;
  onFinish: () => void;
  sparkle: (x: number, y: number) => void;
}) {
  const hint = [
    "Pick the flavour hiding inside 🍰",
    "Pick a frosting — it updates instantly 🎨",
    "Choose an item, then click the cake to place it 🌸",
    "Click the cake top to add candles 🕯️",
    "One last elegant touch 🎀",
  ][step];

  return (
    <div className="relative z-10 flex h-full flex-col px-3 py-1 md:px-5">
      <header className="text-center">
        <h1 className="pixel-title" style={{ fontSize: "clamp(11px,2.2vw,20px)", lineHeight: 1.2 }}>🎂 Birthday Cake Studio</h1>
        <p className="pixel-sub" style={{ fontSize: 6 }}>Create your perfect birthday cake ✨</p>
      </header>

      <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
        {STEPS.map((s, i) => (
          <button
            key={s}
            type="button"
            onClick={() => i <= step && setStep(i)}
            className={`pixel-step ${i === step ? "is-current" : i < step ? "is-done" : ""}`}
          >
            {i + 1}. {s}
          </button>
        ))}
      </div>

      {/* Cake area — takes all remaining space above the panel.
          On desktop it gives up the right third so the panel can sit there. */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center py-1 md:pr-[26rem]">
        <div className="px-cake-idle h-full max-h-[44vh] md:max-h-[62vh]">
          <PixelCake
            config={config}
            className="h-full w-auto"
            placing={step === 2 || step === 3}
            onPlace={(x, y, e) => onCakeClick(x, y, e)}
          />
        </div>
      </div>

      {/* Step panel.
          Mobile: unchanged — a fixed-height block stacked below the cake.
          Desktop: pulled out of the flow and parked on the middle right, the
          way it used to sit, with room to breathe vertically. */}
      <div className="shrink-0 md:absolute md:right-6 md:top-1/2 md:z-20 md:w-[23rem] md:-translate-y-1/2">
        <PixelPanel
          title={`STEP ${step + 1} — ${(STEPS[step] ?? "").toUpperCase()}`}
          className="max-h-[28vh] overflow-y-auto px-scroll-hide md:max-h-[64vh]"
        >
          <p className="pixel-sub mb-1 leading-relaxed" style={{ fontSize: 7 }}>
            {hint}
          </p>

          {step === 0 && (
            <>
              {/* pick the cake's SHAPE first — it changes the silhouette and,
                  with it, how many candles each tier can hold */}
              <p className="pixel-sub mb-1" style={{ fontSize: 6, color: "var(--px-gold)" }}>
                Shape
              </p>
              <div className="mb-1 grid grid-cols-3 gap-1">
                {(Object.keys(SHAPES) as ShapeId[]).map((k) => (
                  <PixelChip
                    key={k}
                    active={config.shape === k}
                    onClick={() => {
                      set("shape", k);
                      set("candles", layoutCandles(config.candles.length, k));
                      blip(680, 0.07);
                    }}
                  >
                    {SHAPES[k].label}
                  </PixelChip>
                ))}
              </div>
              <p className="pixel-sub mb-1" style={{ fontSize: 6, color: "var(--px-gold)" }}>
                Flavour
              </p>
            <div className="grid grid-cols-3 gap-1">
              {(Object.keys(BASES) as BaseId[]).map((k) => (
                <PixelChip
                  key={k}
                  active={config.base === k}
                  onClick={() => {
                    set("base", k);
                    blip(720, 0.07);
                  }}
                >
                  {BASES[k].label}
                  <span
                    className="mt-1 block h-2 w-full border"
                    style={{ background: BASES[k].sponge, borderColor: BASES[k].spongeDark }}
                  />
                </PixelChip>
              ))}
            </div>
            </>
          )}

          {step === 1 && (
            <div className="grid grid-cols-2 gap-1">
              {(Object.keys(FROSTINGS) as FrostingId[]).map((k) => (
                <PixelChip
                  key={k}
                  active={config.frosting === k}
                  onClick={(() => {
                    set("frosting", k);
                    blip(980, 0.06);
                  }) as () => void}
                >
                  {FROSTINGS[k].label}
                  <span
                    className="mt-1 block h-2 w-full border border-[color:var(--px-ink)]"
                    style={{ background: `linear-gradient(${FROSTINGS[k].light}, ${FROSTINGS[k].mid})` }}
                  />
                </PixelChip>
              ))}
            </div>
          )}

          {step === 2 && (
            <>
              <div className="grid grid-cols-4 gap-1">
                {(Object.keys(DECOS) as DecoId[]).map((k) => (
                  <PixelChip key={k} active={activeDeco === k} onClick={() => setActiveDeco(k)}>
                    <svg viewBox="0 0 6 6" className="mx-auto mb-0.5 h-2.5 w-2.5" shapeRendering="crispEdges">
                      <g transform="translate(3 3)">
                        <DecoPreview type={k} />
                      </g>
                    </svg>
                    {DECOS[k]}
                  </PixelChip>
                ))}
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="pixel-sub" style={{ fontSize: 7 }}>
                  Placed: {config.decorations.length}
                </span>
                <PixelButton
                  variant="ghost"
                  onClick={() => set("decorations", [])}
                  className="!px-3 !py-2 !text-[8px]"
                >
                  Clear
                </PixelButton>
              </div>
            </>
          )}

          {step === 3 && (
            <div className="space-y-1">
              <p className="pixel-sub" style={{ fontSize: 7 }}>
                Candles: {config.candles.length} / {MAX_CANDLES}
              </p>
              {/* Set the number directly rather than only clicking one at a
                  time — 22 taps is a lot of clicking. They are laid out in
                  rows across the cake top so they never overlap. */}
              <div className="flex flex-wrap items-center gap-2">
                <PixelButton
                  variant="ghost"
                  className="!px-3 !py-2 !text-[8px]"
                  onClick={() => { set("candles", layoutCandles(config.candles.length - 1, config.shape)); blip(620, 0.06); }}
                >
                  −
                </PixelButton>
                <span className="pixel-sub" style={{ fontSize: 10, color: "var(--px-gold)", minWidth: 28, textAlign: "center" }}>
                  {config.candles.length}
                </span>
                <PixelButton
                  variant="ghost"
                  className="!px-3 !py-2 !text-[8px]"
                  onClick={() => { set("candles", layoutCandles(config.candles.length + 1, config.shape)); blip(820, 0.06); }}
                >
                  +
                </PixelButton>
                <PixelButton
                  variant="gold"
                  className="!px-3 !py-2 !text-[8px]"
                  onClick={() => { set("candles", layoutCandles(21, config.shape)); blip(900, 0.1); }}
                >
                  Make it 21🎂
                </PixelButton>
                <PixelButton variant="ghost" className="!px-3 !py-2 !text-[8px]" onClick={() => set("candles", [])}>
                  Clear
                </PixelButton>
              </div>
              {config.candles.length > 0 && (
                <p className="px-fade-in pixel-sub" style={{ fontSize: 7, color: "var(--px-gold)" }}>
                  ✧ The cake is almost complete ✧
                </p>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-2 gap-1">
              {(Object.keys(TOPPERS) as TopperId[]).map((k) => (
                <PixelChip
                  key={k}
                  active={config.topper === k}
                  onClick={() => {
                    set("topper", k);
                    blip(1040, 0.08);
                  }}
                >
                  {/* Stick-on-top preview so the user knows it will poke above candles */}
                  <TopperStickPreview id={k} />
                  {TOPPERS[k]}
                </PixelChip>
              ))}
            </div>
          )}
        </PixelPanel>
      </div>

      <footer className="flex shrink-0 items-center justify-center gap-3 py-1">
        <PixelButton variant="ghost" disabled={step === 0} onClick={() => setStep(Math.max(0, step - 1))}>
          ◀ Back
        </PixelButton>
        {step < 4 ? (
          <PixelButton onClick={() => setStep(step + 1)}>Next ▶</PixelButton>
        ) : (
          <PixelButton
            variant="gold"
            disabled={!canNext}
            onClick={(() => {
              onFinish();
              sparkle(window.innerWidth / 2, window.innerHeight / 2);
            }) as () => void}
          >
            ✨ FINISH CAKE ✨
          </PixelButton>
        )}
      </footer>
    </div>
  );
}

function DecoPreview({ type }: { type: DecoId }) {
  const colors: Record<DecoId, string> = {
    flower: "#ffd7e6", berry: "#c0344f", pearl: "#f4e7c8",
    bow: "#f28fb4", heart: "#ff6f9c", piping: "#fffaf0",
    star: "#ffd76b", sprinkle: "#ff8fb1", butterfly: "#c9a4f5",
    candy: "#ff6f8e", leaf: "#7fbf6a", gem: "#5fc8ef",
  };
  return (
    <>
      <rect x={-3} y={-1} width={6} height={2} fill={colors[type]} />
      <rect x={-1} y={-3} width={2} height={6} fill={colors[type]} />
    </>
  );
}

/* Tiny pixel-art stick topper preview shown in the Final Touch grid chips.
   Each topper is drawn as a coloured ornament on a white stick so the user
   can see that it will rise above the candles. */
function TopperStickPreview({ id }: { id: TopperId }) {
  // One accent colour per topper type
  const col: Record<TopperId, string> = {
    crown:     "#ffd76b",   // gold crown
    bow:       "#f28fb4",   // pink bow
    heart:     "#ff6f9c",   // hot pink heart
    flower:    "#ffd7e6",   // blush flower
    message:   "#ffd76b",   // gold "Happy Birthday" banner
    star:      "#ffd76b",   // gold star
    butterfly: "#c9a4f5",   // lavender butterfly
    candles22: "#5fc8ef",   // sky-blue number
    sparkler:  "#fffac0",   // cream sparkler
    rose:      "#c0344f",   // red rose
  };
  const c = col[id] ?? "#ffd76b";

  return (
    // 14×18 viewBox: top 10 rows = ornament, bottom 8 rows = stick
    <svg viewBox="0 0 14 18" className="mx-auto mb-0.5 h-5 w-4" shapeRendering="crispEdges">
      {/* ornament body – simple 2-pixel cross shape */}
      <rect x={5}  y={0}  width={4} height={2} fill={c} />
      <rect x={3}  y={2}  width={8} height={4} fill={c} />
      <rect x={5}  y={6}  width={4} height={2} fill={c} />
      {/* shine pixel */}
      <rect x={4}  y={3}  width={1} height={1} fill="#fff" opacity={0.55} />
      {/* stick – white/cream, 2 px wide, centred */}
      <rect x={6}  y={8}  width={2} height={10} fill="#f5f0e8" />
      <rect x={6}  y={8}  width={1} height={10} fill="#fff"    opacity={0.4} />
    </svg>
  );
}

/* ---------------- Result ---------------- */

function ResultScene({ config, onNext }: { config: CakeConfig; onNext: () => void }) {
  return (
    <div className="relative z-10 flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="px-fade-in">
        <p className="pixel-title" style={{ fontSize: "clamp(18px,3vw,32px)" }}>
          ⭐⭐⭐⭐⭐
        </p>
        <p className="pixel-title mt-2">5 / 5 — Perfect!</p>
      </div>
      <div className="px-present h-[34vh]">
        <PixelCake config={config} glow className="h-full w-auto" />
      </div>
      <PixelPanel className="max-w-xl px-fade-in">
        <p className="pixel-sub leading-loose" style={{ fontSize: 9 }}>
          "Of course it's perfect — you made it. Your creativity and taste make everything uniquely yours. 🎂✨"
        </p>
      </PixelPanel>
      <PixelButton variant="gold" onClick={onNext}>
        🎉 BRING THE CAKE TO THE PARTY
      </PixelButton>
    </div>
  );
}

/* ---------------- Room + cinematic ---------------- */

function RoomScene({
  phase,
  setPhase,
  config,
  onComplete,
}: {
  phase: Phase;
  setPhase: (p: Phase) => void;
  config: CakeConfig;
  onComplete: () => void;
}) {
  const [walked, setWalked] = useState(false);
  const [lit, setLit] = useState(false);
  const [wished, setWished] = useState(false);
  const [lines, setLines] = useState(0);

  useEffect(() => {
    if (phase !== "room") return;
    const t1 = window.setTimeout(() => setWalked(true), 120);
    const t2 = window.setTimeout(() => setPhase("cinematic"), 3400);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [phase, setPhase]);

  useEffect(() => {
    if (phase !== "cinematic") return;
    startMelody();
    const t = window.setTimeout(() => setLit(true), 1400);
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => () => stopMelody(), []);

  useEffect(() => {
    if (!wished) return;
    fanfare();
    const timers = MESSAGE_LINES.map((_, i) => window.setTimeout(() => setLines(i + 1), 700 + i * 900));
    return () => timers.forEach(window.clearTimeout);
  }, [wished]);

  const confetti = useMemo(
    () =>
      Array.from({ length: 60 }).map((_, i) => ({
        left: (i * 37) % 100,
        delay: (i % 12) * 0.3,
        dur: 3 + (i % 5),
        color: ["#ff6f9c", "#f6c453", "#c6b6f2", "#fff6e2", "#b0dda2"][i % 5],
      })),
    [],
  );

  const dark = phase === "cinematic" || phase === "reveal";

  return (
    <div className="relative z-10 h-full w-full overflow-hidden">
      {/* room decor */}
      <div
        className="absolute inset-0 transition-opacity duration-[2500ms]"
        style={{ opacity: dark ? 0.22 : 1 }}
        aria-hidden
      >
        {/* fairy lights */}
        <div className="absolute left-0 right-0 top-0 flex justify-around">
          {Array.from({ length: 22 }).map((_, i) => (
            <span
              key={i}
              className="pixel-star"
              style={{
                position: "relative",
                width: 8,
                height: 8,
                background: ["#ffd36b", "#ff9ec4", "#c6b6f2"][i % 3],
                marginTop: i % 2 ? 14 : 26,
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
        </div>
        {/* balloons */}
        {[
          { l: 6, c: "#ff9ec4", d: 0 },
          { l: 14, c: "#c6b6f2", d: 1.2 },
          { l: 82, c: "#ffd36b", d: 0.6 },
          { l: 91, c: "#b0dda2", d: 1.8 },
        ].map((b, i) => (
          <div key={i} className="px-cake-idle absolute top-[16%]" style={{ left: `${b.l}%`, animationDelay: `${b.d}s` }}>
            <div style={{ width: 34, height: 42, background: b.c, boxShadow: "inset -6px -6px 0 rgba(0,0,0,0.12)" }} />
            <div style={{ width: 3, height: 60, background: "#e6d6ef", marginLeft: 15 }} />
          </div>
        ))}
        {/* gifts */}
        <div className="absolute bottom-[12%] left-[10%] flex items-end gap-3">
          <Gift color="#f7b8ce" ribbon="#f6c453" size={54} />
          <Gift color="#c6b6f2" ribbon="#fff6e2" size={40} />
        </div>
        <div className="absolute bottom-[12%] right-[10%] flex items-end gap-3">
          <Gift color="#b0dda2" ribbon="#ff9ec4" size={44} />
          <Gift color="#ffd7e6" ribbon="#e0b64d" size={58} />
        </div>
        {/* table */}
        <div className="absolute bottom-[8%] left-1/2 h-6 w-[46%] -translate-x-1/2 bg-[#c9a2c9]" />
        <div className="absolute bottom-[2%] left-1/2 h-[6%] w-[30%] -translate-x-1/2 bg-[#a97fae]" />
      </div>

      {/* character */}
      <div
        className="absolute bottom-[14%] transition-all duration-[3000ms] ease-out"
        style={{
          left: walked ? "28%" : "-20%",
          height: "44vh",
          filter: dark ? "brightness(0.75)" : "none",
        }}
      >
        {/* the game's own character art, rather than the drawn sprite that
            shipped with the cake game — she should look like herself here */}
        <img
          src="/fly/girl-zakho.png"
          alt=""
          draggable={false}
          className="pixelated h-full w-auto"
        />
      </div>

      {/* cake */}
      <div
        className="px-zoom absolute bottom-[14%] left-1/2"
        style={{
          height: "34vh",
          transform: `translateX(-50%) scale(${phase === "reveal" ? 1.05 : dark ? 1.35 : 1})`,
        }}
      >
        <div
          className={phase === "room" ? "px-cake-idle" : ""}
          style={{ height: "100%", opacity: walked ? 1 : 0, transition: "opacity 1.2s" }}
        >
          <PixelCake config={config} lit={lit} glow={dark} className="h-full w-auto" />
        </div>
        {phase === "cinematic" && lit && !wished && (
          <button
            type="button"
            onClick={() => {
              setWished(true);
              setPhase("reveal");
            }}
            className="absolute inset-0 cursor-pointer"
            aria-label="Click the cake to make a wish"
          />
        )}
      </div>

      {phase === "cinematic" && (
        <div className="absolute left-1/2 top-[12%] -translate-x-1/2 text-center">
          <p className="pixel-title px-fade-in">Make a wish... ✨</p>
          {lit && (
            <p className="pixel-sub mt-4 animate-pulse" style={{ color: "var(--px-gold)" }}>
              ▸ Click the cake ◂
            </p>
          )}
        </div>
      )}

      {phase === "reveal" && (
        <>
          <div className="px-flash" />
          {confetti.map((c, i) => (
            <span
              key={i}
              className="px-confetti"
              style={{
                left: `${c.left}%`,
                background: c.color,
                animationDelay: `${c.delay}s`,
                animationDuration: `${c.dur}s`,
              }}
            />
          ))}
          {[
            { l: 15, t: 22, c: "#ffd36b" },
            { l: 78, t: 16, c: "#ff9ec4" },
            { l: 50, t: 10, c: "#c6b6f2" },
          ].map((fw, i) => (
            <span
              key={i}
              className="px-firework"
              style={{ left: `${fw.l}%`, top: `${fw.t}%`, color: fw.c, animationDelay: `${i * 0.8}s` }}
            />
          ))}
          <div className="absolute inset-x-0 top-[4%] flex justify-center px-6">
            {/* sits high rather than dead centre — it was covering her face */}
            <PixelPanel className="max-w-2xl text-center">
              {MESSAGE_LINES.slice(0, lines).map((l) => (
                <p key={l} className="px-fade-in pixel-sub leading-loose" style={{ fontSize: 9, marginBottom: 10 }}>
                  {l}
                </p>
              ))}
              {lines >= MESSAGE_LINES.length && (
                <div className="px-fade-in mt-4">
                  <PixelButton
                    variant="gold"
                    onClick={() => {
                      blip(1200, 0.12);
                      onComplete();          // hand back to the stage router
                    }}
                  >
                    💖 One More Memory
                  </PixelButton>
                </div>
              )}
            </PixelPanel>
          </div>
        </>
      )}
    </div>
  );
}

function Gift({ color, ribbon, size }: { color: string; ribbon: string; size: number }) {
  return (
    <div style={{ width: size, height: size, background: color, position: "relative" }}>
      <span style={{ position: "absolute", left: size / 2 - 4, top: 0, width: 8, height: size, background: ribbon }} />
      <span style={{ position: "absolute", top: size / 2 - 4, left: 0, height: 8, width: size, background: ribbon }} />
      <span style={{ position: "absolute", top: -10, left: size / 2 - 12, width: 24, height: 12, background: ribbon }} />
    </div>
  );
}
