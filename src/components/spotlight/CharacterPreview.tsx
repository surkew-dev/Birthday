import { itemById } from "@/spotlight/game/data";
import { DressSprite, HairSprite } from "@/components/spotlight/Sprites";

interface Props {
  dressId: string | null;
  hairId: string | null;
  className?: string;
}

/**
 * Character renderer — layered, in this order:
 *
 *   1. DRESS  the dress artwork is a FULL-BODY render that already contains
 *             her body, so it is the base layer. Every dress was registered on
 *             import: each was scaled and offset so her head lands on identical
 *             coordinates, which is why changing outfit never moves or resizes
 *             her — even between level 1 (296px-wide source art) and level 2
 *             (up to 759px wide).
 *   2. HAIR   drawn last so it always sits OVER the clothes, instead of being
 *             hidden behind a high collar or a shoulder.
 *
 * Both layers fill the same box and are object-contain, so they scale as one
 * unit and cannot drift apart at any screen size.
 */
export function CharacterPreview({ dressId, hairId, className }: Props) {
  const dress = itemById(dressId);
  const hair = itemById(hairId);

  return (
    // The parent passes no size, so the box must define its own. aspect-ratio
    // matches the registered 560x1120 art canvas, which is what keeps the
    // dress and hair layers locked together at any screen size.
    <div
      className={className}
      style={{
        position: "relative",
        width: "100%",
        // Capped by viewport height as well as width: she is a 1:2 figure, so
        // on a phone sizing by width alone made her taller than the screen and
        // pushed the wardrobe out of reach.
        maxWidth: "min(340px, 34vh)",
        margin: "0 auto",
        aspectRatio: "560 / 1120",
      }}
    >
      {/* base body — only visible while no dress is chosen */}
      {!dress?.art && (
        <img
          src="/wardrobe/base-registered.png"
          alt="Character"
          className="pixelated absolute inset-0 h-full w-full object-contain"
          draggable={false}
          style={{ zIndex: 0 }}
        />
      )}

      {/* layer 1: clothes */}
      {dress?.art ? (
        <img
          src={dress.art}
          alt={dress.name}
          className="pixelated absolute inset-0 h-full w-full object-contain"
          draggable={false}
          style={{ zIndex: 1 }}
        />
      ) : dress ? (
        <DressSprite item={dress} className="absolute left-1/2 top-[26%] h-[52%] w-[46%] -translate-x-1/2" />
      ) : null}

      {/* layer 2: hair, always on top of the clothes.
          The hairstyles were registered against a 116px-wide head at y=70, but
          the dresses were not all drawn with the same head — across the four
          sets they range from 112 to 145 wide. The hair is therefore scaled and
          shifted to match WHICHEVER dress is being worn, instead of assuming a
          single head, so it sits correctly on every level. */}
      {hair?.art ? (
        <img
          src={hair.art}
          alt={hair.name}
          className="pixelated absolute inset-0 h-full w-full object-contain"
          draggable={false}
          style={{
            zIndex: 2,
            ...(() => {
              const REF_W = 116, REF_TOP = 70, REF_CX = 280;
              const w = dress?.headW ?? REF_W;
              const top = dress?.headTop ?? REF_TOP;
              const cx = dress?.headCx ?? REF_CX;
              const s = w / REF_W;
              if (Math.abs(s - 1) < 0.02 && Math.abs(top - REF_TOP) < 2 && Math.abs(cx - REF_CX) < 2) {
                return {};                      // already a match, leave it alone
              }
              // percentages of the 560x1120 canvas, so it holds at any size
              const dx = ((cx - REF_CX * s) / 560) * 100;
              const dy = ((top - REF_TOP * s) / 1120) * 100;
              return {
                transform: `translate(${dx.toFixed(2)}%, ${dy.toFixed(2)}%) scale(${s.toFixed(3)})`,
                transformOrigin: "top left",
              };
            })(),
          }}
        />
      ) : hair ? (
        <HairSprite item={hair} className="absolute left-1/2 top-[1.5%] h-[34%] w-[30%] -translate-x-1/2" />
      ) : null}
    </div>
  );
}
