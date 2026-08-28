import { useEffect, useState, type ReactNode } from "react";
import { PixelHeart } from "@/components/pixel/Scenery";

export function Boy({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <img
      src="/characters/boy.png"
      alt="Boy character"
      className={`animate-bob object-contain ${className}`}
      style={style}
    />
  );
}

export function Girl({
  className = "",
  style,
  sparkle = false,
}: {
  className?: string;
  style?: React.CSSProperties;
  sparkle?: boolean;
}) {
  return (
    <div className={`relative ${className}`} style={style}>
      <img
        src="/characters/girl.png"
        alt="Girl character"
        className="animate-bob h-full w-full object-contain"
      />
      {sparkle ? <span className="animate-glint absolute left-[38%] top-[22%] h-[3px] w-[3px] bg-[var(--star)]" /> : null}
    </div>
  );
}

export function SpeechBubble({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative max-w-[min(90vw,34rem)] ${className}`}>
      <div className="pixel-box bg-[var(--bubble)] px-4 py-3 text-center text-[0.55rem] leading-[1.9] text-[var(--bubble-ink)] sm:text-[0.7rem]">
        {children}
      </div>
      <div className="absolute -bottom-2 left-1/2 h-2 w-4 -translate-x-1/2 bg-[var(--bubble)]" />
    </div>
  );
}

export function ProgressHearts({ level }: { level: number }) {
  return (
    <div className="pointer-events-none absolute left-1/2 top-2 z-30 flex -translate-x-1/2 gap-1 sm:top-3 sm:gap-2">
      {[1, 2, 3, 4].map((n) => (
        <PixelHeart key={n} size={16} color={n <= level ? "var(--heart)" : "var(--heart-empty)"} />
      ))}
    </div>
  );
}

export function PixelButton({
  children,
  onClick,
  variant = "primary",
  className = "",
}: {
  children: ReactNode;
  onClick?: (() => void) | undefined;
  variant?: "primary" | "ghost" | "gold";
  className?: string;
}) {
  // Inline styles guarantee the background colour always renders —
  // Tailwind JIT can skip arbitrary CSS-variable bg classes at runtime.
  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: "oklch(0.76 0.14 355)",   // --btn  (warm pink)
      color:           "oklch(0.25 0.08 330)",    // --btn-ink
    },
    gold: {
      backgroundColor: "oklch(0.84 0.14 88)",    // --gold (amber)
      color:           "oklch(0.24 0.07 300)",    // --ink-deep
    },
    ghost: {
      backgroundColor: "oklch(0.34 0.08 300)",   // --panel (dark purple)
      color:           "oklch(0.95 0.03 320)",    // --panel-ink (near-white)
    },
  };
  const animClass = variant === "primary" ? "animate-pulse-glow" : "";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pixel-box px-4 py-2 text-[0.55rem] transition-transform active:translate-y-[2px] sm:text-[0.7rem] ${animClass} ${className}`}
      style={variantStyles[variant]}
    >
      {children}
    </button>
  );
}

/** Black title card: level name fades in gold, then fades out into the level. */
export function TitleCard({ title, onDone }: { title: string; onDone: () => void }) {
  const [phase, setPhase] = useState<"in" | "out">("in");
  useEffect(() => {
    const a = setTimeout(() => setPhase("out"), 1500);
    const b = setTimeout(onDone, 2300);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [onDone]);

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-black transition-opacity duration-700"
      style={{ opacity: phase === "in" ? 1 : 0 }}
    >
      <h2 className="animate-fade-in px-6 text-center text-[0.75rem] leading-[2] text-[var(--gold)] sm:text-[1.15rem]">
        {title}
      </h2>
    </div>
  );
}

/** Screen shell: fixed 100vw x 100vh, never scrolls. */
export function Screen({
  children,
  sky = "dusk",
  className = "",
}: {
  children: ReactNode;
  sky?: "dusk" | "night" | "golden";
  className?: string;
}) {
  return (
    <section className={`absolute inset-0 h-screen w-screen overflow-hidden sky-${sky} ${className}`}>
      {children}
    </section>
  );
}
