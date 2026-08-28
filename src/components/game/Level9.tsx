import { useCallback, useMemo, useRef, useState } from "react";
import { Screen, PixelButton } from "@/components/game/ui";
import { BlinkingStars } from "@/components/pixel/Scenery";
import { sfx } from "@/lib/useSound";


const LETTER_DOTS: Record<string, [number, number][]> = {
  E: [[2, 0], [0, 0], [0, 2], [1, 2], [0, 4], [2, 4]],
  R: [[0, 4], [0, 0], [2, 0], [2, 2], [0, 2], [2, 4]],
  I: [ [1, 0], [1, 4],],
  V: [[0, 0], [1, 4], [2, 0]],
  A: [[0, 4], [1, 0], [2, 4], [2, 2], [0, 2]],
  N: [[0, 4], [0, 0], [2, 4], [2, 0]],
};

const NAME = ["E", "R", "I", "V", "A", "N"];
const LETTER_W = 11.5, LETTER_GAP = 2.7, LETTER_H = 26, TOP_Y = 10;

type Dot = { x: number; y: number; letterKey: string };

function buildDots(): Dot[] {
  const rowTotalW = NAME.length * LETTER_W + (NAME.length - 1) * LETTER_GAP;
  const startX = (100 - rowTotalW) / 2;
  const dots: Dot[] = [];
  NAME.forEach((letter, ci) => {
    const originX = startX + ci * (LETTER_W + LETTER_GAP);
    for (const [gx, gy] of LETTER_DOTS[letter]!) {
      dots.push({
        x: originX + gx * (LETTER_W / 2),
        y: TOP_Y + gy * (LETTER_H / 4),
        letterKey: String(ci),
      });
    }
  });
  return dots;
}

type Firework = { id: number; x: number; y: number };
const FW_COLORS = ["#f2d778", "#e8879a", "#fff3c9", "#8fd6c9"];

export function Level9({ onComplete }: { onComplete: () => void }) {
  const dots = useMemo(buildDots, []);
  const [shotCount, setShotCount] = useState(0);
  const [fireworks, setFireworks] = useState<Firework[]>([]);
  const [recoil, setRecoil] = useState(false);
  const [muzzleFlash, setMuzzleFlash] = useState(false);
  const [finished, setFinished] = useState(false);
  const fwId = useRef(0);
  const busyRef = useRef(false);

  const currentDot = dots[shotCount];
  const done = shotCount >= dots.length;

  const shoot = useCallback(() => {
    if (busyRef.current || done || !currentDot) return;
    busyRef.current = true;

    sfx.shoot();
    setRecoil(true);
    setMuzzleFlash(true);
    setTimeout(() => setRecoil(false), 180);
    setTimeout(() => setMuzzleFlash(false), 180);

    const id = fwId.current++;
    const { x, y } = currentDot;
    setFireworks((prev) => [...prev, { id, x, y }]);
    setTimeout(() => setFireworks((prev) => prev.filter((f) => f.id !== id)), 700);

    setTimeout(() => {
      setShotCount((c) => {
        const next = c + 1;
        if (next >= dots.length) {
          sfx.win();
          setTimeout(() => setFinished(true), 650);
        }
        return next;
      });
      busyRef.current = false;
    }, 130);
  }, [currentDot, done, dots.length]);

  const letterGuides = useMemo(() => {
    const byLetter = new Map<string, Dot[]>();
    dots.forEach((d) => {
      const arr = byLetter.get(d.letterKey) ?? [];
      arr.push(d);
      byLetter.set(d.letterKey, arr);
    });
    return [...byLetter.entries()];
  }, [dots]);

  const letterPolylines = useMemo(() => {
    const byLetter = new Map<string, Dot[]>();
    dots.forEach((d, i) => {
      if (i >= shotCount) return;
      const arr = byLetter.get(d.letterKey) ?? [];
      arr.push(d);
      byLetter.set(d.letterKey, arr);
    });
    return [...byLetter.entries()];
  }, [dots, shotCount]);

  return (
    <Screen sky="night" className="select-none">
      <img
        src="/erivan/scene.jpg"
        alt=""
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl"
        draggable={false}
      />
      <div className="absolute inset-0 bg-black/55" />

      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden"
        style={{
          width: "min(100vw, 56.25vh)",
          height: "min(100vh, 177.78vw)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
        }}
      >
        <img src="/erivan/scene.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        <div className="absolute inset-0 bg-black/10" />
        <BlinkingStars count={16} />

        <div className="pointer-events-none absolute left-1/2 top-3 z-30 flex -translate-x-1/2 flex-col items-center gap-1">
          <div className="pixel-box bg-[var(--panel)] px-3 py-1 text-[0.5rem] text-[var(--panel-ink)] sm:text-[0.65rem]">
            {done ? "Her name is complete 💛" : `Shoot the stars ✦ ${shotCount} / ${dots.length}`}
          </div>
        </div>

        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          {letterGuides.map(([key, pts]) => (
            <polyline
              key={`guide-${key}`}
              points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
              fill="none"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth={0.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1.2 1.6"
            />
          ))}
          {letterPolylines.map(([key, pts]) =>
            pts.length >= 2 ? (
              <polyline
                key={key}
                points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke="var(--gold)"
                strokeWidth={0.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.95}
                style={{ filter: "drop-shadow(0 0 2px rgba(242,215,120,0.8))" }}
              />
            ) : null,
          )}
        </svg>

        {dots.map((d, i) => {
          const shot = i < shotCount;
          const active = i === shotCount;
          return (
            <div
              key={i}
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: `${d.x}%`,
                top: `${d.y}%`,
                width: active ? 16 : 11,
                height: active ? 16 : 11,
                background: shot
                  ? "var(--gold)"
                  : active
                    ? "radial-gradient(circle, #fff8d8, #f2d778 60%, transparent 100%)"
                    : "rgba(242,215,120,0.16)",
                border: shot ? "none" : active ? "none" : "1.5px solid rgba(242,215,120,0.85)",
                boxShadow: shot
                  ? "0 0 8px 2px rgba(242,215,120,0.7)"
                  : active
                    ? "0 0 16px 5px rgba(242,215,120,0.8)"
                    : "0 0 4px rgba(242,215,120,0.35)",
              }}
            >
              {active && <div className="animate-dot-pulse absolute inset-0 rounded-full bg-[var(--gold)] opacity-60" />}
            </div>
          );
        })}

        {fireworks.map((f) => (
          <div key={f.id} className="pointer-events-none absolute z-20" style={{ left: `${f.x}%`, top: `${f.y}%` }}>
            {Array.from({ length: 7 }).map((_, i) => {
              const angle = (i / 7) * Math.PI * 2;
              const dist = 22;
              return (
                <span
                  key={i}
                  className="animate-firework-once absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  style={{
                    left: `${Math.cos(angle) * dist}px`,
                    top: `${Math.sin(angle) * dist}px`,
                    background: FW_COLORS[i % FW_COLORS.length],
                    color: FW_COLORS[i % FW_COLORS.length],
                  }}
                />
              );
            })}
          </div>
        ))}

        <div
          className="absolute bottom-0 right-[2%] z-20"
          style={{ height: "44%", aspectRatio: "671 / 1396" }}
        >
          <img
            src="/erivan/shooter.png"
            alt="A young man taking aim, ready to fire"
            draggable={false}
            className={`h-full w-full object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)] ${recoil ? "animate-gun-recoil" : ""}`}
          />
          {muzzleFlash && (
            <div className="absolute" style={{ left: "3%", top: "1%", width: "18%", aspectRatio: "1" }}>
              <div
                className="animate-muzzle-flash h-full w-full rounded-full"
                style={{ background: "radial-gradient(circle, #fff8d8, #f9d879 45%, transparent 72%)" }}
              />
            </div>
          )}
        </div>

        {!done && (
          <button
            type="button"
            aria-label="Shoot"
            onClick={shoot}
            className="absolute inset-0 z-10 cursor-crosshair"
          />
        )}

        {finished && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-8 bg-black/55 px-4">
            <div
              className="animate-name-reveal text-center text-[1.6rem] text-[var(--gold)] sm:text-[2.4rem]"
              style={{ textShadow: "0 0 18px rgba(242,215,120,0.6), 3px 3px 0 rgba(0,0,0,0.5)" }}
            >
              ERIVAN
            </div>
            <p className="max-w-[26rem] px-2 text-center text-[0.55rem] leading-[2] text-[var(--panel-ink)] sm:text-[0.7rem]">
              Written in fire, across the mountains, for you. 💛
            </p>
            <PixelButton variant="gold" onClick={onComplete}>
              Continue ▸
            </PixelButton>
          </div>
        )}
      </div>
    </Screen>
  );
}
