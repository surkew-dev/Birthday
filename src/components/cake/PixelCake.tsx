export type ShapeId = "classic" | "tall" | "petite" | "grand" | "square";

/** A tier is x, width, y, height in the cake's own 120-wide units. */
export type Tier = { x: number; w: number; y: number; h: number };

/**
 * The cake's silhouette is data now rather than three hardcoded rectangles.
 * The drawing reads it, and so does the candle layout — which is what lets
 * candles spill down onto the next tier once one is full.
 */
export const SHAPES: Record<ShapeId, { label: string; tiers: Tier[] }> = {
  classic: {
    label: "Classic 3-Tier",
    tiers: [{ x: 38, w: 44, y: 26, h: 22 }, { x: 28, w: 64, y: 48, h: 22 }, { x: 16, w: 88, y: 70, h: 26 }],
  },
  tall: {
    label: "Tall 4-Tier",
    tiers: [
      { x: 44, w: 32, y: 10, h: 18 }, { x: 38, w: 44, y: 28, h: 20 },
      { x: 30, w: 60, y: 48, h: 22 }, { x: 20, w: 80, y: 70, h: 26 },
    ],
  },
  petite: {
    label: "Petite 2-Tier",
    tiers: [{ x: 36, w: 48, y: 44, h: 26 }, { x: 22, w: 76, y: 70, h: 26 }],
  },
  grand: {
    label: "Grand Wide",
    tiers: [{ x: 32, w: 56, y: 30, h: 20 }, { x: 20, w: 80, y: 50, h: 22 }, { x: 10, w: 100, y: 72, h: 24 }],
  },
  square: {
    label: "Square Stack",
    tiers: [{ x: 40, w: 40, y: 28, h: 24 }, { x: 30, w: 60, y: 52, h: 22 }, { x: 18, w: 84, y: 74, h: 22 }],
  },
};

export type BaseId = "vanilla" | "chocolate" | "strawberry" | "redvelvet" | "matcha" | "caramel" | "funfetti" | "lemon" | "blueberry";
export type FrostingId = "cream" | "pink" | "green" | "lavender" | "white" | "chocolate" | "mint" | "rose" | "sky" | "gold" | "peach" | "berry";
export type DecoId = "flower" | "berry" | "pearl" | "bow" | "heart" | "piping" | "star" | "sprinkle" | "butterfly" | "candy" | "leaf" | "gem";
export type TopperId = "crown" | "bow" | "heart" | "flower" | "message" | "star" | "butterfly" | "candles22" | "sparkler" | "rose";

export type Placed = { id: number; x: number; y: number; type: DecoId };
/** `y` lets candles sit in staggered rows across the cake top. Without it every
 *  candle drew at the same height, so 22 of them landed on top of each other. */
export type Candle = { id: number; x: number; y?: number };

export type CakeConfig = {
  shape: ShapeId;
  base: BaseId;
  frosting: FrostingId;
  decorations: Placed[];
  candles: Candle[];
  topper: TopperId | null;
};

export const BASES: Record<BaseId, { label: string; sponge: string; spongeDark: string; filling: string }> = {
  vanilla: { label: "Vanilla", sponge: "#f6dfa8", spongeDark: "#e0c184", filling: "#fff3d6" },
  chocolate: { label: "Chocolate", sponge: "#7a4a35", spongeDark: "#5d3527", filling: "#c98a5e" },
  strawberry: { label: "Strawberry", sponge: "#f2adbd", spongeDark: "#d98a9d", filling: "#fff0f3" },
  redvelvet: { label: "Red Velvet", sponge: "#a83246", spongeDark: "#7d2334", filling: "#ffeef1" },
  matcha: { label: "Matcha", sponge: "#a8c47a", spongeDark: "#849c5c", filling: "#eef7dd" },
  caramel: { label: "Caramel", sponge: "#d19a54", spongeDark: "#a97a3c", filling: "#ffe6bd" },
  funfetti: { label: "Funfetti", sponge: "#fbeecb", spongeDark: "#e6d5ac", filling: "#fff8e8" },
  lemon: { label: "Lemon", sponge: "#f4e08a", spongeDark: "#d8c264", filling: "#fffbe0" },
  blueberry: { label: "Blueberry", sponge: "#8f7fc4", spongeDark: "#6d5f9e", filling: "#eae4ff" },
};

export const FROSTINGS: Record<FrostingId, { label: string; light: string; mid: string; dark: string }> = {
  cream: { label: "Cream", light: "#fff6e2", mid: "#f7e3bd", dark: "#e0c795" },
  pink: { label: "Soft Pink", light: "#ffd9e6", mid: "#f7b8ce", dark: "#dd90ac" },
  green: { label: "Green", light: "#d8f0cd", mid: "#b0dda2", dark: "#88b97c" },
  lavender: { label: "Lavender", light: "#e5dcff", mid: "#c6b6f2", dark: "#a08fd4" },
  white: { label: "White Lace", light: "#ffffff", mid: "#f2eef7", dark: "#d5cbe4" },
  chocolate: { label: "Chocolate", light: "#8a5a3f", mid: "#6d452f", dark: "#4e3020" },
  mint: { label: "Mint", light: "#d6f5ec", mid: "#a9e4d4", dark: "#7dbfae" },
  rose: { label: "Rose", light: "#ffc9d4", mid: "#f2a0b4", dark: "#d0788f" },
  sky: { label: "Sky Blue", light: "#d6ecff", mid: "#a8d3f5", dark: "#7fb0d8" },
  gold: { label: "Gold", light: "#ffe9ae", mid: "#f5cf72", dark: "#d3aa4a" },
  peach: { label: "Peach", light: "#ffe0cc", mid: "#f9bf9c", dark: "#d99a76" },
  berry: { label: "Berry", light: "#e6c6f2", mid: "#c79ad9", dark: "#a173b8" },
};

export const DECOS: Record<DecoId, string> = {
  flower: "Flowers",
  berry: "Berries",
  pearl: "Pearls",
  bow: "Bows",
  heart: "Hearts",
  piping: "Icing",
  star: "Stars",
  sprinkle: "Sprinkles",
  butterfly: "Butterflies",
  candy: "Candy",
  leaf: "Leaves",
  gem: "Gems",
};

export const TOPPERS: Record<TopperId, string> = {
  crown: "Birthday Topper",
  bow: "Bow",
  heart: "Heart",
  flower: "Flower",
  message: '"Happy Birthday"',
  star: "Gold Star",
  butterfly: "Butterfly",
  candles22: "Number 21",
  sparkler: "Sparkler",
  rose: "Rose Bouquet",
};

const P = ({ x, y, w = 1, h = 1, f }: { x: number; y: number; w?: number; h?: number; f: string }) => (
  <rect x={x} y={y} width={w} height={h} fill={f} />
);

export function DecoGlyph({ type, x, y }: { type: DecoId; x: number; y: number }) {
  /**
   * Drawn on a 12x12 grid rather than the original 6x6. At six pixels there
   * was no room for a shape to read — a bow really was just a pink square.
   * Twice the grid gives each one an actual silhouette.
   */
  const g = (children: React.ReactNode) => <g transform={`translate(${x - 6} ${y - 6})`}>{children}</g>;
  switch (type) {
    case "flower":
      return g(
        <>
          <P x={4} y={0} w={4} h={3} f="#ffe3ee" />
          <P x={0} y={4} w={3} h={4} f="#ffd0e2" />
          <P x={9} y={4} w={3} h={4} f="#ffd0e2" />
          <P x={4} y={9} w={4} h={3} f="#ffe3ee" />
          <P x={3} y={3} w={6} h={6} f="#ffb8d4" />
          <P x={4} y={4} w={4} h={4} f="#f6c453" />
          <P x={5} y={5} w={2} h={2} f="#fff0c0" />
        </>,
      );
    case "berry":
      return g(
        <>
          <P x={2} y={4} w={8} h={7} f="#b02c47" />
          <P x={3} y={3} w={6} h={2} f="#c73a56" />
          <P x={3} y={5} w={3} h={3} f="#e0566f" />
          <P x={4} y={6} w={1} h={1} f="#ffd8e0" />
          <P x={4} y={1} w={4} h={2} f="#5f8f4a" />
          <P x={2} y={0} w={3} h={2} f="#79ad5c" />
          <P x={7} y={0} w={3} h={2} f="#79ad5c" />
        </>,
      );
    case "pearl":
      return g(
        <>
          <P x={0} y={5} w={3} h={3} f="#efe0c0" />
          <P x={4} y={4} w={4} h={5} f="#f8ecd2" />
          <P x={9} y={5} w={3} h={3} f="#efe0c0" />
          <P x={5} y={5} w={2} h={2} f="#fffdf5" />
          <P x={1} y={6} w={1} h={1} f="#fffdf5" />
          <P x={10} y={6} w={1} h={1} f="#fffdf5" />
          <P x={4} y={9} w={4} h={1} f="#d9c69a" />
        </>,
      );
    case "bow":
      return g(
        <>
          {/* two loops, a knot, and a pair of tails */}
          <P x={0} y={2} w={4} h={5} f="#f28fb4" />
          <P x={1} y={3} w={2} h={3} f="#ffb4cf" />
          <P x={8} y={2} w={4} h={5} f="#f28fb4" />
          <P x={9} y={3} w={2} h={3} f="#ffb4cf" />
          <P x={4} y={3} w={4} h={4} f="#e06f99" />
          <P x={5} y={4} w={2} h={2} f="#ffd3e3" />
          <P x={3} y={7} w={2} h={5} f="#f28fb4" />
          <P x={7} y={7} w={2} h={5} f="#f28fb4" />
          <P x={3} y={11} w={2} h={1} f="#e06f99" />
          <P x={7} y={11} w={2} h={1} f="#e06f99" />
        </>,
      );
    case "heart":
      return g(
        <>
          <P x={1} y={2} w={4} h={3} f="#ff8fb3" />
          <P x={7} y={2} w={4} h={3} f="#ff8fb3" />
          <P x={0} y={4} w={12} h={3} f="#ff6f9c" />
          <P x={1} y={7} w={10} h={2} f="#ff6f9c" />
          <P x={3} y={9} w={6} h={2} f="#e8477c" />
          <P x={5} y={11} w={2} h={1} f="#e8477c" />
          <P x={2} y={3} w={2} h={2} f="#ffc2d6" />
        </>,
      );
    case "piping":
      return g(
        <>
          <P x={0} y={5} w={3} h={4} f="#fffaf0" />
          <P x={3} y={3} w={3} h={5} f="#fffaf0" />
          <P x={6} y={2} w={3} h={6} f="#fffaf0" />
          <P x={9} y={4} w={3} h={4} f="#fffaf0" />
          <P x={0} y={5} w={3} h={1} f="#ffffff" />
          <P x={6} y={2} w={3} h={1} f="#ffffff" />
          <P x={0} y={8} w={12} h={1} f="#e6d9c4" />
        </>,
      );
    case "star":
      return g(
        <>
          <P x={5} y={0} w={2} h={12} f="#ffd76b" />
          <P x={0} y={5} w={12} h={2} f="#ffd76b" />
          <P x={3} y={3} w={6} h={6} f="#ffd76b" />
          <P x={4} y={4} w={4} h={4} f="#fff0b8" />
          <P x={2} y={2} w={2} h={2} f="#ffc23f" />
          <P x={8} y={8} w={2} h={2} f="#ffc23f" />
        </>,
      );
    case "sprinkle":
      return g(
        <>
          <P x={0} y={2} w={4} h={2} f="#ff8fb1" />
          <P x={6} y={0} w={2} h={4} f="#8fd3ff" />
          <P x={8} y={5} w={4} h={2} f="#ffe38f" />
          <P x={2} y={6} w={2} h={4} f="#a7e8a0" />
          <P x={5} y={9} w={4} h={2} f="#d3a7ff" />
          <P x={0} y={9} w={2} h={2} f="#ffb0d0" />
        </>,
      );
    case "butterfly":
      return g(
        <>
          <P x={0} y={1} w={4} h={4} f="#d3b4ff" />
          <P x={8} y={1} w={4} h={4} f="#d3b4ff" />
          <P x={0} y={6} w={4} h={4} f="#a97fe0" />
          <P x={8} y={6} w={4} h={4} f="#a97fe0" />
          <P x={1} y={2} w={2} h={2} f="#f0e2ff" />
          <P x={9} y={2} w={2} h={2} f="#f0e2ff" />
          <P x={5} y={1} w={2} h={10} f="#4a3a5e" />
          <P x={4} y={0} w={1} h={2} f="#4a3a5e" />
          <P x={7} y={0} w={1} h={2} f="#4a3a5e" />
        </>,
      );
    case "candy":
      return g(
        <>
          <P x={3} y={3} w={6} h={6} f="#ff6f8e" />
          <P x={4} y={4} w={2} h={4} f="#fff2f5" />
          <P x={0} y={2} w={3} h={3} f="#ffd0dc" />
          <P x={0} y={7} w={3} h={3} f="#ffd0dc" />
          <P x={9} y={2} w={3} h={3} f="#ffd0dc" />
          <P x={9} y={7} w={3} h={3} f="#ffd0dc" />
          <P x={3} y={3} w={6} h={1} f="#ff9db2" />
        </>,
      );
    case "leaf":
      return g(
        <>
          <P x={2} y={1} w={7} h={3} f="#8fcf78" />
          <P x={1} y={3} w={9} h={3} f="#7fbf6a" />
          <P x={2} y={6} w={7} h={3} f="#5f9b4d" />
          <P x={4} y={9} w={3} h={2} f="#4a7a3c" />
          <P x={5} y={2} w={1} h={7} f="#3f6b33" />
          <P x={3} y={2} w={2} h={1} f="#a8e08f" />
        </>,
      );
    case "gem":
      return g(
        <>
          <P x={2} y={1} w={8} h={2} f="#bff2ff" />
          <P x={1} y={3} w={10} h={3} f="#5fc8ef" />
          <P x={2} y={6} w={8} h={3} f="#3ba3c9" />
          <P x={4} y={9} w={4} h={2} f="#2b86a8" />
          <P x={3} y={2} w={2} h={2} f="#ffffff" />
          <P x={6} y={3} w={2} h={2} f="#d7f5ff" />
        </>,
      );
  }
}

function Topper({ type }: { type: TopperId }) {
  switch (type) {
    case "crown":
      return (
        <g transform="translate(52 6)">
          <P x={0} y={4} w={16} h={4} f="#f6c453" />
          <P x={0} y={0} w={3} h={4} f="#f6c453" />
          <P x={6} y={-2} w={4} h={6} f="#f6c453" />
          <P x={13} y={0} w={3} h={4} f="#f6c453" />
          <P x={7} y={5} w={2} h={2} f="#ff6f9c" />
        </g>
      );
    case "bow":
      return (
        <g transform="translate(52 4)">
          <P x={0} y={2} w={5} h={8} f="#f28fb4" />
          <P x={11} y={2} w={5} h={8} f="#f28fb4" />
          <P x={5} y={4} w={6} h={5} f="#ffd3e3" />
          <P x={6} y={9} w={2} h={5} f="#f28fb4" />
          <P x={9} y={9} w={2} h={5} f="#f28fb4" />
        </g>
      );
    case "heart":
      return (
        <g transform="translate(52 2)">
          <P x={0} y={2} w={5} h={5} f="#ff6f9c" />
          <P x={11} y={2} w={5} h={5} f="#ff6f9c" />
          <P x={2} y={4} w={12} h={5} f="#ff6f9c" />
          <P x={5} y={9} w={6} h={3} f="#ff6f9c" />
          <P x={7} y={12} w={2} h={2} f="#ff6f9c" />
          <P x={2} y={3} w={2} h={2} f="#ffc2d6" />
        </g>
      );
    case "flower":
      return (
        <g transform="translate(52 2)">
          <P x={6} y={0} w={4} h={4} f="#fff1f6" />
          <P x={2} y={4} w={4} h={4} f="#ffd7e6" />
          <P x={10} y={4} w={4} h={4} f="#ffd7e6" />
          <P x={6} y={8} w={4} h={4} f="#fff1f6" />
          <P x={6} y={4} w={4} h={4} f="#f6c453" />
          <P x={7} y={12} w={2} h={4} f="#6a9a55" />
        </g>
      );
    case "message":
      return (
        <g>
          <rect x={26} y={0} width={68} height={16} fill="#2b1533" />
          <rect x={28} y={2} width={64} height={12} fill="#ffeaf3" />
          <text
            x={60}
            y={11}
            textAnchor="middle"
            fill="#c2497d"
            style={{ font: '6px "Press Start 2P", monospace' }}
          >
            HAPPY BIRTHDAY
          </text>
          <P x={58} y={16} w={4} h={6} f="#a3708f" />
        </g>
      );
    case "star":
      return (
        <g transform="translate(52 2)">
          <P x={6} y={0} w={4} h={16} f="#ffd76b" />
          <P x={0} y={6} w={16} h={4} f="#ffd76b" />
          <P x={4} y={4} w={8} h={8} f="#fff0b8" />
          <P x={6} y={6} w={4} h={4} f="#fffdf0" />
        </g>
      );
    case "butterfly":
      return (
        <g transform="translate(48 2)">
          <P x={0} y={2} w={8} h={6} f="#c9a4f5" />
          <P x={16} y={2} w={8} h={6} f="#c9a4f5" />
          <P x={2} y={8} w={6} h={6} f="#a97fe0" />
          <P x={16} y={8} w={6} h={6} f="#a97fe0" />
          <P x={10} y={0} w={4} h={16} f="#4a3a5e" />
          <P x={8} y={2} w={2} h={2} f="#fff0b8" />
          <P x={14} y={2} w={2} h={2} f="#fff0b8" />
        </g>
      );
    case "candles22":
      return (
        <g transform="translate(49 0)">
          {/* a pixel "21" standing on the cake — matches MAX_CANDLES */}
          {/* the 2 */}
          <P x={0} y={2} w={10} h={3} f="#f6c453" />
          <P x={7} y={4} w={3} h={4} f="#f6c453" />
          <P x={0} y={8} w={10} h={3} f="#f6c453" />
          <P x={0} y={10} w={3} h={5} f="#f6c453" />
          <P x={0} y={14} w={10} h={3} f="#f6c453" />
          {/* the 1 */}
          <P x={17} y={2} w={4} h={15} f="#ffe08a" />
          <P x={14} y={4} w={3} h={3} f="#ffe08a" />
          <P x={14} y={14} w={10} h={3} f="#ffe08a" />
        </g>
      );
    case "sparkler":
      return (
        <g transform="translate(56 0)">
          <P x={3} y={8} w={2} h={12} f="#c9c2d8" />
          <P x={0} y={4} w={2} h={2} f="#fff3c4" />
          <P x={6} y={4} w={2} h={2} f="#fff3c4" />
          <P x={3} y={0} w={2} h={3} f="#ffe08a" />
          <P x={1} y={6} w={6} h={2} f="#ffd76b" />
          <P x={2} y={2} w={4} h={4} f="#fffdf0" />
        </g>
      );
    case "rose":
      return (
        <g transform="translate(51 2)">
          <P x={4} y={0} w={12} h={4} f="#e0567a" />
          <P x={2} y={4} w={16} h={5} f="#f2789a" />
          <P x={6} y={2} w={6} h={4} f="#ff9db8" />
          <P x={8} y={4} w={3} h={2} f="#ffd3e0" />
          <P x={0} y={8} w={5} h={3} f="#6a9a55" />
          <P x={15} y={8} w={5} h={3} f="#6a9a55" />
          <P x={8} y={9} w={3} h={7} f="#5f8a4c" />
        </g>
      );
  }
}

function CandleSprite({ x, y = 0, lit, delay }: { x: number; y?: number; lit: boolean; delay: number }) {
  return (
    <g transform={`translate(${x - 2} ${y})`}>
      <P x={0} y={12} w={4} h={14} f="#fff6e2" />
      <P x={0} y={12} w={1} h={14} f="#e7d3b4" />
      <P x={0} y={16} w={4} h={2} f="#f7b8ce" />
      <P x={0} y={21} w={4} h={2} f="#f7b8ce" />
      <P x={1} y={9} w={2} h={3} f="#8a7a63" />
      {lit && (
        <g className="pixel-flame" style={{ animationDelay: `${delay}ms` }}>
          <P x={1} y={3} w={2} h={6} f="#ffd36b" />
          <P x={0} y={5} w={4} h={3} f="#ff9f43" />
          <P x={1} y={1} w={2} h={2} f="#fff3c4" />
        </g>
      )}
    </g>
  );
}

export function PixelCake({
  config,
  lit = false,
  glow = false,
  onPlace,
  placing,
  className,
}: {
  config: CakeConfig;
  lit?: boolean;
  glow?: boolean;
  onPlace?: (x: number, y: number, e: React.MouseEvent) => void;
  placing?: boolean;
  className?: string;
}) {
  const b = BASES[config.base];
  const f = FROSTINGS[config.frosting];

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onPlace) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 120;
    const y = -28 + ((e.clientY - r.top) / r.height) * 158;
    onPlace(Math.round(x), Math.round(y), e);
  };



  const tier = (x: number, w: number, y: number, h: number) => (
    <>
      <rect x={x} y={y} width={w} height={h} fill={b.sponge} />
      <rect x={x} y={y + Math.round(h / 2)} width={w} height={3} fill={b.filling} />
      <rect x={x} y={y + h - 3} width={w} height={3} fill={b.spongeDark} />
      <rect x={x} y={y} width={w} height={6} fill={f.mid} />
      <rect x={x} y={y} width={w} height={2} fill={f.light} />
      {Array.from({ length: Math.floor(w / 8) }).map((_, i) => (
        <rect key={i} x={x + 3 + i * 8} y={y + 6} width={4} height={i % 2 ? 5 : 3} fill={f.mid} />
      ))}
      <rect x={x} y={y} width={2} height={h} fill={f.dark} opacity={0.35} />
    </>
  );

  return (
    <svg
      viewBox="0 -28 120 158"
      shapeRendering="crispEdges"
      onClick={handleClick}
      className={className}
      style={{
        imageRendering: "pixelated",
        cursor: placing ? "crosshair" : "default",
        filter: glow ? "drop-shadow(0 0 14px rgba(255,196,120,0.75))" : undefined,
      }}
    >
      {config.topper && (() => {
        /**
         * Toppers are mounted on a pick, the way a real cake topper is.
         *
         * They used to sit level with the candles — candle flames reach y = 1
         * and the ornaments were drawn at y = 2 to 24, so a topper disappeared
         * among them. The ornament is now held at a fixed height ABOVE the
         * flames and a stick runs from it down into the cake.
         *
         * The stick's length is worked out from the chosen shape's top tier
         * rather than fixed, so it reaches the cake on a tall four-tier and a
         * low two-tier alike: 16px on the tall cake, 50px on the petite one.
         */
        const tierY = (SHAPES[config.shape] ?? SHAPES.classic).tiers[0]!.y;
        const ORNAMENT_BOTTOM = -4;          // clear of the flames at y = 1
        return (
          <g>
            {/* the pick */}
            <P x={59} y={ORNAMENT_BOTTOM} w={3} h={tierY - ORNAMENT_BOTTOM} f="#f3ead6" />
            <P x={59} y={ORNAMENT_BOTTOM} w={1} h={tierY - ORNAMENT_BOTTOM} f="#cbbfa4" />
            {/* a small collar where it enters the cake */}
            <P x={57} y={tierY - 3} w={7} h={3} f="#e0d3b8" />
            <g transform={`translate(0 ${ORNAMENT_BOTTOM - 18})`}>
              <Topper type={config.topper} />
            </g>
          </g>
        );
      })()}



      {/* tiers, drawn from the chosen shape */}
      {(SHAPES[config.shape] ?? SHAPES.classic).tiers.map((t, i) => (
        <g key={i}>{tier(t.x, t.w, t.y, t.h)}</g>
      ))}
      {/* candles are drawn after the tiers: painted before, the ones standing
          on the middle and bottom tiers were hidden behind the cake */}

      {[...config.candles]
        .sort((a, b) => (a.y ?? 0) - (b.y ?? 0) || a.x - b.x)
        .map((c, i) => (
          <CandleSprite key={c.id} x={c.x} y={c.y ?? 0} lit={lit} delay={i * 260} />
        ))}


      {/* stand */}
      <rect x={20} y={96} width={80} height={4} fill="#e7d6ee" />
      <rect x={52} y={100} width={16} height={12} fill="#cbb4d8" />
      <rect x={34} y={112} width={52} height={5} fill="#e7d6ee" />
      <rect x={34} y={117} width={52} height={3} fill="#ac91bd" />

      {config.decorations.map((d) => (
        <DecoGlyph key={d.id} type={d.type} x={d.x} y={d.y} />
      ))}
    </svg>
  );
}
