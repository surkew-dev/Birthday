import { useMemo } from "react";

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export function PixelSky({ night = false }: { night?: boolean }) {
  const r = useMemo(() => rand(7), []);
  const stars = useMemo(
    () =>
      Array.from({ length: 70 }).map(() => ({
        left: r() * 100,
        top: r() * 92,
        size: r() > 0.75 ? 5 : 3,
        delay: r() * 4,
        dur: 2 + r() * 3,
      })),
    [r],
  );
  const hearts = useMemo(
    () =>
      Array.from({ length: 16 }).map(() => ({
        left: r() * 96,
        delay: r() * 14,
        dur: 14 + r() * 12,
        scale: 0.6 + r() * 0.9,
      })),
    [r],
  );

  return (
    <div className={`pixel-sky ${night ? "pixel-sky--night" : ""}`} aria-hidden>
      {stars.map((s, i) => (
        <span
          key={i}
          className="pixel-star"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dur}s`,
          }}
        />
      ))}
      {hearts.map((h, i) => (
        <span
          key={i}
          className="pixel-heart"
          style={{
            left: `${h.left}%`,
            animationDelay: `${h.delay}s`,
            animationDuration: `${h.dur}s`,
            transform: `scale(${h.scale})`,
          }}
        />
      ))}
      <div className="pixel-clouds">
        {[
          { l: 4, b: 2, w: 200, d: 0 },
          { l: 30, b: 8, w: 130, d: 3 },
          { l: 62, b: 1, w: 240, d: 6 },
          { l: 84, b: 10, w: 150, d: 1.5 },
        ].map((c, i) => (
          <span
            key={i}
            className="pixel-cloud"
            style={{ left: `${c.l}%`, bottom: `${c.b}%`, width: c.w, animationDelay: `${c.d}s` }}
          />
        ))}
      </div>
    </div>
  );
}

export function Sparkles({ x, y }: { x: number; y: number }) {
  return (
    <span className="pixel-sparkle-burst" style={{ left: x, top: y }} aria-hidden>
      {Array.from({ length: 8 }).map((_, i) => (
        <i key={i} style={{ transform: `rotate(${i * 45}deg) translateY(-14px)` }} />
      ))}
    </span>
  );
}
