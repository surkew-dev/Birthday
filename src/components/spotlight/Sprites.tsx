import type { DressPattern, DressShape, HairShape, Item, PropShape } from "@/spotlight/game/data";

/** Shared pixel-art rendering helpers. All sprites are drawn on tiny SVG grids
 *  with shape-rendering: crispEdges so they stay chunky at any scale. */
const crisp = { shapeRendering: "crispEdges" as const };

function Pattern({ id, pattern, colors }: { id: string; pattern: DressPattern; colors: [string, string] }) {
  if (pattern === "dots")
    return (
      <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill={colors[0]} />
        <rect x="2" y="2" width="2" height="2" fill="#f4f0e8" />
      </pattern>
    );
  if (pattern === "stripes")
    return (
      <pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" fill={colors[0]} />
        <rect width="2" height="4" fill={colors[1]} />
      </pattern>
    );
  if (pattern === "floral")
    return (
      <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill={colors[0]} />
        <rect x="2" y="1" width="2" height="2" fill="#fffbe8" />
        <rect x="1" y="3" width="4" height="2" fill="#fffbe8" />
        <rect x="2" y="5" width="2" height="1" fill="#fffbe8" />
        <rect x="2" y="3" width="2" height="2" fill="#f2c033" />
      </pattern>
    );
  if (pattern === "lace")
    return (
      <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse">
        <rect width="5" height="5" fill={colors[0]} />
        <rect x="0" y="0" width="1" height="1" fill={colors[1]} />
        <rect x="3" y="2" width="1" height="1" fill={colors[1]} />
        <rect x="1" y="3" width="1" height="1" fill={colors[1]} />
      </pattern>
    );
  if (pattern === "embroidery")
    return (
      <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill={colors[0]} />
        <rect x="0" y="3" width="8" height="1" fill="#f2c14e" />
        <rect x="3" y="1" width="2" height="1" fill="#f2c14e" />
        <rect x="1" y="5" width="1" height="2" fill="#f2c14e" />
        <rect x="5" y="5" width="1" height="2" fill="#f2c14e" />
        <rect x="3" y="6" width="2" height="1" fill="#ffe8a8" />
      </pattern>
    );
  return (
    <pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="4" fill={colors[0]} />
      <rect x="0" y="0" width="2" height="2" fill={colors[1]} opacity="0.35" />
    </pattern>
  );
}

function dressPath(shape: DressShape) {
  switch (shape) {
    case "sheath":
      return "M10 6 H22 L23 20 L22 40 H10 L9 20 Z";
    case "aline":
      return "M10 6 H22 L24 18 L29 42 H3 L8 18 Z";
    case "shirt":
      return "M9 6 H23 L24 22 L25 40 H7 L8 22 Z";
    case "tiered":
      return "M10 6 H22 L24 16 L27 26 L29 44 H3 L5 26 L8 16 Z";
    case "kurdish":
      return "M9 5 H23 L25 16 L30 46 H2 L7 16 Z";
  }
}

export function DressSprite({ item, className }: { item: Item; className?: string | undefined }) {
  const pid = `p-${item.id}`;
  const shape = item.shape as DressShape;
  return (
    <svg viewBox="0 0 32 48" className={className} style={crisp} aria-hidden="true">
      <defs>
        <Pattern id={pid} pattern={item.pattern ?? "none"} colors={item.colors} />
      </defs>
      <path d={dressPath(shape)} fill={`url(#${pid})`} stroke="#1a1020" strokeWidth="1" />
      {/* bodice shading */}
      <path d="M13 6 H19 L19 15 H13 Z" fill={item.colors[1]} opacity="0.5" />
      {shape === "shirt" && <rect x="15" y="6" width="2" height="16" fill="#efe9dd" opacity="0.8" />}
      {shape === "shirt" && <path d="M13 5 H19 L16 9 Z" fill="#f4f0e8" stroke="#1a1020" strokeWidth="0.5" />}
      {shape === "kurdish" && <rect x="9" y="18" width="14" height="3" fill="#f2c14e" stroke="#1a1020" strokeWidth="0.5" />}
      {shape === "kurdish" && <rect x="7" y="5" width="3" height="16" fill={item.colors[1]} stroke="#1a1020" strokeWidth="0.5" />}
      {shape === "kurdish" && <rect x="22" y="5" width="3" height="16" fill={item.colors[1]} stroke="#1a1020" strokeWidth="0.5" />}
      {shape === "tiered" && <rect x="5" y="26" width="22" height="1.5" fill="#1a1020" opacity="0.4" />}
    </svg>
  );
}

export function HairSprite({ item, className }: { item: Item; className?: string | undefined }) {
  const shape = item.shape as HairShape;
  const [dark, light] = item.colors;
  return (
    <svg viewBox="0 0 32 48" className={className} style={crisp} aria-hidden="true">
      {/* skull cap for every style */}
      <path d="M9 10 Q16 1 23 10 L23 15 Q16 8 9 15 Z" fill={dark} stroke="#120b16" strokeWidth="0.8" />
      {shape === "long" && <path d="M8 10 H10 V38 H8 Z M22 10 H24 V38 H22 Z" fill={dark} stroke="#120b16" strokeWidth="0.6" />}
      {shape === "wavy" && (
        <path d="M7 11 H10 V22 H8 V32 H11 V40 H7 Z M22 11 H25 V22 H23 V32 H26 V40 H22 Z" fill={dark} stroke="#120b16" strokeWidth="0.6" />
      )}
      {shape === "ponytail" && (
        <>
          <path d="M9 10 H23 V16 H9 Z" fill={dark} />
          <path d="M23 13 H27 V32 H24 V20 H23 Z" fill={light} stroke="#120b16" strokeWidth="0.6" />
        </>
      )}
      {shape === "bun" && <circle cx="16" cy="4" r="4" fill={light} stroke="#120b16" strokeWidth="0.8" />}
      {shape === "short" && <path d="M8 10 H24 V19 H21 V15 H11 V19 H8 Z" fill={dark} stroke="#120b16" strokeWidth="0.6" />}
      {shape === "curly" && (
        <>
          <circle cx="8" cy="13" r="3" fill={light} stroke="#120b16" strokeWidth="0.6" />
          <circle cx="24" cy="13" r="3" fill={light} stroke="#120b16" strokeWidth="0.6" />
          <circle cx="7" cy="20" r="3" fill={dark} stroke="#120b16" strokeWidth="0.6" />
          <circle cx="25" cy="20" r="3" fill={dark} stroke="#120b16" strokeWidth="0.6" />
        </>
      )}
      {shape === "traditional" && (
        <>
          <path d="M8 10 H10 V34 H8 Z M22 10 H24 V34 H22 Z" fill={dark} />
          <rect x="8" y="7" width="16" height="2" fill="#f2c14e" stroke="#120b16" strokeWidth="0.5" />
          <rect x="14" y="4" width="4" height="3" fill="#b7302f" stroke="#120b16" strokeWidth="0.5" />
        </>
      )}
      {shape === "elegant" && (
        <>
          <path d="M9 9 H23 V15 H9 Z" fill={dark} />
          <ellipse cx="16" cy="4" rx="6" ry="3.5" fill={light} stroke="#120b16" strokeWidth="0.8" />
          <rect x="12" y="6" width="8" height="1" fill="#f2c14e" />
        </>
      )}
    </svg>
  );
}

export function PropSprite({ item, className }: { item: Item; className?: string | undefined }) {
  const shape = item.shape as PropShape;
  const [a, b] = item.colors;
  const S = (p: React.SVGProps<SVGSVGElement>["children"]) => (
    <svg viewBox="0 0 24 24" className={className} style={crisp} aria-hidden="true">
      {p}
    </svg>
  );
  switch (shape) {
    case "bag-tote":
      return S(
        <>
          <rect x="5" y="9" width="14" height="11" fill={a} stroke="#150d18" strokeWidth="1" />
          <path d="M9 9 V6 H15 V9" fill="none" stroke={b} strokeWidth="1.5" />
          <rect x="5" y="13" width="14" height="2" fill={b} />
        </>,
      );
    case "bag-clutch":
      return S(
        <>
          <rect x="4" y="10" width="16" height="8" fill={a} stroke="#150d18" strokeWidth="1" />
          <rect x="4" y="10" width="16" height="3" fill={b} stroke="#150d18" strokeWidth="0.7" />
          <rect x="11" y="12" width="2" height="2" fill="#f2c14e" />
        </>,
      );
    case "bag-basket":
      return S(
        <>
          <path d="M4 10 H20 L18 20 H6 Z" fill={a} stroke="#150d18" strokeWidth="1" />
          <path d="M8 10 Q12 3 16 10" fill="none" stroke={b} strokeWidth="1.5" />
          <rect x="5" y="13" width="14" height="1.5" fill={b} />
        </>,
      );
    case "necklace":
      return S(
        <>
          <path d="M6 6 Q12 16 18 6" fill="none" stroke={a} strokeWidth="1.6" />
          <rect x="10" y="13" width="4" height="4" fill={b} stroke="#150d18" strokeWidth="0.8" />
        </>,
      );
    case "earrings":
      return S(
        <>
          <rect x="7" y="6" width="2" height="5" fill={a} />
          <circle cx="8" cy="14" r="3" fill={b} stroke="#150d18" strokeWidth="0.8" />
          <rect x="15" y="6" width="2" height="5" fill={a} />
          <circle cx="16" cy="14" r="3" fill={b} stroke="#150d18" strokeWidth="0.8" />
        </>,
      );
    case "bracelet":
      return S(
        <>
          <circle cx="12" cy="12" r="6" fill="none" stroke={a} strokeWidth="2.5" />
          <rect x="10.5" y="4.5" width="3" height="3" fill={b} stroke="#150d18" strokeWidth="0.6" />
        </>,
      );
    case "ring":
      return S(
        <>
          <circle cx="12" cy="15" r="5" fill="none" stroke={a} strokeWidth="2" />
          <rect x="10" y="5" width="4" height="4" fill={b} stroke="#150d18" strokeWidth="0.8" />
        </>,
      );
    case "heels":
      return S(
        <>
          <path d="M4 16 H14 L16 10 H18 V16 L20 18 H4 Z" fill={a} stroke="#150d18" strokeWidth="1" />
          <rect x="16" y="16" width="2" height="4" fill={b} stroke="#150d18" strokeWidth="0.6" />
        </>,
      );
    case "flats":
      return S(
        <>
          <path d="M4 14 H16 Q20 14 20 18 H4 Z" fill={a} stroke="#150d18" strokeWidth="1" />
          <rect x="8" y="12" width="4" height="3" fill={b} stroke="#150d18" strokeWidth="0.6" />
        </>,
      );
    case "boots":
      return S(
        <>
          <path d="M8 4 H14 V15 L20 15 V19 H8 Z" fill={a} stroke="#150d18" strokeWidth="1" />
          <rect x="8" y="9" width="6" height="2" fill={b} />
        </>,
      );
    case "sandals":
      return S(
        <>
          <path d="M4 16 H20 V19 H4 Z" fill={a} stroke="#150d18" strokeWidth="1" />
          <path d="M6 16 L12 8 L18 16" fill="none" stroke={b} strokeWidth="1.5" />
        </>,
      );
    case "flower":
      return S(
        <>
          <rect x="11" y="12" width="2" height="9" fill="#2f7a3f" />
          <rect x="13" y="15" width="4" height="2" fill="#2f7a3f" />
          <circle cx="12" cy="8" r="5" fill={b} stroke="#150d18" strokeWidth="0.8" />
          <circle cx="12" cy="8" r="2" fill={a} />
        </>,
      );
    case "coffee":
      return S(
        <>
          <path d="M5 8 H17 V17 Q17 20 13 20 H9 Q5 20 5 17 Z" fill={b} stroke="#150d18" strokeWidth="1" />
          <rect x="5" y="8" width="12" height="3" fill={a} />
          <path d="M17 11 H20 V15 H17" fill="none" stroke="#150d18" strokeWidth="1" />
        </>,
      );
    case "gift":
      return S(
        <>
          <rect x="4" y="9" width="16" height="11" fill={a} stroke="#150d18" strokeWidth="1" />
          <rect x="10" y="9" width="4" height="11" fill={b} />
          <rect x="4" y="9" width="16" height="3" fill={b} stroke="#150d18" strokeWidth="0.6" />
          <path d="M12 9 L8 4 M12 9 L16 4" stroke={b} strokeWidth="1.5" fill="none" />
        </>,
      );
    case "umbrella":
      return S(
        <>
          <path d="M3 12 Q12 1 21 12 Z" fill={a} stroke="#150d18" strokeWidth="1" />
          <path d="M8 12 Q12 5 16 12" fill={b} />
          <rect x="11" y="12" width="2" height="8" fill="#5a3b2a" />
        </>,
      );
    case "lantern":
      return S(
        <>
          <rect x="7" y="6" width="10" height="12" fill={b} stroke="#150d18" strokeWidth="1" />
          <rect x="6" y="4" width="12" height="2" fill={a} />
          <rect x="6" y="18" width="12" height="2" fill={a} />
          <rect x="11" y="9" width="2" height="6" fill="#ff9b3d" />
        </>,
      );
    case "fan":
      return S(
        <>
          <path d="M12 20 L3 8 Q12 2 21 8 Z" fill={b} stroke="#150d18" strokeWidth="1" />
          <path d="M12 20 L12 4 M12 20 L6 9 M12 20 L18 9" stroke={a} strokeWidth="1" fill="none" />
        </>,
      );
  }
}

export function ItemSprite({ item, className }: { item: Item; className?: string | undefined }) {
  if (item.category === "dresses") return <DressSprite item={item} className={className} />;
  if (item.category === "hair") return <HairSprite item={item} className={className} />;
  return <PropSprite item={item} className={className} />;
}
