import { LEVELS } from "@/spotlight/game/data";
import { PixelButton } from "@/components/spotlight/pixel/PixelButton";

interface Props {
  completedLevels: number[];
  isUnlocked: (level: number) => boolean;
  onPlay: (level: number) => void;
  onBack: () => void;
}

export function LevelSelect({ completedLevels, isUnlocked, onPlay, onBack }: Props) {
  return (
    <div className="anim-wipe mx-auto w-full max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-center text-xl text-gold text-pixel-shadow sm:text-2xl">SELECT A LEVEL</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LEVELS.map((level) => {
          const unlocked = isUnlocked(level.id);
          const done = completedLevels.includes(level.id);
          return (
            <div
              key={level.id}
              className="flex flex-col gap-2 border-4 border-outline p-3 shadow-[6px_6px_0_0_var(--color-outline)]"
              style={{ background: `linear-gradient(160deg, ${level.sky[0]}, ${level.sky[1]}, ${level.sky[2]})` }}
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl" aria-hidden="true">
                  {level.icon}
                </span>
                <span className="text-[9px] font-[family-name:var(--font-pixel)] text-gold">LEVEL {level.id}</span>
              </div>
              <h2 className="text-xs text-foreground text-pixel-shadow sm:text-sm">{level.title}</h2>
              <p className="min-h-14 text-lg leading-tight text-foreground/90">{level.description}</p>
              {done && <p className="text-[9px] font-[family-name:var(--font-pixel)] text-gold">✓ COMPLETED ★★★★★ 💖</p>}
              <PixelButton
                variant={unlocked ? "primary" : "ghost"}
                disabled={!unlocked}
                onClick={() => onPlay(level.id)}
                aria-label={unlocked ? `Play level ${level.id}: ${level.title}` : `Level ${level.id} locked`}
              >
                {unlocked ? (done ? "Style Again" : "▶ Play") : "🔒 Locked"}
              </PixelButton>
            </div>
          );
        })}
      </div>
      <div className="mt-6 flex justify-center">
        <PixelButton variant="gold" onClick={onBack}>
          ← Main Menu
        </PixelButton>
      </div>
    </div>
  );
}
