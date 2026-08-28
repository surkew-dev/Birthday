import { PixelButton } from "@/components/spotlight/pixel/PixelButton";
import { CharacterPreview } from "./CharacterPreview";

interface Props {
  onStart: () => void;
  onHowToPlay: () => void;
  onLevels: () => void;
  onSettings: () => void;
  dressId: string | null;
  hairId: string | null;
}

export function MainMenu({ onStart, onHowToPlay, onLevels, onSettings, dressId, hairId }: Props) {
  return (
    <div className="anim-wipe mx-auto flex min-h-[100svh] w-full max-w-4xl flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <div className="flex gap-2 text-2xl" aria-hidden="true">
        <span className="anim-float">💖</span>
        <span className="anim-float" style={{ animationDelay: "0.5s" }}>
          ⭐
        </span>
        <span className="anim-float" style={{ animationDelay: "1s" }}>
          💖
        </span>
      </div>
      <h1 className="text-2xl leading-relaxed text-gold text-pixel-shadow sm:text-4xl">PIXEL DRESS UP</h1>
      <p className="text-xl text-primary sm:text-2xl">A Pixel Fashion Adventure</p>

      <div className="anim-float w-40 sm:w-52">
        <CharacterPreview dressId={dressId} hairId={hairId} />
      </div>

      <div className="flex w-full max-w-sm flex-col gap-3">
        <PixelButton size="lg" variant="primary" onClick={onStart}>
          ▶ START GAME
        </PixelButton>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <PixelButton variant="violet" onClick={onHowToPlay}>
            How to Play
          </PixelButton>
          <PixelButton variant="violet" onClick={onLevels}>
            Levels
          </PixelButton>
          <PixelButton variant="violet" onClick={onSettings}>
            Settings
          </PixelButton>
        </div>
      </div>
    </div>
  );
}
