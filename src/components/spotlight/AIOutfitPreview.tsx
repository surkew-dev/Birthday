import { useCallback, useState } from "react";
// The exported project shipped only a CDN stub for this image, so it points
// at the cleaned character PNG bundled with this game instead.
const baseCharacter = { url: "/dressup/base.png" };
import { PixelButton } from "@/components/spotlight/pixel/PixelButton";
import { PixelPanel } from "@/components/spotlight/pixel/PixelPanel";
import { buildOutfitRequest, generateOutfitPreview } from "@/spotlight/services/aiOutfitGenerator";
import type { Selections } from "@/spotlight/game/useGameState";
import { RatingStars } from "./Celebration";

type Status = "idle" | "loading" | "done" | "error";

interface Props {
  level: number;
  selections: Selections;
  savedPreview: string | null;
  onSavePreview: (url: string) => void;
  onBack: () => void;
  onNext: () => void;
  nextLabel: string;
}

export function AIOutfitPreview({ level, selections, savedPreview, onSavePreview, onBack, onNext, nextLabel }: Props) {
  const [status, setStatus] = useState<Status>(savedPreview ? "done" : "idle");
  const [image, setImage] = useState<string | null>(savedPreview);
  const [isFinal, setIsFinal] = useState(!!savedPreview);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async () => {
    setStatus("loading");
    setError(null);
    setIsFinal(false);
    setProgress(8);
    const tick = setInterval(() => setProgress((p) => Math.min(p + 3, 92)), 700);
    try {
      const req = buildOutfitRequest(selections, level, baseCharacter.url);
      const result = await generateOutfitPreview(req, (dataUrl, final) => {
        setImage(dataUrl);
        setIsFinal(final);
        setProgress((p) => Math.max(p, final ? 100 : 60));
      });
      setImage(result.imageUrl);
      setIsFinal(true);
      setProgress(100);
      setStatus("done");
      onSavePreview(result.imageUrl);
    } catch (e) {
      // The server may hand back a JSON envelope; show only the friendly
      // sentence and keep the technical detail in the console. She should
      // never see a raw error payload.
      const rawMsg = e instanceof Error ? e.message : "Unknown error";
      let friendly = rawMsg;
      try {
        const parsed = JSON.parse(rawMsg) as { error?: { message?: string; detail?: string } };
        if (parsed?.error?.message) {
          friendly = parsed.error.message;
          if (parsed.error.detail) console.warn("[AI stylist]", parsed.error.detail);
        }
      } catch {
        /* not JSON — use as-is */
      }
      if (friendly.length > 160) friendly = "The AI stylist couldn't finish this one.";
      setError(friendly);
      setStatus("error");
    } finally {
      clearInterval(tick);
    }
  }, [level, selections, onSavePreview]);

  return (
    <PixelPanel className="mx-auto w-full max-w-xl text-center">
      <h2 className="text-sm text-gold text-pixel-shadow">YOUR AI LOOK ✨</h2>

      {status === "idle" && (
        <>
          <p className="mt-3 text-lg text-foreground/90">See your outfit brought to life with AI!</p>
          <div className="mt-4 flex flex-col gap-2">
            <PixelButton variant="gold" onClick={run}>
              ✨ Create AI Outfit
            </PixelButton>
            <PixelButton variant="ghost" onClick={onBack}>
              ← Back to Outfit
            </PixelButton>
          </div>
        </>
      )}

      {status === "loading" && (
        <div className="mt-4">
          <p className="text-lg text-peach">Creating your look... ✨</p>
          <div className="mx-auto mt-2 h-6 w-full max-w-sm border-4 border-outline bg-deep">
            <div className="h-full bg-primary transition-[width] duration-500" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-2 text-base text-foreground/80">Your outfit is being brought to life!</p>
          {image && (
            <img
              src={image}
              alt="AI outfit preview rendering"
              className={`mx-auto mt-3 w-full max-w-xs border-4 border-outline ${isFinal ? "" : "blur-md"}`}
            />
          )}
        </div>
      )}

      {status === "done" && image && (
        <div className="mt-3">
          <img src={image} alt="AI generated preview of your outfit" className="mx-auto w-full max-w-xs border-4 border-outline" />
          <div className="mt-3">
            <RatingStars animate={false} />
          </div>
          <p className="mt-1 text-xl text-peach">You look amazing! 💖</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <PixelButton variant="violet" onClick={run}>
              ↻ Try Again
            </PixelButton>
            <PixelButton variant="ghost" onClick={onBack}>
              ← Back
            </PixelButton>
            <PixelButton variant="gold" onClick={onNext}>
              {nextLabel}
            </PixelButton>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="mt-3">
          <p className="text-lg text-peach">Oops! The AI stylist is taking a little break. 💖</p>
          <p className="text-lg">Your outfit is still perfect!</p>
          <div className="mt-2">
            <RatingStars animate={false} />
          </div>
          <p className="mt-2 text-base text-muted-foreground">{error}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <PixelButton variant="violet" onClick={run}>
              Try Again
            </PixelButton>
            <PixelButton variant="gold" onClick={onNext}>
              Continue Without AI
            </PixelButton>
          </div>
        </div>
      )}
    </PixelPanel>
  );
}
