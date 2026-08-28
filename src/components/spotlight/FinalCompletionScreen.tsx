import type { Selections } from "@/spotlight/game/useGameState";
import { PixelButton } from "@/components/spotlight/pixel/PixelButton";
import { PixelPanel } from "@/components/spotlight/pixel/PixelPanel";
import { CharacterPreview } from "./CharacterPreview";
import { Confetti, RatingStars } from "./Celebration";

interface Props {
  selections: Selections;
  onPlayAgain: () => void;
  onViewLevels: () => void;
  onChangeOutfit: () => void;
}

export function FinalCompletionScreen({
  selections,
  onPlayAgain,
  onViewLevels,
  onChangeOutfit,
}: Props) {

  return (
    <div className="anim-wipe relative mx-auto w-full max-w-3xl px-3 py-6">
      <Confetti pieces={60} />
      <PixelPanel className="relative text-center">
        <h1 className="text-sm leading-relaxed text-gold text-pixel-shadow sm:text-lg">
          YOU COMPLETED PIXEL DRESS UP!
        </h1>
        <p className="mt-2 text-xs text-primary sm:text-sm">★ STYLE MASTER! ★</p>
        <div className="mt-3">
          <RatingStars size="text-4xl" />
        </div>
        <p className="mt-2 text-xl text-peach">You created four amazing looks! 💖</p>
        <div className="mx-auto mt-4 w-44 sm:w-56">
          <CharacterPreview dressId={selections.selectedDress} hairId={selections.selectedHair} />
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <PixelButton variant="primary" onClick={onPlayAgain}>
            Play Again
          </PixelButton>
          <PixelButton variant="violet" onClick={onViewLevels}>
            View Levels
          </PixelButton>
          <PixelButton variant="ghost" onClick={onChangeOutfit}>
            Change Final Outfit
          </PixelButton>
        </div>
      </PixelPanel>
    </div>
  );
}
