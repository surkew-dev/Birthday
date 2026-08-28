import { itemById } from "@/spotlight/game/data";
import type { Selections } from "@/spotlight/game/useGameState";
import { PixelButton } from "@/components/spotlight/pixel/PixelButton";
import { PixelPanel } from "@/components/spotlight/pixel/PixelPanel";
import { CharacterPreview } from "./CharacterPreview";
import { EquippedItemBox } from "./EquippedItemBox";
import { Confetti, RatingStars } from "./Celebration";
import { downloadLookPhoto } from "./lookPhoto";

interface Props {
  level: number;
  compliment: string;
  selections: Selections;
  onNext: () => void;
  onBackToOutfit: () => void;
  nextLabel: string;
}

export function CompletionScreen({
  level,
  compliment,
  selections,
  onNext,
  onBackToOutfit,
  nextLabel,
}: Props) {

  return (
    <div className="anim-wipe relative mx-auto w-full max-w-3xl px-3 py-6">
      <Confetti />
      <PixelPanel className="relative text-center">
        <h1 className="text-sm text-gold text-pixel-shadow sm:text-lg">OUTFIT COMPLETE! ✨</h1>
        <div className="mt-3">
          <RatingStars size="text-4xl" />
        </div>
        <p className="mt-2 text-xl text-peach">YOU LOOK AMAZING! 💖</p>

        <div className="mt-4 grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="mx-auto w-40 sm:w-52">
            <CharacterPreview dressId={selections.selectedDress} hairId={selections.selectedHair} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <EquippedItemBox label="Hand Bag" icon="👜" item={itemById(selections.selectedHandBag)} compact />
            <EquippedItemBox label="Accessory" icon="💍" item={itemById(selections.selectedAccessory)} compact />
            <EquippedItemBox label="Shoes" icon="👟" item={itemById(selections.selectedShoes)} compact />
            <EquippedItemBox label="Special" icon="✨" item={itemById(selections.selectedSpecial)} compact />
          </div>
        </div>

        <p className="mt-4 text-xl leading-snug text-foreground">{compliment}</p>

        <div className="mt-5 flex flex-col gap-2">
          <PixelButton variant="gold" onClick={() => void downloadLookPhoto(level, selections)}>
            📸 Save This Look
          </PixelButton>
          <div className="grid gap-2 sm:grid-cols-2">
            <PixelButton variant="ghost" onClick={onBackToOutfit}>
              ← Back to Outfit
            </PixelButton>
            <PixelButton variant="primary" onClick={onNext}>
              {nextLabel}
            </PixelButton>
          </div>
        </div>
      </PixelPanel>
    </div>
  );
}
