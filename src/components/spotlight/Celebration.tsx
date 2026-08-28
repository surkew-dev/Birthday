import { useEffect, useMemo, useState } from "react";

export function RatingStars({ animate = true, size = "text-3xl" }: { animate?: boolean; size?: string }) {
  const [shown, setShown] = useState(animate ? 0 : 5);
  useEffect(() => {
    if (!animate) return;
    const timers = [1, 2, 3, 4, 5].map((n) => setTimeout(() => setShown(n), n * 260));
    return () => timers.forEach(clearTimeout);
  }, [animate]);

  return (
    <div className={`flex justify-center gap-1 ${size}`} aria-label="5 out of 5 stars">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={i < shown ? "anim-star-pop text-gold" : "opacity-20"} aria-hidden="true">
          ★
        </span>
      ))}
    </div>
  );
}

export function Confetti({ pieces = 40 }: { pieces?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => ({
        left: (i * 97) % 100,
        delay: ((i * 31) % 40) / 10,
        dur: 3 + ((i * 17) % 30) / 10,
        color: ["#ffd76e", "#ff9ec4", "#b98af5", "#8ce0c0", "#ffffff"][i % 5]!,
        heart: i % 4 === 0,
      })),
    [pieces],
  );
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {bits.map((b, i) =>
        b.heart ? (
          <span
            key={i}
            className="anim-confetti absolute text-sm"
            style={{ left: `${b.left}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s` }}
          >
            💖
          </span>
        ) : (
          <span
            key={i}
            className="anim-confetti absolute"
            style={{
              left: `${b.left}%`,
              width: 8,
              height: 8,
              backgroundColor: b.color,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.dur}s`,
            }}
          />
        ),
      )}
    </div>
  );
}
