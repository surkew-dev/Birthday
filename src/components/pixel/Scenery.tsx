import { useMemo } from "react";

/* ---------------- ambient sky, clouds, hearts, stars ---------------- */

export function SkyGradient({ variant = "dusk" }: { variant?: "dusk" | "night" | "golden" }) {
  return <div className={`absolute inset-0 sky-${variant}`} />;
}

const cloudRows = [
  "..CCCCCC....",
  ".CCCCCCCCC..",
  "CCCCCCCCCCCC",
  ".CCCCCCCCCC.",
];

function Cloud({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 12 4" className="h-full w-full pixelated" shapeRendering="crispEdges">
      {cloudRows.map((row, y) =>
        row.split("").map((ch, x) =>
          ch === "C" ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={color} /> : null,
        ),
      )}
    </svg>
  );
}

export function DriftingClouds() {
  const clouds = useMemo(
    () =>
      [
        { bottom: 2, size: 190, dur: 46, delay: 0, color: "var(--cloud-pink)", op: 0.95 },
        { bottom: 10, size: 130, dur: 62, delay: -14, color: "var(--cloud-lavender)", op: 0.85 },
        { bottom: 18, size: 100, dur: 78, delay: -30, color: "var(--cloud-peach)", op: 0.7 },
        { bottom: 26, size: 78, dur: 96, delay: -50, color: "var(--cloud-lavender)", op: 0.55 },
        { bottom: 6, size: 150, dur: 70, delay: -38, color: "var(--cloud-peach)", op: 0.8 },
      ].map((c, i) => ({ ...c, key: i })),
    [],
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {clouds.map((c) => (
        <div
          key={c.key}
          className="absolute animate-drift"
          style={{
            bottom: `${c.bottom}%`,
            width: c.size,
            height: c.size / 3,
            opacity: c.op,
            animationDuration: `${c.dur}s`,
            animationDelay: `${c.delay}s`,
          }}
        >
          <Cloud color={c.color} />
        </div>
      ))}
    </div>
  );
}

const heartRows = ["#HH.HH#", "HHHHHHH", "HHHHHHH", ".HHHHH.", "..HHH..", "...H..."];

export function PixelHeart({ color = "var(--heart)", size = 16 }: { color?: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 7 6"
      style={{ width: size, height: (size * 6) / 7, imageRendering: "pixelated" }}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {heartRows.map((row, y) =>
        row.split("").map((ch, x) =>
          ch === "H" ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={color} /> : null,
        ),
      )}
    </svg>
  );
}

export function FloatingHearts({ count = 12 }: { count?: number }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 97) % 100,
        size: 10 + ((i * 7) % 14),
        dur: 9 + ((i * 3) % 9),
        delay: -(i * 1.7),
        color: i % 3 === 0 ? "var(--heart-soft)" : "var(--heart)",
      })),
    [count],
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {hearts.map((h, i) => (
        <div
          key={i}
          className="absolute bottom-[-40px] animate-float-up"
          style={{ left: `${h.left}%`, animationDuration: `${h.dur}s`, animationDelay: `${h.delay}s` }}
        >
          <PixelHeart size={h.size} color={h.color} />
        </div>
      ))}
    </div>
  );
}

export function BlinkingStars({ count = 46, bright = false }: { count?: number; bright?: boolean }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 61) % 100,
        top: (i * 37) % 78,
        size: 2 + ((i * 5) % 4),
        delay: -(i * 0.31),
      })),
    [count],
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute animate-blink"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size * (bright ? 2 : 1.5),
            height: s.size * (bright ? 2 : 1.5),
            background: "var(--star)",
            animationDelay: `${s.delay}s`,
            boxShadow: bright ? "0 0 8px var(--star)" : undefined,
          }}
        />
      ))}
    </div>
  );
}

/* ---------------- Pira Delal (Zakho bridge) ---------------- */

const BW = 160;
const BH = 76;
const WATER_Y = 56;

function bridgeColumns() {
  // one large central parabolic arch + 4 smaller round arches
  const arches = [
    { cx: 80, hw: 20, h: 34, para: true },
    { cx: 46, hw: 11, h: 17, para: false },
    { cx: 114, hw: 11, h: 17, para: false },
    { cx: 20, hw: 8, h: 12, para: false },
    { cx: 140, hw: 8, h: 12, para: false },
  ];

  const cols: { x: number; top: number; openTop: number | null }[] = [];
  for (let x = 0; x < BW; x++) {
    // deck rises toward the centre arch
    const dist = Math.abs(x - 80);
    const deck = 24 + Math.min(12, Math.round(dist * 0.14));
    let openTop: number | null = null;
    for (const a of arches) {
      const dx = x - a.cx;
      if (Math.abs(dx) < a.hw) {
        const t = dx / a.hw;
        const rise = a.para
          ? a.h * Math.pow(1 - t * t, 0.62)
          : a.h * Math.sqrt(Math.max(0, 1 - t * t));
        const top = WATER_Y - Math.round(rise);
        if (openTop === null || top < openTop) openTop = top;
      }
    }
    cols.push({ x, top: deck, openTop });
  }
  return cols;
}

export function PiraDelal({ night = false, lit = false }: { night?: boolean; lit?: boolean }) {
  const cols = useMemo(bridgeColumns, []);
  const stone = night ? (lit ? "#e8c377" : "#8f7b55") : "#d9bd7d";
  const stoneDark = night ? (lit ? "#bd922f" : "#6b5b3d") : "#b3945a";
  const deck = night ? (lit ? "#f6dda1" : "#a8946a") : "#e7d3a2";

  return (
    <svg
      viewBox={`0 0 ${BW} ${BH}`}
      className="pixelated absolute inset-x-0 bottom-0 w-full"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      style={{ height: "62%", transition: "filter .6s", filter: lit ? "drop-shadow(0 0 8px #f0c25a)" : undefined }}
      aria-hidden="true"
    >
      {/* distant hills */}
      <rect x={0} y={38} width={BW} height={4} fill={night ? "#1c3140" : "#4b7a4a"} />
      {/* river */}
      <rect x={0} y={WATER_Y} width={BW} height={BH - WATER_Y} fill={night ? "#123a49" : "#2f8f9c"} />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={(i * 41) % BW}
          y={WATER_Y + 4 + i * 3}
          width={26}
          height={1}
          fill={night ? "#2b6d7d" : "#7fd0d8"}
          opacity={0.7}
        />
      ))}
      {/* green banks */}
      <rect x={0} y={42} width={26} height={WATER_Y - 42} fill={night ? "#173428" : "#3f7f3f"} />
      <rect x={BW - 26} y={42} width={26} height={WATER_Y - 42} fill={night ? "#173428" : "#3f7f3f"} />
      {/* stone body — always render deck strip even where arches open */}
      {cols.map((c) => {
        const deckTop    = c.top;            // top of the road deck
        const deckBot    = c.top + 4;        // deck is 4px thick
        const archOpen   = c.openTop;        // bottom of arch opening (null = solid)
        const solidBot   = archOpen ?? WATER_Y + 2;
        const bodyHeight = solidBot - deckBot;

        return (
          <g key={c.x}>
            {/* always draw the deck (road surface) across the full width */}
            <rect x={c.x} y={deckTop} width={1.02} height={4} fill={deck} />

            {/* draw solid stone below deck down to arch opening / water */}
            {bodyHeight > 0 && (
              <rect x={c.x} y={deckBot} width={1.02} height={bodyHeight} fill={stone} />
            )}

            {/* horizontal mortar lines on solid section */}
            {[12, 20, 28, 36, 44].map((y) =>
              y > deckBot && y < solidBot ? (
                <rect key={y} x={c.x} y={y} width={1.02} height={0.6} fill={stoneDark} opacity={0.65} />
              ) : null,
            )}

            {/* vertical mortar every ~9 cols */}
            {(c.x + Math.floor(c.top)) % 9 === 0 && bodyHeight > 2 ? (
              <rect x={c.x} y={deckBot} width={0.6} height={Math.max(0, bodyHeight - 2)} fill={stoneDark} opacity={0.45} />
            ) : null}
          </g>
        );
      })}
      {/* rocks in the water */}
      {[14, 60, 96, 132].map((x, i) => (
        <rect key={x} x={x} y={WATER_Y + 2 + i} width={5} height={2} fill={night ? "#20505d" : "#8a8674"} />
      ))}
    </svg>
  );
}

/* ---------------- Erbil Citadel ---------------- */

const CW = 160;
const CH = 90;

export function ErbilCitadel({ glow = false, night = false }: { glow?: boolean; night?: boolean }) {
  const facade = night ? "#6b4a34" : "#d79f63";
  const facadeAlt = night ? "#7d573c" : "#c98a4f";
  const hill = night ? "#4a3524" : "#b9884f";
  const roof = night ? "#54392a" : "#a9713f";

  const cols = useMemo(() => {
    const out: { x: number; top: number }[] = [];
    for (let x = 0; x < CW; x++) {
      const t = (x - 80) / 70;
      if (Math.abs(t) >= 1) {
        out.push({ x, top: CH });
        continue;
      }
      const top = 56 - Math.round(20 * Math.sqrt(1 - t * t));
      out.push({ x, top });
    }
    return out;
  }, []);

  return (
    <svg
      viewBox={`0 0 ${CW} ${CH}`}
      className="pixelated absolute inset-x-0 bottom-0 w-full"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      style={{ height: "70%", filter: glow ? "drop-shadow(0 0 10px #f0c25a)" : undefined }}
      aria-hidden="true"
    >
      {/* oval tell */}
      {cols.map((c) => (
        <rect key={c.x} x={c.x} y={c.top} width={1.02} height={CH - c.top} fill={hill} />
      ))}
      {/* ring of packed 19th-century façades acting as the outer wall */}
      {cols.map((c) =>
        c.top < CH ? (
          <g key={`f${c.x}`}>
            <rect x={c.x} y={c.top - 16} width={1.02} height={16} fill={c.x % 7 < 4 ? facade : facadeAlt} />
            <rect x={c.x} y={c.top - 16} width={1.02} height={1.4} fill={roof} />
            {c.x % 5 === 2 ? <rect x={c.x} y={c.top - 11} width={1.6} height={4} fill={night ? "#f5c96a" : "#5d3a26"} /> : null}
          </g>
        ) : null,
      )}
      {/* densely packed rooftops above the wall */}
      {Array.from({ length: 16 }, (_, i) => {
        const x = 22 + i * 7.4;
        const t = (x - 80) / 70;
        const base = 40 - Math.round(20 * Math.sqrt(Math.max(0, 1 - t * t)));
        return (
          <g key={`r${i}`}>
            <rect x={x} y={base - 7 - (i % 3) * 2} width={6} height={9 + (i % 3) * 2} fill={i % 2 ? facadeAlt : facade} />
            <rect x={x} y={base - 7 - (i % 3) * 2} width={6} height={1.4} fill={roof} />
          </g>
        );
      })}
      {/* four minarets */}
      {[40, 62, 100, 122].map((x, i) => (
        <g key={`m${x}`}>
          <rect x={x} y={16 - (i % 2) * 4} width={4} height={26 + (i % 2) * 4} fill={night ? "#8a6141" : "#e7c68d"} />
          <rect x={x} y={22 - (i % 2) * 4} width={4} height={1.2} fill={roof} />
          <rect x={x + 1} y={12 - (i % 2) * 4} width={2} height={4} fill={night ? "#5d4029" : "#c99a55"} />
        </g>
      ))}
      {/* Grand Gate: pointed Islamic arch, two driveways */}
      <rect x={68} y={44} width={24} height={CH - 44} fill={facadeAlt} />
      <rect x={68} y={44} width={24} height={2} fill={roof} />
      <path d="M74 90 L74 62 L80 54 L86 62 L86 90 Z" fill={night ? "#20140d" : "#3d2216"} />
      <rect x={62} y={78} width={8} height={2} fill={hill} />
      <rect x={90} y={78} width={8} height={2} fill={hill} />
      {/* Kurdish flag at the very top centre */}
      <rect x={79} y={2} width={1.4} height={16} fill="#7a6144" />
      <rect x={81} y={3} width={16} height={3.2} fill="#e4272f" />
      <rect x={81} y={6.2} width={16} height={3.2} fill="#f4f2ee" />
      <rect x={81} y={9.4} width={16} height={3.2} fill="#2c9e4b" />
      <circle cx={89} cy={7.8} r={2.4} fill="#f5c518" />
    </svg>
  );
}
