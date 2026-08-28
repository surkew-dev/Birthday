import { useMemo } from "react";
import type { Level } from "@/spotlight/game/data";

interface Props {
  sky: [string, string, string];
  ground?: string | undefined;
  variant?: "menu" | "level" | undefined;
  level?: Level | undefined;
}

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function PixelBackground({ sky, ground, variant = "menu", level }: Props) {
  const decor = useMemo(() => {
    const r = rand((level?.id ?? 0) * 37 + 11);
    return {
      stars: Array.from({ length: 46 }, () => ({
        left: r() * 100,
        top: r() * 70,
        size: 2 + Math.round(r() * 3),
        delay: r() * 3,
      })),
      hearts: Array.from({ length: 14 }, () => ({
        left: r() * 100,
        top: 10 + r() * 80,
        delay: r() * 4,
        scale: 0.6 + r() * 0.9,
      })),
      clouds: Array.from({ length: 5 }, () => ({
        top: 8 + r() * 55,
        w: 90 + r() * 140,
        dur: 40 + r() * 60,
        delay: -r() * 60,
        opacity: 0.25 + r() * 0.4,
      })),
    };
  }, [level?.id]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{ background: `linear-gradient(180deg, ${sky[0]} 0%, ${sky[1]} 52%, ${sky[2]} 100%)` }}
      />
      {decor.stars.map((s, i) => (
        <span
          key={`s${i}`}
          className="anim-twinkle absolute bg-white"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
      {decor.clouds.map((c, i) => (
        <span
          key={`c${i}`}
          className="anim-drift absolute"
          style={{
            top: `${c.top}%`,
            animationDuration: `${c.dur}s`,
            animationDelay: `${c.delay}s`,
            opacity: c.opacity,
          }}
        >
          <span className="block bg-white/70" style={{ width: c.w, height: 14 }} />
          <span className="ml-6 block bg-white/70" style={{ width: c.w * 0.6, height: 12 }} />
        </span>
      ))}
      {decor.hearts.map((h, i) => (
        <span
          key={`h${i}`}
          className="anim-float absolute text-lg"
          style={{
            left: `${h.left}%`,
            top: `${h.top}%`,
            animationDelay: `${h.delay}s`,
            transform: `scale(${h.scale})`,
            opacity: 0.75,
          }}
        >
          💗
        </span>
      ))}
      {variant === "level" && ground && (
        <>
          <div className="absolute inset-x-0 bottom-0 h-[22vh]" style={{ backgroundColor: ground }} />
          <div className="absolute inset-x-0 bottom-[22vh] h-3" style={{ backgroundColor: "#00000055" }} />
          {level?.id === 4 && (
            <svg viewBox="0 0 200 60" className="absolute inset-x-0 bottom-[20vh] w-full" preserveAspectRatio="none">
              <path d="M0 60 L30 18 L52 40 L80 8 L110 44 L140 20 L170 46 L200 22 L200 60 Z" fill="#3a1f2e" />
            </svg>
          )}
          {level?.id === 3 && (
            <div className="absolute inset-x-0 bottom-[20vh] flex justify-around text-2xl">
              <span>🌷</span>
              <span>🦋</span>
              <span>🌼</span>
              <span>🧺</span>
              <span>🌸</span>
            </div>
          )}
          {level?.id === 1 && (
            <div className="absolute inset-x-0 bottom-[20vh] flex justify-around text-2xl">
              <span>☕</span>
              <span>🪑</span>
              <span>🍰</span>
              <span>💗</span>
            </div>
          )}
          {level?.id === 2 && (
            <div className="absolute inset-x-0 top-4 flex justify-around text-2xl opacity-80">
              <span>🕯️</span>
              <span>✨</span>
              <span>🕯️</span>
            </div>
          )}
          {level?.id === 5 && (
            <div className="absolute inset-x-0 top-4 flex justify-around text-2xl">
              <span>🎈</span>
              <span>🎊</span>
              <span>🎈</span>
              <span>🎉</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
