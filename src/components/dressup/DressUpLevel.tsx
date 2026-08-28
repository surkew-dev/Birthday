import { useMemo, useState } from "react";
import { PixelButton, Screen } from "@/components/game/ui";
import { BlinkingStars } from "@/components/pixel/Scenery";
import { sfx } from "@/lib/useSound";
import ITEMS from "./items.json";

type Kind = "dress" | "hair" | "necklace" | "bag";
type Item = { id: number; name: string; src: string; w: number; h: number };

const CATALOG = ITEMS as Record<Kind, Item[]>;

/**
 * Her body is 408 x 1414 and everything is positioned in that space, then the
 * whole doll is scaled as one unit — so the fit never drifts on other screens.
 *
 * Fit rules (measured off her artwork: crown y8, head widest y110 at 151px,
 * collarbone y250, shoulders y262 at 166px, waist y470, hand y760, knee y1050):
 *   dress    scaled by HEIGHT and hung from the neckline
 *   hair     scaled to head width, sat at the crown
 *   necklace scaled small, placed on the collarbone
 *   bag      placed beside her right hand
 * Dresses must scale by height — sizing them to her shoulder width turns them
 * into crop tops, and aligning to a sprite's widest upper point grabs the bust
 * rather than the shoulder.
 */
const DOLL_W = 408, DOLL_H = 1414, CX = 204;

const RULES: Record<Kind, { targetH?: number; targetW?: number; top: number; cx: number; maxW: number }> = {
  dress:    { targetH: 980, top: 244, cx: CX,       maxW: 400 },
  hair:     { targetW: 208, top: -12, cx: CX,       maxW: 260 },
  necklace: { targetW: 128, top: 262, cx: CX,       maxW: 200 },
  bag:      { targetW: 104, top: 742, cx: CX + 134, maxW: 160 },
};

function place(kind: Kind, it: Item) {
  const r = RULES[kind];
  let scale = r.targetH ? r.targetH / it.h : (r.targetW ?? 100) / it.w;
  if (it.w * scale > r.maxW) scale = r.maxW / it.w;
  const w = it.w * scale, h = it.h * scale;
  return { left: r.cx - w / 2, top: r.top, width: w, height: h };
}

const TABS: { k: Kind; label: string; side: "left" | "right" }[] = [
  { k: "dress",    label: "Dresses",   side: "left"  },
  { k: "hair",     label: "Hair",      side: "left"  },
  { k: "necklace", label: "Necklaces", side: "right" },
  { k: "bag",      label: "Bags",      side: "right" },
];

export function DressUpLevel({ onComplete }: { onComplete: () => void }) {
  // She starts dressed — never undressed on load.
  const [sel, setSel] = useState<Record<Kind, number | null>>({
    dress: 0, hair: 2, necklace: null, bag: null,
  });
  const [leftTab, setLeftTab]   = useState<Kind>("dress");
  const [rightTab, setRightTab] = useState<Kind>("necklace");
  const [done, setDone] = useState(false);

  function pick(kind: Kind, i: number) {
    sfx.blip();
    setSel(s => ({ ...s, [kind]: s[kind] === i && kind !== "dress" ? null : i }));
  }

  const worn = useMemo(() => {
    // draw order: hair behind → body → dress → necklace → bag → hair front
    const out: { kind: Kind; it: Item; z: number }[] = [];
    const push = (k: Kind, z: number) => {
      const i = sel[k];
      if (i === null) return;
      const it = CATALOG[k][i];
      if (it) out.push({ kind: k, it, z });
    };
    push("dress", 3); push("necklace", 4); push("bag", 5); push("hair", 6);
    return out;
  }, [sel]);

  return (
    <Screen sky="dusk" className="select-none overflow-hidden">
      <BlinkingStars count={22} />

      {/* ── café backdrop, drawn in the game's palette ── */}
      <div className="absolute inset-0">
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,#6b5a78 0%,#9b8497 58%,#c2a89c 100%)" }} />
        <div className="absolute left-1/2 top-[6%] h-[54%] w-[62%] -translate-x-1/2 border-[6px] border-[#3a2a30]"
             style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(232,201,140,.5), rgba(120,90,80,.25) 70%)" }} />
        <div className="absolute left-1/2 top-[3%] h-[5%] w-[70%] -translate-x-1/2"
             style={{ background: "repeating-linear-gradient(90deg,#8a4a4a 0 7%,#e8d9c4 7% 14%)" }} />
        {[30, 50, 70].map(x => (
          <div key={x} className="absolute top-[11%]" style={{ left: `${x}%` }}>
            <div className="mx-auto h-10 w-[2px] bg-[#2e2226]" />
            <div className="h-3 w-3 rounded-full bg-[#f9e0a0]" style={{ boxShadow: "0 0 10px 3px rgba(249,224,160,.7)" }} />
          </div>
        ))}
        <div className="absolute bottom-0 left-0 right-0 h-[22%]" style={{ background: "linear-gradient(180deg,#6b4a3a,#4a3226)" }} />
      </div>

      {/* ── title ── */}
      <div className="pointer-events-none absolute left-1/2 top-2 z-30 -translate-x-1/2">
        <div className="pixel-box bg-[var(--panel)] px-3 py-1 text-[0.5rem] text-[var(--panel-ink)] sm:text-[0.62rem]">
          {done ? "You look beautiful 💛" : "Dress Her Up ✨"}
        </div>
      </div>

      {/* ── the doll, scaled as one unit so nothing drifts ── */}
      {/* Centring and scaling must be on SEPARATE elements: combining a
          percentage translate with a scale on one node makes the translate use
          the unscaled 1414px height, which throws the doll far off screen. */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      <div style={{ width: DOLL_W, height: DOLL_H, position: "relative",
                    transform: "scale(var(--doll-scale))", transformOrigin: "center" }}>
        <style>{`:root{--doll-scale:0.40}@media(min-height:700px){:root{--doll-scale:0.50}}@media(min-height:880px){:root{--doll-scale:0.58}}`}</style>
        <img src="/dressup/base.png" alt="" width={DOLL_W} height={DOLL_H}
             className="pixelated absolute left-0 top-0" draggable={false} />
        {worn.map(({ kind, it, z }) => {
          const p = place(kind, it);
          return (
            <img key={kind} src={it.src} alt={it.name} draggable={false}
                 className="pixelated absolute"
                 style={{ left: p.left, top: p.top, width: p.width, height: p.height, zIndex: z }} />
          );
        })}
      </div>
      </div>

      {/* ── side bars ── */}
      {(["left", "right"] as const).map(side => {
        const tabs = TABS.filter(t => t.side === side);
        const active = side === "left" ? leftTab : rightTab;
        const setActive = side === "left" ? setLeftTab : setRightTab;
        return (
          <div key={side}
               className={`absolute top-[8%] z-30 flex h-[84%] w-[22%] max-w-[150px] flex-col gap-1 ${side === "left" ? "left-1" : "right-1"}`}>
            <div className="flex gap-1">
              {tabs.map(t => (
                <button key={t.k} onClick={() => { sfx.blip(); setActive(t.k); }}
                        className={`flex-1 rounded-t-md px-1 py-1 text-[0.4rem] sm:text-[0.5rem] ${
                          active === t.k ? "bg-[var(--gold)] text-[var(--ink-deep)]" : "bg-[var(--panel)] text-[var(--panel-ink)]"}`}>
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto rounded-md bg-[rgba(28,16,36,.66)] p-1 backdrop-blur-sm">
              <div className="grid grid-cols-2 gap-1">
                {CATALOG[active].map((it, i) => {
                  const on = sel[active] === i;
                  return (
                    <button key={it.id} onClick={() => pick(active, i)} title={it.name}
                            className={`flex aspect-square items-center justify-center rounded bg-[rgba(255,255,255,.07)] p-[2px] ${
                              on ? "ring-2 ring-[var(--gold)]" : ""}`}>
                      <img src={it.src} alt={it.name} draggable={false}
                           className="pixelated max-h-full max-w-full object-contain" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}

      {/* ── done ── */}
      <div className="absolute bottom-2 left-1/2 z-30 -translate-x-1/2">
        {done ? (
          <PixelButton variant="gold" onClick={() => { sfx.win(); onComplete(); }}>Continue ▸</PixelButton>
        ) : (
          <PixelButton variant="gold" onClick={() => { sfx.win(); setDone(true); }}>I'm Ready ★</PixelButton>
        )}
      </div>
    </Screen>
  );
}
