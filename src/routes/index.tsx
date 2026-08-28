import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { TitleScreen } from "@/components/game/TitleScreen";
import { Level1 } from "@/components/game/Level1";
import { Level2 } from "@/components/game/Level2";
import { Level3 } from "@/components/game/Level3";
import { Level4 } from "@/components/game/Level4";
import { Level5 } from "@/components/game/Level5";
import { Level6 } from "@/components/game/Level6";
import { Level8 } from "@/components/game/Level8";
import { Level9 } from "@/components/game/Level9";
import { Level10 } from "@/components/game/Level10";
import { Level7 } from "@/components/game/Level7";
import { Ending } from "@/components/game/Ending";
import { FashionStage } from "@/components/game/FashionStage";
import { TitleCard } from "@/components/game/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Happy Birthday, Erivan" },
      { name: "description", content: "A dreamy pixel-art birthday game for Erivan." },
      { property: "og:title", content: "Happy Birthday, Erivan 💕" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Game,
});

type Stage = "title"|"l1"|"l2"|"l3"|"l4"|"l5"|"l6"|"l7"|"l8"|"l9"|"l10"|"end"|"fashion";

const CARDS: Record<Stage, string | null> = {
  title:   null,
  l1:      "Level 1 — Find My Way",
  l2:      "Level 2 — Road to Zakho",
  l3:      "Level 3 — Kurdish Crush 🌹",
  l4:      "Level 4 — Song For You",
  l5:      "Level 5 — Shield your Heart",
  l6:      "Level 6 — Garden of Flowers",
  l8:      "Level 8 — A Letter for Zakho ✉️",
  l9:      "Level 9 — Another Chance",
  l10:     "Level 10 — Birthday Cake Studio 🎂",
  l7:      "Level 7 — Written in Fire",
  end:     null,
  fashion: null,
};

function Game() {
  const [stage,      setStage]      = useState<Stage>("title");
  const [card,       setCard]       = useState<string | null>(null);
  const [wiping,     setWiping]     = useState(false);
  const [giftPlayed, setGiftPlayed] = useState(false);

  const go = useCallback((next: Stage) => {
    setWiping(true);
    setTimeout(() => {
      setStage(next);
      setCard(CARDS[next]);
      setWiping(false);
    }, 480);
  }, []);

  const handleFashionBack = useCallback(() => {
    setGiftPlayed(true);
    go("end");
  }, [go]);

  return (
    <main className="fixed inset-0 h-screen w-screen overflow-hidden bg-black">
      <h1 className="sr-only">Happy Birthday, Erivan - Here is a little gift</h1>

      {stage === "title"   && <TitleScreen onStart={() => go("l1")} />}
      {stage === "l1"      && <Level1 onComplete={() => go("l2")} />}
      {stage === "l2"      && <Level2 onComplete={() => go("l3")} />}
      {stage === "l3"      && <Level6 onComplete={() => go("l4")} />}
      {stage === "l4"      && <Level4 onComplete={() => go("l5")} />}
      {stage === "l5"      && <Level5 onComplete={() => go("l6")} />}
      {stage === "l6"      && <Level3 onComplete={() => go("l7")} />}
      {stage === "l7"      && <Level9 onComplete={() => go("l8")} />}
      {stage === "l8"      && <Level8 onComplete={() => go("l9")} />}
      {stage === "l9"      && <Level7 onComplete={() => go("l10")} />}
      {stage === "l10"     && <Level10 onComplete={() => go("end")} />}
      {stage === "end"     && (
        <Ending
          onRestart={() => go("title")}
          onFashion={() => go("fashion")}
          giftPlayed={giftPlayed}
        />
      )}
      {stage === "fashion" && <FashionStage onBack={handleFashionBack} />}

      {card && <TitleCard title={card} onDone={() => setCard(null)} />}

      {/* Pixel wipe */}
      <div
        className="pointer-events-none absolute inset-0 z-50 grid grid-cols-8 grid-rows-8"
        style={{ opacity: wiping ? 1 : 0, transition: wiping ? "none" : "opacity .3s" }}
      >
        {Array.from({ length: 64 }, (_, i) => (
          <span key={i} className="bg-black"
            style={{ opacity: wiping ? 1 : 0,
              transition: `opacity .18s steps(2) ${((i*7)%64)*0.005}s` }} />
        ))}
      </div>
    </main>
  );
}
