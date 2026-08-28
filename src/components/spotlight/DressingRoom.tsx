import { useState } from "react";
import { CATEGORIES, itemById, itemsFor, LEVELS, type CategoryId, type Item } from "@/spotlight/game/data";
import type { Selections } from "@/spotlight/game/useGameState";
import { PixelButton } from "@/components/spotlight/pixel/PixelButton";
import { PixelPanel, PanelTitle } from "@/components/spotlight/pixel/PixelPanel";
import { CharacterPreview } from "./CharacterPreview";
import { ClothingGrid } from "./ClothingGrid";
import { EquippedItemBox } from "./EquippedItemBox";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

const SELECT_KEY: Record<CategoryId, keyof Selections> = {
  dresses: "selectedDress",
  hair: "selectedHair",
  handbags: "selectedHandBag",
  accessories: "selectedAccessory",
  shoes: "selectedShoes",
  special: "selectedSpecial",
};

interface Props {
  level: number;
  selections: Selections;
  onSelect: (key: keyof Selections, id: string) => void;
  onReset: () => void;
  onComplete: () => void;
  onBack: () => void;
}

export function DressingRoom({ level, selections, onSelect, onReset, onComplete, onBack }: Props) {
  // She should never appear undressed: if no dress is chosen for this level,
  // put the first one on automatically. This also keeps the hair aligned,
  // because hair is registered against the dress artwork's canvas.
  const _dresses = itemsFor("dresses", level);
  const _hairs = itemsFor("hair", level);
  useEffect(() => {
    // She should never arrive undressed OR bald: pick a dress and a hairstyle
    // at random on entering a level. Level 4 still opens on the Helly Luv gown.
    if (!selections.selectedDress && _dresses.length > 0) {
      const preferred =
        level === 4 ? _dresses.find((d) => d.id.includes("helly-luv")) : undefined;
      const pick = preferred ?? _dresses[Math.floor(Math.random() * _dresses.length)]!;
      onSelect("selectedDress", pick.id);
    }
    if (!selections.selectedHair && _hairs.length > 0) {
      onSelect("selectedHair", _hairs[Math.floor(Math.random() * _hairs.length)]!.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, selections.selectedDress, selections.selectedHair, _dresses.length, _hairs.length]);

  const [category, setCategory] = useState<CategoryId>("dresses");
  const levelInfo = LEVELS.find((l) => l.id === level) ?? LEVELS[0]!;
  const items = itemsFor(category, level);
  const selectedId = selections[SELECT_KEY[category]];

  const handleSelect = (item: Item) => onSelect(SELECT_KEY[category], item.id);

  const boxes = (
    <>
      <EquippedItemBox label="Hand Bag" icon="👜" item={itemById(selections.selectedHandBag)} />
      <EquippedItemBox label="Accessory" icon="💍" item={itemById(selections.selectedAccessory)} />
      <EquippedItemBox label="Special" icon="✨" item={itemById(selections.selectedSpecial)} />
      <EquippedItemBox label="Shoes" icon="👟" item={itemById(selections.selectedShoes)} />
    </>
  );

  const categoryTabs = (
    <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible scrollbar-pixel">
      {CATEGORIES.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => setCategory(c.id)}
          aria-pressed={category === c.id}
          className={cn(
            "flex shrink-0 items-center gap-2 border-4 px-3 py-2 text-[10px] font-[family-name:var(--font-pixel)] uppercase shadow-[3px_3px_0_0_var(--color-outline)] transition-transform hover:-translate-y-0.5 lg:w-full",
            category === c.id ? "border-gold bg-primary text-primary-foreground" : "border-outline bg-deep/80 text-foreground",
          )}
        >
          <span aria-hidden="true" className="text-base">
            {c.icon}
          </span>
          {c.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="anim-wipe mx-auto w-full max-w-6xl px-2 py-3 sm:px-3 sm:py-5">
      <PixelPanel className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xs text-gold text-pixel-shadow sm:text-sm">
          <span aria-hidden="true">{levelInfo.icon}</span> LEVEL {level} — {levelInfo.title.toUpperCase()}
        </h1>
        <p className="text-base text-foreground/85">{levelInfo.description}</p>
      </PixelPanel>

      {/* Sides swapped: equipped items on the LEFT, category tabs on the RIGHT. */}
      <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-[220px_minmax(0,1fr)_200px]">
        <div className="order-3 hidden min-w-0 gap-2 lg:grid lg:order-1">{boxes}</div>

        <PixelPanel className="order-1 min-w-0 lg:order-2">
          <CharacterPreview dressId={selections.selectedDress} hairId={selections.selectedHair} />
          <p className="mt-2 text-center text-base text-foreground/80">
            {itemById(selections.selectedDress)?.name ?? "No dress yet"} ·{" "}
            {itemById(selections.selectedHair)?.name ?? "No hair yet"}
          </p>
        </PixelPanel>

        <PixelPanel className="order-2 min-w-0 lg:order-3">
          <PanelTitle>Categories</PanelTitle>
          {categoryTabs}
        </PixelPanel>

        {/* on phones the equipped boxes sit below, scrolling sideways */}
        <div className="order-4 flex min-w-0 gap-2 overflow-x-auto pb-1 lg:hidden scrollbar-pixel">
          {boxes}
        </div>
      </div>

      <PixelPanel className="mt-3">
        <PanelTitle>
          Available Items — {CATEGORIES.find((c) => c.id === category)?.label}
          <span className="ml-2 text-foreground/60">({items.length})</span>
        </PanelTitle>
        {/* Capped height: with 38 dresses in one level the grid used to run
            far off the bottom of the screen. Now it shows about two rows and
            scrolls. */}
        <div className="max-h-[38vh] overflow-y-auto pr-1 scrollbar-pixel sm:max-h-[32vh]">
          <ClothingGrid items={items} selectedId={selectedId} onSelect={handleSelect} />
        </div>
      </PixelPanel>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <PixelButton variant="ghost" onClick={onBack}>
          ← Back
        </PixelButton>
        <PixelButton variant="violet" onClick={onReset}>
          Reset
        </PixelButton>
        <PixelButton variant="gold" className="col-span-2 sm:col-span-1" onClick={onComplete}>
          ✓ Complete Outfit
        </PixelButton>
      </div>
    </div>
  );
}
