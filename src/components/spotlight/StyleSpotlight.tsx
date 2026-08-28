/**
 * Style Spotlight — the standalone dress-up game, hosted inside Kurdish Heart.
 *
 * It keeps its own screens (menu, levels, dressing room, completion) and its
 * own palette. Everything is wrapped in .spotlight-root so its theme variables
 * stay scoped to this level and don't restyle the rest of the game.
 */
import { useCallback, useState } from "react";
import { complimentFor, LEVELS } from "@/spotlight/game/data";
import { useGameState } from "@/spotlight/game/useGameState";
import { PixelBackground } from "@/components/spotlight/pixel/PixelBackground";
import { MainMenu } from "@/components/spotlight/MainMenu";
import { HowToPlay } from "@/components/spotlight/HowToPlay";
import { LevelSelect } from "@/components/spotlight/LevelSelect";
import { DressingRoom } from "@/components/spotlight/DressingRoom";
import { CompletionScreen } from "@/components/spotlight/CompletionScreen";
import { FinalCompletionScreen } from "@/components/spotlight/FinalCompletionScreen";
import { Settings } from "@/components/spotlight/Settings";

type Screen = "menu" | "how" | "levels" | "dressing" | "complete" | "final" | "settings";

function GameShell({ onExit }: { onExit: () => void }) {
  const { state, select, reset, setLevel, completeLevel, resetProgress, isUnlocked } = useGameState();
  const [screen, setScreen] = useState<Screen>("menu");
  const [compliment, setCompliment] = useState("");

  const levelInfo = LEVELS.find((l) => l.id === state.currentLevel) ?? LEVELS[0]!;
  const sky = screen === "dressing" || screen === "complete" ? levelInfo.sky : LEVELS[LEVELS.length - 1]!.sky;

  const handleComplete = useCallback(() => {
    const text = complimentFor(state.currentLevel, [
      state.selectedDress,
      state.selectedHair,
      state.selectedHandBag,
      state.selectedAccessory,
      state.selectedShoes,
      state.selectedSpecial,
    ]);
    setCompliment(text);
    completeLevel(state.currentLevel, text);
    setScreen("complete");
  }, [state, completeLevel]);

  const handleNext = useCallback(() => {
    if (state.currentLevel >= LEVELS.length) {   // last level, whatever the count
      setScreen("final");
      return;
    }
    setLevel(state.currentLevel + 1);
    setScreen("dressing");
  }, [state.currentLevel, setLevel]);

  return (
    <main className="min-h-[100svh] w-full overflow-x-hidden">
      <PixelBackground
        sky={sky}
        ground={levelInfo.ground}
        variant={screen === "dressing" || screen === "complete" ? "level" : "menu"}
        level={levelInfo}
      />

      {screen === "menu" && (
        <MainMenu
          dressId={state.selectedDress}
          hairId={state.selectedHair}
          onStart={() => {
            setLevel(Math.min(state.completedLevels.length + 1, LEVELS.length));
            setScreen("dressing");
          }}
          onHowToPlay={() => setScreen("how")}
          onLevels={() => setScreen("levels")}
          onSettings={() => setScreen("settings")}
        />
      )}

      {screen === "how" && <HowToPlay onBack={() => setScreen("menu")} />}

      {screen === "levels" && (
        <LevelSelect
          completedLevels={state.completedLevels}
          isUnlocked={isUnlocked}
          onPlay={(level) => {
            setLevel(level);
            setScreen("dressing");
          }}
          onBack={() => setScreen("menu")}
        />
      )}

      {screen === "dressing" && (
        <DressingRoom
          level={state.currentLevel}
          selections={state}
          onSelect={select}
          onReset={reset}
          onComplete={handleComplete}
          onBack={() => setScreen("levels")}
        />
      )}

      {screen === "complete" && (
        <CompletionScreen
          level={state.currentLevel}
          compliment={compliment || (state.levelResults[state.currentLevel]?.compliment ?? "You look amazing! 💖")}
          selections={state}
          onNext={handleNext}
          onBackToOutfit={() => setScreen("dressing")}
          nextLabel={state.currentLevel >= LEVELS.length ? "Finish Game →" : "Next Level →"}
        />
      )}

      {screen === "final" && (
        <FinalCompletionScreen
          selections={state}
          onPlayAgain={() => {
            resetProgress();
            setScreen("menu");
          }}
          onViewLevels={() => setScreen("levels")}
          onChangeOutfit={() => {
            setLevel(5);
            setScreen("dressing");
          }}
        />
      )}

      {screen === "settings" && (
        <Settings
          completedCount={state.completedLevels.length}
          onResetProgress={() => {
            resetProgress();
            setScreen("menu");
          }}
          onBack={() => setScreen("menu")}
        />
      )}
    </main>
  );
}


export function StyleSpotlight({ onExit }: { onExit: () => void }) {
  return (
    <div className="spotlight-root fixed inset-0 z-40 overflow-auto bg-background text-foreground">
      <GameShell onExit={onExit} />
    </div>
  );
}
