import { useCallback, useEffect, useRef, useState } from "react";
import { BlinkingStars, DriftingClouds, FloatingHearts } from "@/components/pixel/Scenery";
import { PixelButton, Screen, SpeechBubble } from "@/components/game/ui";
import { sfx } from "@/lib/useSound";

// ─────────────────────────────────────────────────────────────────────────────
// LEVEL 6 — "Kurdish Crush" 🌹
// Match-3 game using Kurdish cultural PNG icons as tiles.
// Board: 7 cols × 8 rows. Goal: 30 matches to win.
// Rules:
//   • Tap a tile to select it (gold ring). Tap an adjacent tile to swap.
//   • If swap creates a match-3+ (H or V), tiles burst and fall. Otherwise swap reverses.
//   • Cascades: after tiles fall new ones drop from top; check again.
//   • Special: match 4 in a row = "Bomb" tile (explodes 3×3). Match 5 = "Star" (clears row+col).
// ─────────────────────────────────────────────────────────────────────────────

const COLS = 6;
const ROWS = 7;
const TILE_SIZE = 72; // px — bigger, clearer tiles
const GOAL_MATCHES = 25;

// ── Tile types ────────────────────────────────────────────────────────────────
const TILES = [
  { id: "tea",        src: "/candy/tea.png",         label: "Çay"      },
  { id: "klash",      src: "/candy/klash.png",       label: "Klash"    },
  { id: "gull",       src: "/candy/gull.png",        label: "Gul"      },
  { id: "jamadani",   src: "/candy/jamadani.png",    label: "Jamadanî" },
  { id: "klaw",       src: "/candy/klaw.png",        label: "Klaw"     },
  { id: "hanar",      src: "/candy/hanar.png",       label: "Hanar"    },
  { id: "belt",       src: "/candy/belt.png",        label: "Gold"   },
  { id: "coffe",      src: "/candy/coffe.png",       label: "Qehwe"    },
  { id: "gulabaroja", src: "/candy/gulabaroja.png",  label: "gulabaroja" },
  { id: "hands",      src: "/candy/hands.png",       label: "Dest"     },
  { id: "qelat",      src: "/candy/qelat.png",       label: "Qela"    },
  { id: "zakho",      src: "/candy/zakho.png",       label: "Zakho"    },
] as const;

type TileId = (typeof TILES)[number]["id"];

// Preload all images at module level
if (typeof window !== "undefined") {
  TILES.forEach(t => { const i = new Image(); i.src = t.src; });
}

const TILE_MAP = Object.fromEntries(TILES.map(t => [t.id, t])) as Record<TileId, (typeof TILES)[number]>;

type Cell = {
  id: TileId;
  key: number;         // unique render key so React re-mounts on swap
  special?: "bomb" | "star" | null;
  exploding?: boolean;
  falling?: boolean;
  newborn?: boolean;
};

let globalKey = 1;
const nextKey = () => ++globalKey;

const randTile = (): TileId => TILES[Math.floor(Math.random() * TILES.length)]!.id;

// ── Does at least one adjacent swap anywhere on the board create a match? ────
function hasAnyMove(grid: Cell[][]): boolean {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (c < COLS - 1) {
        const test = cloneGrid(grid);
        [test[r]![c], test[r]![c + 1]] = [test[r]![c + 1]!, test[r]![c]!];
        if (findMatches(test).length > 0) return true;
      }
      if (r < ROWS - 1) {
        const test = cloneGrid(grid);
        [test[r]![c], test[r + 1]![c]] = [test[r + 1]![c]!, test[r]![c]!];
        if (findMatches(test).length > 0) return true;
      }
    }
  }
  return false;
}

// ── Build initial board without pre-existing matches, and guaranteed to
//    have at least one legal move (otherwise the player is stuck at 0
//    matches forever, which is exactly the "nothing crushes" bug) ──────────
function buildBoard(): Cell[][] {
  let grid: Cell[][];
  let attempts = 0;
  do {
    attempts++;
    grid = Array.from({ length: ROWS }, () =>
      Array.from({ length: COLS }, () => ({ id: randTile(), key: nextKey() }))
    );
    // Clear pre-existing matches by replacing offenders
    for (let safety = 0; safety < 8; safety++) {
      let clean = true;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const id = grid[r]![c]!.id;
          const hMatch = c >= 2 && grid[r]![c-1]!.id === id && grid[r]![c-2]!.id === id;
          const vMatch = r >= 2 && grid[r-1]![c]!.id === id && grid[r-2]![c]!.id === id;
          if (hMatch || vMatch) {
            // Pick a different tile
            let newId = randTile();
            let tries = 0;
            while (newId === id && tries++ < 20) newId = randTile();
            grid[r]![c] = { id: newId, key: nextKey() };
            clean = false;
          }
        }
      }
      if (clean) break;
    }
  } while (!hasAnyMove(grid) && attempts < 40);
  return grid;
}

// ── Find all matches in a grid snapshot ──────────────────────────────────────
type MatchGroup = { cells: [number, number][]; length: number };

function findMatches(grid: Cell[][]): MatchGroup[] {
  const groups: MatchGroup[] = [];

  // Horizontal
  for (let r = 0; r < ROWS; r++) {
    let c = 0;
    while (c < COLS) {
      let len = 1;
      while (c + len < COLS && grid[r]![c+len]!.id === grid[r]![c]!.id) len++;
      if (len >= 3) {
        groups.push({ cells: Array.from({ length: len }, (_, i) => [r, c+i] as [number,number]), length: len });
      }
      c += len;
    }
  }

  // Vertical
  for (let c = 0; c < COLS; c++) {
    let r = 0;
    while (r < ROWS) {
      let len = 1;
      while (r + len < ROWS && grid[r+len]![c]!.id === grid[r]![c]!.id) len++;
      if (len >= 3) {
        groups.push({ cells: Array.from({ length: len }, (_, i) => [r+i, c] as [number,number]), length: len });
      }
      r += len;
    }
  }

  return groups;
}

// ── Are two cells adjacent? ───────────────────────────────────────────────────
function adjacent(a: [number,number], b: [number,number]) {
  return (Math.abs(a[0]-b[0]) + Math.abs(a[1]-b[1])) === 1;
}

// ── Deep-clone grid ──────────────────────────────────────────────────────────
function cloneGrid(g: Cell[][]): Cell[][] {
  return g.map(row => row.map(cell => ({ ...cell })));
}

// ── Explode matched cells; apply specials ─────────────────────────────────────
function applyExplosion(grid: Cell[][], groups: MatchGroup[]): { next: Cell[][], matched: number } {
  const toExplode = new Set<string>();
  let bonusCells: [number,number][] = [];

  for (const g of groups) {
    for (const [r,c] of g.cells) toExplode.add(`${r},${c}`);
    // Match 4 = bomb centre
    if (g.length === 4) {
      // Mark centre cell as bomb (it will sit there until next swap)
      const mid = g.cells[Math.floor(g.cells.length/2)]!;
      // 3x3 explode from mid
      for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
        const nr=mid[0]+dr, nc=mid[1]+dc;
        if (nr>=0&&nr<ROWS&&nc>=0&&nc<COLS) toExplode.add(`${nr},${nc}`);
      }
    }
    // Match 5 = star: clear full row + full col through centre
    if (g.length >= 5) {
      const mid = g.cells[Math.floor(g.cells.length/2)]!;
      for (let c2=0;c2<COLS;c2++) toExplode.add(`${mid[0]},${c2}`);
      for (let r2=0;r2<ROWS;r2++) toExplode.add(`${r2},${mid[1]}`);
    }
  }

  // Also trigger any existing bomb/star specials that were hit
  let changed = true;
  while (changed) {
    changed = false;
    for (const key of toExplode) {
      const [r,c] = key.split(",").map(Number) as [number,number];
      const cell = grid[r]?.[c];
      if (cell?.special === "bomb") {
        for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
          const k=`${r+dr},${c+dc}`;
          if (!toExplode.has(k)&&r+dr>=0&&r+dr<ROWS&&c+dc>=0&&c+dc<COLS) { toExplode.add(k); changed=true; }
        }
      }
      if (cell?.special === "star") {
        for (let c2=0;c2<COLS;c2++) { const k=`${r},${c2}`; if(!toExplode.has(k)){toExplode.add(k);changed=true;} }
        for (let r2=0;r2<ROWS;r2++) { const k=`${r2},${c}`; if(!toExplode.has(k)){toExplode.add(k);changed=true;} }
      }
    }
  }

  const next = cloneGrid(grid);
  const matched = toExplode.size;
  for (const key of toExplode) {
    const [r,c] = key.split(",").map(Number) as [number,number];
    // Mark exploding — renderer will show burst then caller will remove
    next[r]![c] = { ...next[r]![c]!, exploding: true };
  }
  return { next, matched };
}

// ── Gravity: collapse columns downward, fill from top ────────────────────────
function applyGravity(grid: Cell[][]): Cell[][] {
  const next: Cell[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  for (let c=0;c<COLS;c++) {
    const col: Cell[] = [];
    for (let r=ROWS-1;r>=0;r--) {
      const cell = grid[r]![c]!;
      if (!cell.exploding) col.push({ ...cell, falling: true });
    }
    // Fill remaining from top
    while (col.length < ROWS) col.push({ id: randTile(), key: nextKey(), newborn: true });
    // Write back bottom-up
    for (let r=ROWS-1;r>=0;r--) {
      next[r]![c] = col[ROWS-1-r]!;
    }
  }
  return next;
}

// ── Kurdish background SVG ────────────────────────────────────────────────────
function KurdishBg() {
  return (
    <svg viewBox="0 0 400 700" style={{position:"absolute",inset:0,width:"100%",height:"100%",zIndex:0}} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="kbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#0e0820"/>
          <stop offset="40%"  stopColor="#1a0f38"/>
          <stop offset="75%"  stopColor="#2d1448"/>
          <stop offset="100%" stopColor="#3d1a2a"/>
        </linearGradient>
        {/* Kurdish geometric carpet pattern tile */}
        <pattern id="carpet" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill="none"/>
          {/* Diamond */}
          <polygon points="20,2 38,20 20,38 2,20" fill="none" stroke="#c9a02a" strokeWidth="1.2" opacity="0.25"/>
          {/* Inner diamond */}
          <polygon points="20,9 31,20 20,31 9,20" fill="none" stroke="#e8879a" strokeWidth="0.8" opacity="0.2"/>
          {/* Centre dot */}
          <circle cx="20" cy="20" r="2" fill="#c9a02a" opacity="0.2"/>
          {/* Corner dots */}
          <circle cx="2"  cy="2"  r="1.2" fill="#c9a02a" opacity="0.15"/>
          <circle cx="38" cy="2"  r="1.2" fill="#c9a02a" opacity="0.15"/>
          <circle cx="2"  cy="38" r="1.2" fill="#c9a02a" opacity="0.15"/>
          <circle cx="38" cy="38" r="1.2" fill="#c9a02a" opacity="0.15"/>
        </pattern>
      </defs>
      {/* Sky */}
      <rect width="400" height="700" fill="url(#kbg)"/>
      {/* Carpet overlay */}
      <rect width="400" height="700" fill="url(#carpet)" opacity="0.9"/>
      {/* Stars */}
      {Array.from({length:38},(_, i)=>(
        <circle key={i} cx={(i*73)%400} cy={(i*57)%200} r={i%5===0?1.5:0.9} fill="#f9e8b0" opacity={0.3+i%3*0.2}/>
      ))}
      {/* Crescent moon */}
      <circle cx="360" cy="32" r="16" fill="#f9e0a0" opacity="0.9"/>
      <circle cx="368" cy="27" r="13" fill="#1a0f38"/>
      {/* Distant Erbil Citadel silhouette at bottom */}
      <g opacity="0.35">
        <ellipse cx="200" cy="640" rx="160" ry="28" fill="#7a4a1a"/>
        {/* Citadel buildings */}
        {Array.from({length:20},(_, i)=>{
          const x=64+i*14, t=(x-200)/140, h=14+Math.max(0,(1-t*t)*18);
          return <rect key={i} x={x} y={640-h} width={12} height={h} fill={i%2===0?"#c48a3a":"#b87a2a"}/>;
        })}
        {/* Minaret */}
        <rect x="295" y="576" width="7" height="68" fill="#d4a050"/>
        <rect x="293" y="574" width="11" height="4" fill="#a06028"/>
        <rect x="298" y="569" width="2" height="6" fill="#f5c518"/>
      </g>
      {/* Zakho bridge silhouette */}
      <g opacity="0.25" transform="translate(0,30)">
        <rect x="10" y="592" width="90" height="2" fill="#6a8aaa"/>
        <rect x="10" y="588" width="90" height="2.5" fill="#3a2810"/>
        <path d="M22 590 Q38 574 54 590Z" fill="#3a2810"/>
        <path d="M54 590 Q70 574 86 590Z" fill="#3a2810"/>
      </g>
      {/* Kurdish flag bottom-left */}
      <g transform="translate(12,640)">
        <rect x="0" y="0" width="2" height="18" fill="#7a6144"/>
        <rect x="2" y="0" width="18" height="6" fill="#e4272f"/>
        <rect x="2" y="6" width="18" height="6" fill="#f4f2ee"/>
        <rect x="2" y="12" width="18" height="6" fill="#2c9e4b"/>
        <circle cx="11" cy="9" r="3" fill="#f5c518"/>
      </g>
    </svg>
  );
}

// ── Score popup ───────────────────────────────────────────────────────────────
type ScorePopup = { id: number; col: number; row: number; pts: number };

// ── MAIN COMPONENT ────────────────────────────────────────────────────────────
export function Level6({ onComplete }: { onComplete: () => void }) {
  const [grid,       setGrid]       = useState<Cell[][]>(() => buildBoard());
  const [selected,   setSelected]   = useState<[number,number] | null>(null);
  const [score,      setScore]      = useState(0);
  const [matches,    setMatches]    = useState(0);
  const [busy,       setBusy]       = useState(false);
  const [popups,     setPopups]     = useState<ScorePopup[]>([]);
  const [won,        setWon]        = useState(false);
  const [shakeCell,  setShakeCell]  = useState<string | null>(null);
  const [hintCell,   setHintCell]   = useState<string | null>(null);
  const [reshuffleMsg, setReshuffleMsg] = useState(false);
  const popupId = useRef(0);
  const busyRef  = useRef(false);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Score popup helper ──────────────────────────────────────────────────────
  const addPopup = useCallback((col: number, row: number, pts: number) => {
    const id = popupId.current++;
    setPopups(p => [...p, { id, col, row, pts }]);
    setTimeout(() => setPopups(p => p.filter(x => x.id !== id)), 900);
  }, []);

  // ── Find a valid hint move ──────────────────────────────────────────────────
  const findHint = useCallback((g: Cell[][]): [number,number] | null => {
    for (let r=0;r<ROWS;r++) {
      for (let c=0;c<COLS;c++) {
        for (const [dr,dc] of [[0,1],[1,0]] as const) {
          const nr=r+dr, nc=c+dc;
          if (nr>=ROWS||nc>=COLS) continue;
          const test = cloneGrid(g);
          [test[r]![c], test[nr]![nc]] = [test[nr]![nc]!, test[r]![c]!];
          if (findMatches(test).length > 0) return [r,c];
        }
      }
    }
    return null;
  }, []);

  // ── Cascade: resolve all matches in sequence ────────────────────────────────
  const cascade = useCallback(async (startGrid: Cell[][], totalMatched: number): Promise<{ g: Cell[][], m: number }> => {
    let g = startGrid;
    let m = totalMatched;

    while (true) {
      const groups = findMatches(g);
      if (groups.length === 0) break;

      // Explode
      const { next: exploded, matched } = applyExplosion(g, groups);
      setGrid(cloneGrid(exploded));
      // Count unique cells matched
      const pts = matched * 10;
      m += groups.reduce((s, gr) => s + gr.cells.length, 0);
      // Score popup on first match group
      if (groups[0]) addPopup(groups[0].cells[0]![1], groups[0].cells[0]![0], pts);
      sfx.blip();

      await new Promise(r => setTimeout(r, 320));

      // Gravity
      const fallen = applyGravity(exploded);
      setGrid(cloneGrid(fallen));
      g = fallen;

      await new Promise(r => setTimeout(r, 260));
    }

    return { g, m };
  }, [addPopup]);

  // ── Handle tap on a cell ────────────────────────────────────────────────────
  const handleTap = useCallback(async (r: number, c: number) => {
    if (busyRef.current || won) return;

    if (!selected) {
      setSelected([r, c]);
      return;
    }

    const [sr, sc] = selected;

    // Deselect if same cell
    if (sr === r && sc === c) {
      setSelected(null);
      return;
    }

    // Not adjacent — re-select
    if (!adjacent([sr, sc], [r, c])) {
      setSelected([r, c]);
      return;
    }

    // Try swap
    setSelected(null);
    busyRef.current = true;
    setBusy(true);

    const testGrid = cloneGrid(grid);
    [testGrid[sr]![sc], testGrid[r]![c]] = [testGrid[r]![c]!, testGrid[sr]![sc]!];
    // Give new keys so animation triggers
    testGrid[sr]![sc] = { ...testGrid[sr]![sc]!, key: nextKey() };
    testGrid[r]![c]   = { ...testGrid[r]![c]!,   key: nextKey() };

    const groups = findMatches(testGrid);

    if (groups.length === 0) {
      // Invalid swap — flash both cells, reverse
      setShakeCell(`${sr},${sc}`);
      setTimeout(() => setShakeCell(`${r},${c}`), 80);
      setTimeout(() => setShakeCell(null), 400);
      sfx.blip();
      // Reverse
      await new Promise(res => setTimeout(res, 420));
      busyRef.current = false;
      setBusy(false);
      return;
    }

    setGrid(testGrid);
    await new Promise(res => setTimeout(res, 160));

    let { g: finalGrid, m: newMatches } = await cascade(testGrid, 0);

    // Safety net: if the board settled into a state with no possible move
    // left, reshuffle it rather than leaving the player permanently stuck.
    if (!hasAnyMove(finalGrid)) {
      setReshuffleMsg(true);
      await new Promise(res => setTimeout(res, 700));
      finalGrid = buildBoard();
      setReshuffleMsg(false);
    }

    setMatches(prev => {
      const total = prev + newMatches;
      setScore(s => s + newMatches * 10);
      if (total >= GOAL_MATCHES) {
        sfx.win();
        setWon(true);
      }
      return total;
    });

    setGrid(finalGrid);
    busyRef.current = false;
    setBusy(false);

    // Schedule hint after 3s idle
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => {
      const hint = findHint(finalGrid);
      if (hint) {
        setHintCell(`${hint[0]},${hint[1]}`);
        setTimeout(() => setHintCell(null), 2200);
      }
    }, 3000);
  }, [selected, grid, won, cascade, findHint]);

  const progress = Math.min(1, matches / GOAL_MATCHES);

  return (
    <Screen sky="night" className="touch-none overflow-hidden">
      {/* Kurdish background */}
      <KurdishBg />
      <BlinkingStars count={30} bright />
      <FloatingHearts count={3} />

      <div style={{
        position:"absolute", inset:0, zIndex:10,
        display:"flex", flexDirection:"column",
        alignItems:"center", justifyContent:"flex-start",
        padding:"10px 8px 8px",
        gap: 8,
      }}>

        {/* ── HUD ── */}
        <div style={{
          width:"100%", maxWidth: COLS * TILE_SIZE + 16,
          display:"flex", alignItems:"center", justifyContent:"space-between",
          background:"rgba(0,0,0,0.45)",
          border:"2px solid rgba(201,160,42,0.4)",
          borderRadius:6, padding:"6px 10px",
          zIndex:20,
        }}>
          <div style={{fontFamily:"'Press Start 2P',monospace",fontSize:"min(1.6vw,8px)",color:"#f9e547"}}>
            Kurdish Crush 🌹
          </div>
          <div style={{fontFamily:"'Press Start 2P',monospace",fontSize:"min(1.6vw,8px)",color:"#f9e547"}}>
            {score} pts
          </div>
        </div>

        {/* ── Progress bar ── */}
        <div style={{
          width:"100%", maxWidth: COLS * TILE_SIZE + 16,
          height:8, background:"rgba(0,0,0,0.4)",
          border:"1px solid rgba(201,160,42,0.35)",
          borderRadius:4, overflow:"hidden", zIndex:20,
        }}>
          <div style={{
            height:"100%", width:`${progress*100}%`,
            background:"linear-gradient(90deg,var(--heart-soft),var(--heart))",
            transition:"width 0.4s ease", borderRadius:4,
          }}/>
        </div>

        {reshuffleMsg && (
          <div style={{
            fontFamily:"'Press Start 2P',monospace", fontSize:"min(1.6vw,8px)",
            color:"#f9e547", background:"rgba(0,0,0,0.55)",
            border:"1px solid rgba(249,229,71,0.4)", borderRadius:6,
            padding:"5px 10px", zIndex:25, textAlign:"center",
          }}>
            🔀 No more moves — reshuffling!
          </div>
        )}

        <div style={{
          fontFamily:"'Press Start 2P',monospace",fontSize:"min(1.2vw,6px)",
          color:"rgba(249,229,71,0.75)", zIndex:20,
        }}>
          {matches}/{GOAL_MATCHES} matches · {GOAL_MATCHES - matches > 0 ? `${GOAL_MATCHES - matches} more to win` : "Done!"}
        </div>

        {/* ── Board ── */}
        <div style={{
          position:"relative",
          width: COLS * TILE_SIZE + 4,
          flexShrink:0,
          zIndex:20,
        }}>
          {/* Board background */}
          <div style={{
            position:"absolute", inset:0,
            background:"rgba(10,5,25,0.75)",
            border:"3px solid rgba(201,160,42,0.5)",
            borderRadius:10,
            boxShadow:"0 0 30px rgba(201,160,42,0.15), inset 0 0 20px rgba(0,0,0,0.5)",
          }}/>

          {/* Grid lines */}
          {Array.from({length:ROWS+1},(_,i)=>(
            <div key={`hr${i}`} style={{
              position:"absolute", left:2, right:2,
              top: i * TILE_SIZE + 2,
              height:1, background:"rgba(201,160,42,0.12)", zIndex:1,
            }}/>
          ))}
          {Array.from({length:COLS+1},(_,i)=>(
            <div key={`vr${i}`} style={{
              position:"absolute", top:2, bottom:2,
              left: i * TILE_SIZE + 2,
              width:1, background:"rgba(201,160,42,0.12)", zIndex:1,
            }}/>
          ))}

          {/* Tiles */}
          <div style={{
            position:"relative",
            display:"grid",
            gridTemplateColumns:`repeat(${COLS}, ${TILE_SIZE}px)`,
            gridTemplateRows:`repeat(${ROWS}, ${TILE_SIZE}px)`,
            padding:2,
            zIndex:2,
          }}>
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const key2 = `${r},${c}`;
                const isSelected  = selected?.[0]===r && selected?.[1]===c;
                const isShaking   = shakeCell === key2;
                const isHint      = hintCell === key2;
                const isExploding = cell.exploding;
                const tileInfo    = TILE_MAP[cell.id];
                return (
                  <div
                    key={cell.key}
                    onClick={() => handleTap(r, c)}
                    style={{
                      width:TILE_SIZE, height:TILE_SIZE,
                      padding:3,
                      cursor: busy ? "default" : "pointer",
                      position:"relative",
                      animation: isExploding
                        ? "explodeTile 0.32s steps(4) forwards"
                        : isShaking
                        ? "shakeTile 0.38s steps(3)"
                        : cell.newborn
                        ? "dropIn 0.28s ease-out"
                        : undefined,
                    }}
                  >
                    {/* Cell bg */}
                    <div style={{
                      position:"absolute", inset:3,
                      borderRadius:10,
                      background: isSelected
                        ? "rgba(249,229,71,0.25)"
                        : isHint
                        ? "rgba(80,200,100,0.22)"
                        : "rgba(15,8,40,0.55)",
                      border: isSelected
                        ? "2.5px solid rgba(249,229,71,0.9)"
                        : isHint
                        ? "2.5px solid rgba(80,255,100,0.7)"
                        : "1.5px solid rgba(255,255,255,0.08)",
                      boxShadow: isSelected
                        ? "0 0 10px rgba(249,229,71,0.5)"
                        : isHint
                        ? "0 0 10px rgba(80,255,100,0.4)"
                        : undefined,
                      transition:"border 0.1s, box-shadow 0.1s",
                    }}/>

                    {/* Tile image */}
                    <img
                      src={tileInfo?.src}
                      alt={tileInfo?.label}
                      draggable={false}
                      style={{
                        position:"absolute", inset:4,
                        width:"calc(100% - 8px)",
                        height:"calc(100% - 8px)",
                        objectFit:"contain",
                        imageRendering:"pixelated",
                        opacity: isExploding ? 0 : 1,
                        transition:"opacity 0.1s",
                        pointerEvents:"none",
                        filter: isSelected
                          ? "drop-shadow(0 0 4px rgba(249,229,71,0.8)) brightness(1.15)"
                          : "drop-shadow(0 2px 3px rgba(0,0,0,0.6))",
                      }}
                    />

                    {/* Special badge */}
                    {cell.special === "bomb" && (
                      <div style={{
                        position:"absolute",top:4,right:4,
                        fontSize:"min(2.5vw,11px)",
                        filter:"drop-shadow(0 0 3px #f80)",
                      }}>💣</div>
                    )}
                    {cell.special === "star" && (
                      <div style={{
                        position:"absolute",top:4,right:4,
                        fontSize:"min(2.5vw,11px)",
                        filter:"drop-shadow(0 0 4px #ff0)",
                      }}>⭐</div>
                    )}

                    {/* Explode burst */}
                    {isExploding && (
                      <div style={{
                        position:"absolute",inset:0,
                        display:"flex",alignItems:"center",justifyContent:"center",
                        fontSize:"min(5vw,26px)",
                        animation:"burstOut 0.32s steps(3) forwards",
                        zIndex:10,
                      }}>✨</div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Score popups */}
          {popups.map(p => (
            <div key={p.id} style={{
              position:"absolute",
              left: p.col * TILE_SIZE + TILE_SIZE/2,
              top:  p.row * TILE_SIZE,
              transform:"translateX(-50%)",
              fontFamily:"'Press Start 2P',monospace",
              fontSize:"min(1.8vw,9px)",
              color:"#f9e547",
              textShadow:"1px 1px 0 #000",
              animation:"floatUp 0.9s ease forwards",
              pointerEvents:"none",
              zIndex:30,
              whiteSpace:"nowrap",
            }}>
              +{p.pts}
            </div>
          ))}
        </div>

        {/* ── Tile legend ── */}
        <div style={{
          display:"flex", gap:5, flexWrap:"wrap", justifyContent:"center",
          maxWidth: COLS * TILE_SIZE + 16,
          zIndex:20,
        }}>
          {TILES.map(t => (
            <div key={t.id} style={{
              display:"flex", flexDirection:"column", alignItems:"center", gap:2,
            }}>
              <img src={t.src} alt={t.label}
                style={{width:24,height:24,objectFit:"contain",imageRendering:"pixelated",
                  filter:"drop-shadow(0 1px 2px rgba(0,0,0,0.7))"}}/>
              <span style={{fontFamily:"'Press Start 2P',monospace",fontSize:"min(0.9vw,5px)",
                color:"rgba(249,229,71,0.6)",textAlign:"center",lineHeight:1.2}}>
                {t.label}
              </span>
            </div>
          ))}
        </div>

      </div>

      {/* ── WIN SCENE ── */}
      {won && (
        <div style={{
          position:"absolute",inset:0,zIndex:60,
          background:"rgba(10,5,25,0.88)",
          display:"flex",flexDirection:"column",
          alignItems:"center",justifyContent:"center",
          gap:16,
        }}>
          <div style={{fontSize:"min(8vw,48px)"}}>🎉</div>
          <SpeechBubble>
            Kurdistan is in your heart! 💕 {score} points scored!
          </SpeechBubble>
          <PixelButton onClick={onComplete}>Finish 🌹</PixelButton>
        </div>
      )}

      <style>{`
        @keyframes explodeTile {
          0%   { transform: scale(1);   opacity: 1; }
          40%  { transform: scale(1.4); opacity: 0.8; }
          100% { transform: scale(0);   opacity: 0; }
        }
        @keyframes burstOut {
          0%   { transform: scale(0.4) rotate(0deg);   opacity: 1; }
          60%  { transform: scale(1.8) rotate(120deg); opacity: 0.7; }
          100% { transform: scale(2.4) rotate(240deg); opacity: 0; }
        }
        @keyframes shakeTile {
          0%,100% { transform: translateX(0); }
          25%     { transform: translateX(-6px); }
          75%     { transform: translateX(6px); }
        }
        @keyframes floatUp {
          0%   { transform: translateX(-50%) translateY(0);    opacity: 1; }
          100% { transform: translateX(-50%) translateY(-38px); opacity: 0; }
        }
        @keyframes dropIn {
          0%   { transform: translateY(-${TILE_SIZE * 2}px); opacity: 0; }
          100% { transform: translateY(0);                   opacity: 1; }
        }
      `}</style>
    </Screen>
  );
}
