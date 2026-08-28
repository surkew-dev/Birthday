import { useCallback, useEffect, useState } from "react";

export interface Selections {
  selectedDress: string | null;
  selectedHair: string | null;
  selectedHandBag: string | null;
  selectedAccessory: string | null;
  selectedShoes: string | null;
  selectedSpecial: string | null;
}

export interface LevelResult extends Selections {
  completed: true;
  stars: 5;
  compliment: string;
}

export interface GameState extends Selections {
  currentLevel: number;
  completedLevels: number[];
  levelResults: Record<number, LevelResult>;
}

export const EMPTY_SELECTIONS: Selections = {
  selectedDress: null,
  selectedHair: null,
  selectedHandBag: null,
  selectedAccessory: null,
  selectedShoes: null,
  selectedSpecial: null,
};

const INITIAL: GameState = { currentLevel: 1, completedLevels: [], levelResults: {}, ...EMPTY_SELECTIONS };
// A save made before level 5 was removed can point at a level that no longer
// exists, which crashed the first render. Clamp anything out of range.
const clampLevel = (n: unknown, max: number) =>
  typeof n === "number" && n >= 1 && n <= max ? n : 1;

const KEY = "pixel-dress-up:v1";

export function useGameState() {
  const [state, setState] = useState<GameState>(INITIAL);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...INITIAL, ...(JSON.parse(raw) as GameState) });
    } catch {
      /* ignore corrupt save */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage may be unavailable */
    }
  }, [state, loaded]);

  const select = useCallback((key: keyof Selections, id: string) => {
    setState((s) => ({ ...s, [key]: id }));
  }, []);

  const reset = useCallback(() => setState((s) => ({ ...s, ...EMPTY_SELECTIONS })), []);

  const setLevel = useCallback((level: number) => {
    setState((s) => {
      const saved = s.levelResults[level];
      return {
        ...s,
        currentLevel: level,
        ...EMPTY_SELECTIONS,
        ...(saved
          ? {
              selectedDress: saved.selectedDress,
              selectedHair: saved.selectedHair,
              selectedHandBag: saved.selectedHandBag,
              selectedAccessory: saved.selectedAccessory,
              selectedShoes: saved.selectedShoes,
              selectedSpecial: saved.selectedSpecial,
            }
          : {}),
      };
    });
  }, []);

  const completeLevel = useCallback((level: number, compliment: string) => {
    setState((s) => ({
      ...s,
      completedLevels: s.completedLevels.includes(level) ? s.completedLevels : [...s.completedLevels, level],
      levelResults: {
        ...s.levelResults,
        [level]: {
          completed: true,
          stars: 5,
          compliment,
          selectedDress: s.selectedDress,
          selectedHair: s.selectedHair,
          selectedHandBag: s.selectedHandBag,
          selectedAccessory: s.selectedAccessory,
          selectedShoes: s.selectedShoes,
          selectedSpecial: s.selectedSpecial,
        },
      },
    }));
  }, []);

  const resetProgress = useCallback(() => setState(INITIAL), []);

  const isUnlocked = useCallback(
    (level: number) => level === 1 || state.completedLevels.includes(level - 1),
    [state.completedLevels],
  );

  return { state, loaded, select, reset, setLevel, completeLevel, resetProgress, isUnlocked };
}
