import type { Item } from "@/spotlight/game/data";
import { ItemSprite } from "./Sprites";
import { cn } from "@/lib/utils";

interface Props {
  items: Item[];
  selectedId: string | null;
  onSelect: (item: Item) => void;
}

export function ClothingGrid({ items, selectedId, onSelect }: Props) {
  return (
    <div data-item-grid className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 sm:gap-2 lg:grid-cols-6">
      {items.map((item) => {
        const active = item.id === selectedId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            aria-pressed={active}
            className={cn(
              "group flex flex-col items-center gap-1 border-4 p-2 transition-transform duration-75 hover:-translate-y-1 active:translate-y-0",
              active
                ? "border-gold bg-primary/40 shadow-[4px_4px_0_0_var(--color-outline)]"
                : "border-outline bg-deep/70 shadow-[3px_3px_0_0_var(--color-outline)]",
            )}
          >
            <span className={cn("block h-16 w-16", active && "anim-bounce-item")}>
              {item.art ? (
                // Real art thumbnails are full-body renders, so frame the part
                // that matters: the garment for dresses, the head for hair.
                <div className="h-full w-full overflow-hidden">
                  <img
                    src={item.art}
                    alt={item.name}
                    draggable={false}
                    // Necklaces, bags and shoes are shown WHOLE — object-cover
                    // was cropping the pendant off the bottom of a necklace,
                    // which is the part you actually pick it for. Dresses and
                    // hair are full-body renders, so those still frame a
                    // region rather than shrinking the whole figure.
                    className={
                      item.category === "dresses" || item.category === "hair"
                        ? "pixelated h-full w-full object-cover"
                        : "pixelated h-full w-full object-contain"
                    }
                    style={
                      item.category === "dresses" || item.category === "hair"
                        ? { objectPosition: item.category === "hair" ? "50% 8%" : "50% 30%" }
                        : undefined
                    }
                  />
                </div>
              ) : (
                <ItemSprite item={item} className="h-full w-full" />
              )}
            </span>
            <span className="text-center text-base leading-tight text-foreground/90">{item.name}</span>
            {active && <span className="text-[8px] font-[family-name:var(--font-pixel)] text-gold">EQUIPPED</span>}
          </button>
        );
      })}
    </div>
  );
}
