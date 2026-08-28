import { BlinkingStars, DriftingClouds, FloatingHearts, PixelHeart } from "@/components/pixel/Scenery";
import { Boy, Girl, PixelButton, Screen } from "@/components/game/ui";
import { sfx } from "@/lib/useSound";

export function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <Screen sky="dusk">
      <BlinkingStars count={50} />
      <FloatingHearts count={16} />
      <DriftingClouds />

      <div className="absolute left-3 top-3 z-20 flex gap-1 sm:left-5 sm:top-5">
        {[0, 1, 2].map((i) => (
          <PixelHeart key={i} size={18} />
        ))}
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-4">
        <h1 className="text-center text-[0.7rem] leading-[2] text-[var(--gold)] drop-shadow-[0_2px_0_var(--ink-deep)] sm:text-[1.3rem]">
          Happy Birthday, Erivan! 💕
        </h1>
        <p className="text-center text-[0.45rem] leading-[2] text-[var(--heart)] sm:text-[0.6rem]">
          Press Start to begin your happiest birthday adventure yet 🌟🎁<br />
          today’s quest is all about you 🧁🎮
        </p>

        {/* both characters on a floating pink cloud */}
        <div className="animate-hover relative flex items-end justify-center">
          <Boy className="h-[34vh] w-auto max-w-[38vw] object-contain" />
          <Girl className="h-[32vh] w-auto max-w-[38vw] object-contain" />
          <svg
            viewBox="0 0 24 7"
            className="pixelated absolute -bottom-[3vh] left-1/2 h-[7vh] w-[46vw] -translate-x-1/2 max-w-[22rem]"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            {[
              "....CCCCCCCCCCCC....",
              "..CCCCCCCCCCCCCCCC..",
              "CCCCCCCCCCCCCCCCCCCC",
              ".CCCCCCCCCCCCCCCCCC.",
              "...CCCCCCCCCCCCCC...",
            ].map((row, y) =>
              row.split("").map((ch, x) =>
                ch === "C" ? (
                  <rect key={`${x}-${y}`} x={x + 2} y={y + 1} width={1.02} height={1.02} fill="var(--cloud-pink)" />
                ) : null,
              ),
            )}
          </svg>
        </div>

        <PixelButton
          className="mt-[4vh]"
          onClick={() => {
            sfx.win();
            onStart();
          }}
        >
          ▶ START
        </PixelButton>
      </div>
    </Screen>
  );
}
