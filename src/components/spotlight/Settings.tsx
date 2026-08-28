import { PixelButton } from "@/components/spotlight/pixel/PixelButton";
import { PixelPanel, PanelTitle } from "@/components/spotlight/pixel/PixelPanel";

interface Props {
  completedCount: number;
  onResetProgress: () => void;
  onBack: () => void;
}

export function Settings({ completedCount, onResetProgress, onBack }: Props) {
  return (
    <div className="anim-wipe mx-auto w-full max-w-xl px-4 py-8">
      <h1 className="mb-4 text-center text-xl text-gold text-pixel-shadow">SETTINGS</h1>
      <PixelPanel>
        <PanelTitle>Progress</PanelTitle>
        <p className="text-lg">Levels completed: {completedCount} / 4</p>
        <p className="mt-2 text-base text-foreground/80">
          Your outfits and progress are saved in this browser automatically.
        </p>
        <PixelButton
          variant="violet"
          className="mt-4 w-full"
          onClick={() => {
            if (confirm("Erase all saved progress and outfits?")) onResetProgress();
          }}
        >
          Erase All Progress
        </PixelButton>
      </PixelPanel>
      <div className="mt-6 flex justify-center">
        <PixelButton variant="gold" onClick={onBack}>
          ← Back
        </PixelButton>
      </div>
    </div>
  );
}
