import type { Item } from "@/spotlight/game/data";
import { PropSprite } from "./Sprites";

interface Props {
  label: string;
  icon: string;
  item: Item | null;
  compact?: boolean | undefined;
}

/** Handbag / Accessory / Shoes / Special are shown ONLY in these boxes. */
export function EquippedItemBox({ label, icon, item, compact }: Props) {
  return (
    <div className="border-4 border-outline bg-deep/80 p-2 text-center shadow-[4px_4px_0_0_var(--color-outline)]">
      <div className="flex items-center justify-center gap-1 text-[9px] uppercase text-gold">
        <span aria-hidden="true">{icon}</span>
        <span className="font-[family-name:var(--font-pixel)]">{label}</span>
      </div>
      <div
        className={`mx-auto mt-1 flex items-center justify-center border-2 border-outline bg-violet/40 ${compact ? "h-12 w-12" : "h-16 w-16"}`}
      >
        {item ? (
          item.art ? (
            <img
              src={item.art}
              alt={item.name}
              draggable={false}
              className="pixelated h-full w-full object-contain p-1"
            />
          ) : (
            <PropSprite item={item} className="h-full w-full p-1" />
          )
        ) : (
          <span className="text-[8px] font-[family-name:var(--font-pixel)] text-muted-foreground">EMPTY</span>
        )}
      </div>
      <p className="mt-1 line-clamp-2 text-sm leading-tight text-foreground/90">{item ? item.name : "Nothing yet"}</p>
    </div>
  );
}
