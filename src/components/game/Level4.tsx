import { useEffect, useRef, useState } from "react";
import { PixelSprite } from "@/components/pixel/PixelSprite";
import { kirbyPalette, kirbySprite } from "@/components/pixel/sprites";
import { BlinkingStars, DriftingClouds, FloatingHearts } from "@/components/pixel/Scenery";
import { PixelButton, ProgressHearts, Screen } from "@/components/game/ui";
import { sfx } from "@/lib/useSound";

// ── Level 4 — Song For You ────────────────────────────────────────────────────
// Video: /song.mp4 (place file in public/ folder)
// Progress bar tracks actual video playback position.
// Win triggers when video ends OR progress bar reaches 100%.
// ─────────────────────────────────────────────────────────────────────────────

export function Level4({ onComplete }: { onComplete: () => void }) {
  const videoRef              = useRef<HTMLVideoElement>(null);
  const [playing,  setPlaying]  = useState(false);
  const [progress, setProgress] = useState(0);
  const [won,      setWon]      = useState(false);

  // ── Sync progress bar with video current time ────────────────────────────
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    const onTimeUpdate = () => {
      if (!vid.duration) return;
      setProgress((vid.currentTime / vid.duration) * 100);
    };

    const onEnded = () => {
      setProgress(100);
      setPlaying(false);
    };

    vid.addEventListener("timeupdate", onTimeUpdate);
    vid.addEventListener("ended",      onEnded);
    return () => {
      vid.removeEventListener("timeupdate", onTimeUpdate);
      vid.removeEventListener("ended",      onEnded);
    };
  }, []);

  // ── Win when progress hits 100 ───────────────────────────────────────────
  useEffect(() => {
    if (progress < 100 || won) return;
    setWon(true);
    sfx.win();
    const t = setTimeout(onComplete, 1400);
    return () => clearTimeout(t);
  }, [progress, won, onComplete]);

  // ── Play / pause helpers ─────────────────────────────────────────────────
  const handlePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    sfx.blip();
    if (playing) {
      vid.pause();
      setPlaying(false);
    } else {
      vid.play().catch(() => {});
      setPlaying(true);
    }
  };

  const handleRestart = () => {
    const vid = videoRef.current;
    if (!vid) return;
    sfx.blip();
    vid.currentTime = 0;
    setProgress(0);
    if (playing) vid.play().catch(() => {});
  };

  return (
    <Screen sky="dusk">
      <BlinkingStars count={40} />
      <DriftingClouds />
      {playing ? <FloatingHearts count={22} /> : <FloatingHearts count={8} />}
      <ProgressHearts level={4} />

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-3 sm:flex-row sm:gap-8">

        {/* ── Windows 98-style pixel player ── */}
        <div className="pixel-box w-[min(90vw,26rem)] bg-[var(--win)] p-[6px]">

          {/* Title bar */}
          <div className="mb-[6px] flex items-center justify-between bg-[var(--win-bar)] px-2 py-1">
            <span className="text-[0.4rem] text-[var(--win-bar-ink)] sm:text-[0.45rem]">
              song4erivan.mp4
            </span>
            <span className="flex gap-1">
              {["_", "□", "×"].map((g) => (
                <span
                  key={g}
                  className="flex h-3 w-3 items-center justify-center bg-[var(--win)] text-[0.35rem] text-[var(--ink-deep)]"
                  style={{ boxShadow: "inset -1px -1px 0 #7a5c8c, inset 1px 1px 0 #fff" }}
                >
                  {g}
                </span>
              ))}
            </span>
          </div>

          {/* Video player */}
          <div className="aspect-video w-full bg-black overflow-hidden">
            <video
              ref={videoRef}
              src="/song.mp4"
              className="h-full w-full object-contain"
              playsInline
              preload="metadata"
              style={{ display: "block" }}
            />
          </div>

          {/* Progress bar */}
          <div
            className="mt-2 h-3 w-full bg-[var(--win-track)]"
            style={{ boxShadow: "inset 1px 1px 0 #7a5c8c" }}
          >
            <div
              className="h-full bg-[var(--gold)]"
              style={{ width: `${progress}%`, transition: "width .26s linear" }}
            />
          </div>

          {/* Controls */}
          <div className="mt-2 flex items-center justify-center gap-2">
            <PixelButton
              variant={playing ? "ghost" : "primary"}
              onClick={handlePlay}
            >
              {playing ? "❚❚ Pause" : "▶ Play"}
            </PixelButton>

            <PixelButton variant="ghost" onClick={handleRestart}>
              ⏮
            </PixelButton>

            <PixelButton variant="gold" onClick={onComplete}>
              ⏭
            </PixelButton>
          </div>
        </div>

        {/* Level title */}
        <h1 className="text-center text-[0.85rem] leading-[2] text-[var(--heart)] sm:text-[1.6rem]">
          Song
          <br />
          For
          <br />
          You
        </h1>
      </div>

      {/* Crying-happy pixel friend */}
      <div className="absolute bottom-3 right-3 flex flex-col items-center sm:bottom-6 sm:right-8">
        <PixelSprite
          rows={kirbySprite}
          palette={kirbyPalette}
          className={`pixelated h-[14vh] w-auto ${playing ? "animate-sway-fast" : "animate-sway"}`}
        />
        <div className="relative -mt-4 h-4 w-16">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="animate-tear absolute h-2 w-1 bg-[var(--tear)]"
              style={{
                left: `${20 + i * 22}%`,
                animationDelay: `${i * 0.3}s`,
                opacity: playing ? 1 : 0.5,
              }}
            />
          ))}
        </div>
      </div>
    </Screen>
  );
}
