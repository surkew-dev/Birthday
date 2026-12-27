import { useCallback, useEffect, useState } from "react";
import { BlinkingStars, DriftingClouds, ErbilCitadel, FloatingHearts, PiraDelal } from "@/components/pixel/Scenery";
import { Girl, PixelButton, ProgressHearts, Screen, SpeechBubble } from "@/components/game/ui";
import { sfx } from "@/lib/useSound";

// ── 8 flower types as pixel SVG ─────────────────────────────────────────────────
// jasmine removed (too similar to daisy white) → replaced with marigold (deep orange)
// and daisy gets a cream/yellow tint to further differentiate from pure white
type FlowerKind = "rose"|"tulip"|"sunflower"|"daisy"|"violet"|"poppy"|"marigold"|"lavender";

function FlowerIcon({ kind, size = 36 }: { kind: FlowerKind; size?: number }) {
  const s = size;
  const configs: Record<FlowerKind, { petals: string; center: string; stem: string }> = {
    rose:      { petals: "#e74c3c", center: "#c0392b", stem: "#27ae60" },
    tulip:     { petals: "#ff85c2", center: "#d63a8a", stem: "#27ae60" },
    sunflower: { petals: "#f1c40f", center: "#a04000", stem: "#27ae60" },
    daisy:     { petals: "#fef9c3", center: "#f9e547", stem: "#27ae60" }, // cream-yellow, NOT white
    violet:    { petals: "#8e44ad", center: "#f1c40f", stem: "#27ae60" },
    poppy:     { petals: "#e67e22", center: "#1a1a2e", stem: "#27ae60" },
    marigold:  { petals: "#ff6b00", center: "#c0392b", stem: "#27ae60" }, // deep orange, clearly distinct
    lavender:  { petals: "#bb8fce", center: "#6c3483", stem: "#27ae60" },
  };
  const { petals, center, stem } = configs[kind];

  return (
    <svg
      viewBox="0 0 12 16"
      style={{ width: s, height: (s * 16) / 12, imageRendering: "pixelated" }}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* stem */}
      <rect x={5} y={8} width={2} height={7} fill={stem} />
      {/* petals — 4 diagonal + cardinal */}
      {[
        [5,2],[5,6],[1,4],[9,4],   // N S W E
        [2,2],[8,2],[2,6],[8,6],   // diagonals
      ].map(([px,py],i)=>(
        <rect key={i} x={px} y={py} width={2} height={2} fill={petals} />
      ))}
      {/* center */}
      <rect x={4} y={3} width={4} height={4} fill={center} />
      {/* leaf */}
      <rect x={2} y={11} width={3} height={1} fill={stem} />
      <rect x={7} y={13} width={3} height={1} fill={stem} />
    </svg>
  );
}

// ── Card back: Kurdish geometric pattern ────────────────────────────────────────
function CardBack({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 12 12"
      style={{ width: size, height: size, imageRendering: "pixelated" }}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* magenta background */}
      <rect x={0} y={0} width={12} height={12} fill="#8e2280" />
      {/* gold diamond pattern */}
      <rect x={5} y={0} width={2} height={2} fill="#f5c518" />
      <rect x={0} y={5} width={2} height={2} fill="#f5c518" />
      <rect x={10} y={5} width={2} height={2} fill="#f5c518" />
      <rect x={5} y={10} width={2} height={2} fill="#f5c518" />
      <rect x={5} y={5} width={2} height={2} fill="#f5c518" />
      <rect x={2} y={2} width={2} height={2} fill="#e8607a" />
      <rect x={8} y={2} width={2} height={2} fill="#e8607a" />
      <rect x={2} y={8} width={2} height={2} fill="#e8607a" />
      <rect x={8} y={8} width={2} height={2} fill="#e8607a" />
      {/* border */}
      <rect x={0} y={0} width={12} height={1} fill="#f5c518" />
      <rect x={0} y={11} width={12} height={1} fill="#f5c518" />
      <rect x={0} y={0} width={1} height={12} fill="#f5c518" />
      <rect x={11} y={0} width={1} height={12} fill="#f5c518" />
    </svg>
  );
}

// ── Types ──────────────────────────────────────────────────────────────────────
type Card = { id: number; kind: FlowerKind; flipped: boolean; matched: boolean };

const FLOWERS: FlowerKind[] = ["rose","tulip","sunflower","daisy","violet","poppy","marigold","lavender"];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function makeCards(): Card[] {
  return shuffle([...FLOWERS, ...FLOWERS]).map((kind, i) => ({
    id: i, kind, flipped: false, matched: false,
  }));
}

export function Level3({ onComplete }: { onComplete: () => void }) {
  const [cards, setCards] = useState<Card[]>(makeCards);
  const [selected, setSelected] = useState<number[]>([]);
  const [pairs, setPairs] = useState(0);
  const [locked, setLocked] = useState(false);
  const [won, setWon] = useState(false);

  const flip = useCallback((id: number) => {
    if (locked || won) return;
    setCards(prev => {
      const card = prev.find(c => c.id === id);
      if (!card || card.flipped || card.matched) return prev;
      return prev.map(c => c.id === id ? { ...c, flipped: true } : c);
    });
    setSelected(prev => {
      if (prev.length === 1 && prev[0] === id) return prev;
      return [...prev, id];
    });
  }, [locked, won]);

  useEffect(() => {
    if (selected.length !== 2) return;
    const [a, b] = selected as [number, number];
    const cardA = cards.find(c => c.id === a)!;
    const cardB = cards.find(c => c.id === b)!;

    if (cardA.kind === cardB.kind) {
      // match!
      sfx.sparkle();
      setCards(prev => prev.map(c => c.id === a || c.id === b ? { ...c, matched: true } : c));
      const np = pairs + 1;
      setPairs(np);
      setSelected([]);
      if (np === 8) {
        sfx.win();
        setWon(true);
      }
    } else {
      // no match — flip back after delay
      sfx.error();
      setLocked(true);
      setTimeout(() => {
        setCards(prev => prev.map(c =>
          (c.id === a || c.id === b) && !c.matched ? { ...c, flipped: false } : c
        ));
        setSelected([]);
        setLocked(false);
      }, 900);
    }
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  // responsive card size
  const cardSize = "min(17vw, 68px)";

  return (
    <Screen sky="golden">
      <BlinkingStars count={28} />
      <DriftingClouds />
      <FloatingHearts count={won ? 20 : 8} />
      <ProgressHearts level={3} />

      {/* faint horizon landmarks */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[28vh] opacity-30">
        <div className="absolute bottom-0 left-0 h-full w-1/2"><PiraDelal /></div>
        <div className="absolute bottom-0 right-0 h-full w-1/2"><ErbilCitadel /></div>
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-2">
        <h1 className="text-center text-[0.55rem] text-[var(--gold)] sm:text-[0.8rem]">
          Garden of Flowers 🌸
        </h1>

        {!won ? (
          <>
            <div className="flex items-center gap-3">
              <span className="pixel-box bg-[var(--panel)] px-2 py-1 text-[0.35rem] text-[var(--panel-ink)] sm:text-[0.45rem]">
                Pairs {pairs}/8
              </span>
              <PixelButton
                variant="ghost"
                onClick={() => {
                  sfx.blip();
                  setCards(makeCards());
                  setSelected([]);
                  setPairs(0);
                  setLocked(false);
                  setWon(false);
                }}
              >
                Shuffle ↻
              </PixelButton>
            </div>

            {/* 4×4 grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(4, ${cardSize})`,
                gap: "min(1.5vw, 8px)",
              }}
            >
              {cards.map(card => (
                <button
                  key={card.id}
                  type="button"
                  aria-label={card.flipped || card.matched ? card.kind : "hidden card"}
                  onClick={() => { sfx.blip(); flip(card.id); }}
                  className="pixel-box relative overflow-hidden"
                  style={{
                    width: cardSize,
                    height: cardSize,
                    background: card.matched
                      ? "var(--lamp-lit-bg)"
                      : card.flipped
                      ? "var(--bubble)"
                      : undefined,
                    transform: card.matched ? "scale(1.06)" : undefined,
                    transition: "background 0.2s, transform 0.2s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: card.matched ? "0 0 12px var(--gold)" : undefined,
                    cursor: card.matched || card.flipped ? "default" : "pointer",
                  }}
                >
                  {card.flipped || card.matched ? (
                    <FlowerIcon
                      kind={card.kind}
                      size={Math.round(
                        typeof cardSize === "string"
                          ? Math.min(window.innerWidth * 0.14, 52)
                          : 52
                      )}
                    />
                  ) : (
                    <CardBack size={Math.round(Math.min(window.innerWidth * 0.14, 52))} />
                  )}
                </button>
              ))}
            </div>

            <p className="text-center text-[0.33rem] leading-[2] text-[var(--panel-ink)] sm:text-[0.42rem]">
              Click two cards to find matching flowers
            </p>
          </>
        ) : (
          <>
            {/* rose petals */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {Array.from({ length: 20 }, (_, i) => (
                <span
                  key={i}
                  className="animate-petal absolute top-[-20px] h-3 w-4"
                  style={{
                    left: `${(i * 51) % 100}%`,
                    background: i % 2 ? "var(--heart)" : "var(--rose)",
                    animationDelay: `${-i * 0.6}s`,
                  }}
                />
              ))}
            </div>

            <div className="flex flex-col items-center gap-4">
              <Girl className="h-[24vh] w-auto" sparkle />
              <SpeechBubble>
                You found every flower in the garden , just like you found your way into my heart. 🌹 [name].
              </SpeechBubble>
              <PixelButton onClick={onComplete}>Next ▸</PixelButton>
            </div>
          </>
        )}
      </div>
    </Screen>
  );
}
