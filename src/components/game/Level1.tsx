import { useCallback, useEffect, useRef, useState } from "react";
import { BlinkingStars, DriftingClouds, FloatingHearts, PiraDelal } from "@/components/pixel/Scenery";
import { Boy, Girl, PixelButton, ProgressHearts, Screen, SpeechBubble } from "@/components/game/ui";
import { sfx } from "@/lib/useSound";

// ── Generated maze: rooms connected by thin walls (proper line-maze) ───────
// Bigger & more intricate than a hand-drawn grid, and since walls are thin
// lines (not whole cells), each room — and the characters standing in it —
// renders larger on screen.
const ROOM_COLS = 13;
const ROOM_ROWS = 9;

type Side = "N" | "E" | "S" | "W";
type Cell = { N: boolean; E: boolean; S: boolean; W: boolean };

function generateMaze(rows: number, cols: number, seed: number): Cell[][] {
  // small seeded PRNG so the maze is complex but reproducible
  let s = seed >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const grid: Cell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ N: true, E: true, S: true, W: true }))
  );
  const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));

  const opposite: Record<Side, Side> = { N: "S", S: "N", E: "W", W: "E" };
  const deltas: Record<Side, [number, number]> = { N: [-1, 0], S: [1, 0], E: [0, 1], W: [0, -1] };

  const stack: [number, number][] = [[0, 0]];
  visited[0]![0] = true;

  while (stack.length) {
    const [r, c] = stack[stack.length - 1]!;
    const sides: Side[] = (["N", "E", "S", "W"] as Side[]).sort(() => rand() - 0.5);
    let moved = false;
    for (const side of sides) {
      const [dr, dc] = deltas[side];
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || visited[nr]![nc]) continue;
      grid[r]![c]![side] = false;
      grid[nr]![nc]![opposite[side]] = false;
      visited[nr]![nc] = true;
      stack.push([nr, nc]);
      moved = true;
      break;
    }
    if (!moved) stack.pop();
  }
  return grid;
}

const MAZE  = generateMaze(ROOM_ROWS, ROOM_COLS, 20260803);
const START = { r: 0, c: 0 };
const EXIT  = { r: ROOM_ROWS - 1, c: ROOM_COLS - 1 };

const DIRS: Record<string, { dr: number; dc: number; side: Side }> = {
  ArrowUp:    { dr: -1, dc:  0, side: "N" },
  ArrowDown:  { dr:  1, dc:  0, side: "S" },
  ArrowLeft:  { dr:  0, dc: -1, side: "W" },
  ArrowRight: { dr:  0, dc:  1, side: "E" },
  w: { dr: -1, dc:  0, side: "N" },
  s: { dr:  1, dc:  0, side: "S" },
  a: { dr:  0, dc: -1, side: "W" },
  d: { dr:  0, dc:  1, side: "E" },
};

// thin wall-line thickness, in px — independent of cell size, always crisp & thin
const WALL_PX = 3;

export function Level1({ onComplete }: { onComplete: () => void }) {
  const [pos, setPos]   = useState(START);
  const [moves, setMoves] = useState(0);
  const [won, setWon]   = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const move = useCallback((dr: number, dc: number) => {
    if (won) return;
    setPos(prev => {
      const side: Side | null = dr === -1 ? "N" : dr === 1 ? "S" : dc === -1 ? "W" : dc === 1 ? "E" : null;
      if (!side) return prev;
      const cell = MAZE[prev.r]?.[prev.c];
      if (!cell || cell[side]) { sfx.error(); return prev; }
      const nr = prev.r + dr;
      const nc = prev.c + dc;
      sfx.blip();
      setMoves(m => m + 1);
      if (nr === EXIT.r && nc === EXIT.c) { sfx.win(); setWon(true); }
      return { r: nr, c: nc };
    });
  }, [won]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const d = DIRS[e.key];
      if (d) { e.preventDefault(); move(d.dr, d.dc); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0]!;
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0]!;
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) < 14 && Math.abs(dy) < 14) return;
    if (Math.abs(dx) > Math.abs(dy)) move(0, dx > 0 ? 1 : -1);
    else move(dy > 0 ? 1 : -1, 0);
  };

  // cell size: fewer, larger rooms than before → bigger characters on screen
  const cellPx = `min(${Math.floor(92 / ROOM_COLS)}vw, 60px)`;

  return (
    <Screen sky="night" className="touch-none">
      <BlinkingStars count={60} bright />
      <PiraDelal night lit={won} />
      <DriftingClouds />
      <FloatingHearts count={6} />
      <ProgressHearts level={1} />

      <div
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-1"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <h1 className="text-center text-[0.5rem] text-[var(--gold)] sm:text-[0.75rem]">
          Find My Way 🌹
        </h1>

        {!won ? (
          <>
            {/* ── Maze: rooms with thin wall-lines on shared edges ── */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${ROOM_COLS}, ${cellPx})`,
                gridTemplateRows:    `repeat(${ROOM_ROWS}, ${cellPx})`,
                gap: 0,
                imageRendering: "pixelated",
                border: "2px solid #4a2a6e",
                boxSizing: "border-box",
              }}
            >
              {MAZE.map((row, r) =>
                row.map((cell, c) => {
                  const isPlayer = pos.r === r && pos.c === c;
                  const isExit   = EXIT.r === r && EXIT.c === c;

                  // ── FLOOR ── soft cream/sand path
                  const floorBg = (r + c) % 2 === 0 ? "#e8dfc0" : "#ddd4a8";
                  const wallBar: React.CSSProperties = {
                    position: "absolute",
                    background: "linear-gradient(180deg, #c9a040, #8B6914)",
                    borderRadius: 1.5,
                    zIndex: 3,
                  };
                  return (
                    <div
                      key={`${r}-${c}`}
                      style={{
                        width: cellPx, height: cellPx,
                        background: isExit && !isPlayer ? "#fff4c2" : floorBg,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        position: "relative",
                        boxSizing: "border-box",
                      }}
                    >
                      {isExit && !isPlayer && (
                        <Girl style={{ width: "98%", height: "98%", zIndex: 5 }} />
                      )}
                      {isPlayer && (
                        <Boy style={{ width: "98%", height: "98%", zIndex: 10 }} />
                      )}
                      {/* soft glow at exit to make it visible */}
                      {isExit && !isPlayer && (
                        <div style={{
                          position: "absolute", inset: 0,
                          boxShadow: "0 0 6px 2px rgba(255,215,0,0.35)",
                          pointerEvents: "none",
                        }} />
                      )}
                      {/* thin walls — only on sides where a wall actually exists */}
                      {cell.N && <div style={{ ...wallBar, top: 0, left: 0, right: 0, height: WALL_PX }} />}
                      {cell.S && <div style={{ ...wallBar, bottom: 0, left: 0, right: 0, height: WALL_PX }} />}
                      {cell.W && <div style={{ ...wallBar, top: 0, bottom: 0, left: 0, width: WALL_PX }} />}
                      {cell.E && <div style={{ ...wallBar, top: 0, bottom: 0, right: 0, width: WALL_PX }} />}
                    </div>
                  );
                })
              )}
            </div>

            {/* HUD */}
            <div className="flex items-center gap-1 sm:gap-4">
              <span className="text-[0.32rem] text-[var(--panel-ink)] sm:text-[0.42rem]">
                Arrow keys / Swipe to move
              </span>
              <span
                className="bg-[var(--panel)] px-2 py-0.5 text-[0.32rem] text-[var(--panel-ink)] sm:text-[0.42rem]"
                style={{ border: "1px solid var(--panel-border)" }}
              >
                Moves: {moves}
              </span>
            </div>

            {/* D-pad — mobile only */}
            <div className="flex flex-col items-center gap-1 sm:hidden">
              <PixelButton variant="ghost" onClick={() => move(-1, 0)}>▲</PixelButton>
              <div className="flex gap-1">
                <PixelButton variant="ghost" onClick={() => move(0, -1)}>◀</PixelButton>
                <PixelButton variant="ghost" onClick={() => move(1, 0)}>▼</PixelButton>
                <PixelButton variant="ghost" onClick={() => move(0, 1)}>▶</PixelButton>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-5">
            <div className="flex items-end justify-center gap-0 sm:gap-3">
              <Boy className="h-[27vh] w-auto max-w-[38vw] object-contain" />
              <Girl className="h-[27vh] w-auto max-w-[38vw] object-contain" sparkle />
            </div>
            <SpeechBubble>
              I&apos;d cross a thousand bridges just to find you, Erivan. 🌹
            </SpeechBubble>
            <PixelButton onClick={onComplete}>Next ▸</PixelButton>
          </div>
        )}
      </div>
    </Screen>
  );
}
