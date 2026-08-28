import { useEffect, useRef, useState } from "react";
import { BlinkingStars, DriftingClouds, FloatingHearts } from "@/components/pixel/Scenery";
import { PixelButton, Screen, SpeechBubble } from "@/components/game/ui";
import { sfx } from "@/lib/useSound";

// ─────────────────────────────────────────────────────────────────────────────
// LEVEL 7 — "One More Chance"
//
// Stage flow:
//   STAGE_1  → Guy (stage1.png, begging) asks: Breathe or Backflip?
//              YES (Breathe) → DREAM  (happy dream.png, level ends)
//              NO  (Backflip) → girl does backflip, stage1.mp3 plays,
//                               guy switches to stage2.png, meme shows 3s
//   STAGE_2  → Guy (stage2.png, kneeling) asks again
//              YES (Breathe) → DREAM
//              NO  (Backflip) → girl does backflip, stage2.mp3 plays,
//                               guy switches to stage3.png
//   STAGE_3  → Guy (stage3.png, crying) — game ends / onComplete
// ─────────────────────────────────────────────────────────────────────────────

type GameStage = "stage1" | "stage2" | "stage3" | "dream" | "animating";

function useAudio(src: string) {
  const ref = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    ref.current = new Audio(src);
    ref.current.preload = "auto";
    return () => { ref.current?.pause(); };
  }, [src]);
  const play = () => {
    if (!ref.current) return;
    ref.current.currentTime = 0;
    ref.current.play().catch(() => {});
  };
  return play;
}

// ── Starry night + mountain bg ────────────────────────────────────────────────
function NightBg() {
  return (
    <svg viewBox="0 0 400 700" style={{ position:"absolute",inset:0,width:"100%",height:"100%",zIndex:0 }}
      preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="l7sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#060412"/>
          <stop offset="55%"  stopColor="#18103a"/>
          <stop offset="100%" stopColor="#2e1a5a"/>
        </linearGradient>
        <linearGradient id="l7ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a1030"/>
          <stop offset="100%" stopColor="#0a0818"/>
        </linearGradient>
      </defs>
      <rect width="400" height="700" fill="url(#l7sky)"/>
      {/* Stars */}
      {Array.from({length:55},(_,i)=>(
        <circle key={i} cx={(i*79+31)%400} cy={(i*53+7)%320}
          r={i%7===0?1.8:0.9} fill="#f9e8b0" opacity={0.2+i%5*0.12}/>
      ))}
      {/* Moon */}
      <circle cx="340" cy="44" r="22" fill="#f9e0a0" opacity="0.9"/>
      <circle cx="350" cy="37" r="18" fill="#0e0828"/>
      {/* Mountains silhouette */}
      <path d="M0,480 L60,330 L130,430 L200,280 L275,390 L340,310 L400,400 L400,700 L0,700 Z"
        fill="#110d28" opacity="0.9"/>
      <path d="M0,530 L80,410 L155,490 L230,370 L310,460 L400,420 L400,700 L0,700 Z"
        fill="#0e0a22"/>
      {/* Ground */}
      <rect x="0" y="620" width="400" height="80" fill="url(#l7ground)"/>
      {/* Grass blades */}
      {Array.from({length:28},(_,i)=>(
        <rect key={i} x={i*15+((i*7)%8)} y={614} width={2} height={8+(i%4)*3}
          fill="#1a3a1a" opacity={0.5+i%3*0.2}/>
      ))}
    </svg>
  );
}

// ── Breathe animation (gentle scale pulse on girl) ─────────────────────────────
const BREATHE_KEYFRAMES = `
  @keyframes breathe {
    0%,100% { transform: scaleY(1) translateY(0); }
    50%      { transform: scaleY(1.04) translateY(-3px); }
  }
`;

// ── Backflip animation — rotates in-place, wrapper holds layout position ─────
const BACKFLIP_KEYFRAMES = `
  @keyframes backflip {
    0%   { transform: rotate(0deg);   }
    100% { transform: rotate(-360deg); }
  }
`;

export function Level7({ onComplete }: { onComplete: () => void }) {
  const [stage,      setStage]      = useState<GameStage>("stage1");
  const [girlAnim,  setGirlAnim]   = useState<"idle"|"breathe"|"backflip">("idle");
  const [showMeme,  setShowMeme]    = useState(false);
  const [memeOpacity, setMemeOpacity] = useState(0);

  const playStage1 = useAudio("/stage1.mp3");
  const playStage2 = useAudio("/stage2.mp3");

  // ── Guy image per stage ───────────────────────────────────────────────────
  const guyImg = {
    stage1:    "/characters/stage1.png",
    stage2:    "/characters/stage2.png",
    stage3:    "/characters/stage3.png",
    dream:     "/characters/dream.png",
    animating: stage === "stage1" ? "/characters/stage1.png" : "/characters/stage2.png",
  }[stage];

  // ── Question text per stage ───────────────────────────────────────────────
  const question = stage === "stage1" || (stage === "animating" && girlAnim === "backflip")
    ? "Will you give me another chance?"
    : stage === "stage2"
    ? "Please… one more chance?"
    : "";

  const subtext = "Breathe for yes, backflip for no";

  // ── Handle YES (Breathe) ──────────────────────────────────────────────────
  const handleBreathe = () => {
    sfx.blip();
    setGirlAnim("breathe");
    setTimeout(() => {
      setGirlAnim("idle");
      setStage("dream");
      sfx.win();
    }, 1800);
  };

  // ── Handle NO (Backflip) ─────────────────────────────────────────────────
  const handleBackflip = () => {
    sfx.blip();
    setGirlAnim("backflip");
    setStage("animating");

    const currentStage = stage;

    // Play appropriate audio
    if (currentStage === "stage1") playStage1();
    else playStage2();

    // After backflip (1.1s), show meme then advance stage
    setTimeout(() => {
      setGirlAnim("idle");

      if (currentStage === "stage1") {
        // Show meme for 3s with fade in/out, then go to stage2
        setShowMeme(true);
        setTimeout(() => setMemeOpacity(1), 650);
        setTimeout(() => setMemeOpacity(0), 2600);
        setTimeout(() => {
          setShowMeme(false);
          setStage("stage2");
        }, 3200);
      } else {
        // stage2 backflip → stage3 (crying, game ends after 3s)
        setStage("stage3");
        setTimeout(() => onComplete(), 3500);
      }
    }, 1100);
  };

  const showButtons = stage === "stage1" || stage === "stage2";
  const isDream     = stage === "dream";
  const isStage3    = stage === "stage3";

  return (
    <Screen sky="night" className="touch-none overflow-hidden">
      <NightBg />
      <BlinkingStars count={40} bright />
      <DriftingClouds />
      {isDream && <FloatingHearts count={20} />}

      <style>{BREATHE_KEYFRAMES + BACKFLIP_KEYFRAMES}</style>

      {/* ── Main scene layout ── */}
      <div style={{
        position:"absolute", inset:0,
        display:"flex", flexDirection:"column",
        alignItems:"center", justifyContent:"center",
        gap:0, zIndex:10,
        padding:"0 16px",
      }}>

        {/* ── Characters row ── */}
        <div style={{
          display:"flex",
          alignItems:"flex-end",
          justifyContent:"center",
          gap:"min(6vw,40px)",
          width:"100%",
          flex:1,
          paddingBottom:8,
        }}>

          {/* ── GUY (left) ── */}
          <div style={{
            display:"flex",
            flexDirection:"column",
            alignItems:"center",
            flex:1,
            maxWidth:"min(40vw,220px)",
          }}>
            <img
              src={guyImg}
              alt="Guy"
              draggable={false}
              style={{
                height:"min(46vh,320px)",
                width:"auto",
                objectFit:"contain",
                imageRendering:"auto",
                filter:"drop-shadow(0 6px 12px rgba(0,0,0,0.7))",
                transition:"filter 0.3s",
              }}
            />
          </div>

          {/* ── GIRL (right) — outer div holds layout, inner img animates ── */}
          <div style={{
            display:"flex",
            flexDirection:"column",
            alignItems:"center",
            flex:1,
            maxWidth:"min(40vw,220px)",
          }}>
            {/* Size-holding wrapper — never moves, keeps girl in place */}
            <div style={{
              height:"min(46vh,320px)",
              width:"min(40vw,200px)",
              position:"relative",
              display:"flex",
              alignItems:"center",
              justifyContent:"center",
            }}>
              <img
                src="/characters/girl.png"
                alt="Girl"
                draggable={false}
                style={{
                  height:"100%",
                  width:"auto",
                  objectFit:"contain",
                  imageRendering:"auto",
                  filter:"drop-shadow(0 6px 12px rgba(0,0,0,0.7))",
                  /* rotate around own centre — wrapper prevents layout shift */
                  transformOrigin:"center center",
                  animation:
                    girlAnim === "breathe"
                      ? "breathe 0.9s ease-in-out 2"
                      : girlAnim === "backflip"
                      ? "backflip 1.1s ease-in-out 1 forwards"
                      : undefined,
                }}
              />
            </div>
          </div>
        </div>

        {/* ── Speech bubble + buttons ── */}
        <div style={{
          display:"flex", flexDirection:"column",
          alignItems:"center", gap:10,
          width:"100%", paddingBottom:16,
          zIndex:20,
        }}>

          {/* Stage 1 & 2 — question */}
          {showButtons && (
            <>
              <SpeechBubble>
                {question}
              </SpeechBubble>
              <div style={{
                fontFamily:"'Press Start 2P',monospace",
                fontSize:"min(1.4vw,7px)",
                color:"rgba(249,229,71,0.7)",
                textAlign:"center",
              }}>
                {subtext}
              </div>
              <div style={{ display:"flex", gap:10, marginTop:4 }}>
                <PixelButton variant="gold" onClick={handleBreathe}>
                  🌬️ Breathe
                </PixelButton>
                <PixelButton variant="ghost" onClick={handleBackflip}>
                  🤸 Backflip
                </PixelButton>
              </div>
            </>
          )}

          {/* Dream / YES scene */}
          {isDream && (
            <SpeechBubble>
              She said yes… 💖 This is a dream come true! 🌟
            </SpeechBubble>
          )}

          {/* Stage 3 — crying */}
          {isStage3 && (
            <SpeechBubble>
              …okay. I understand. 💔
            </SpeechBubble>
          )}

          {/* Dream continue button */}
          {isDream && (
            <PixelButton onClick={onComplete}>
              Continue 💕
            </PixelButton>
          )}
        </div>
      </div>

      {/* ── Meme overlay — fades in/out ── */}
      {showMeme && (
        <div style={{
          position:"fixed", inset:0, zIndex:80,
          display:"flex", alignItems:"center", justifyContent:"center",
          background:"rgba(0,0,0,0.6)",
          opacity: memeOpacity,
          transition:"opacity 0.35s ease",
          pointerEvents:"none",
        }}>
          <img
            src="/meme.jpg"
            alt="meme"
            draggable={false}
            style={{
              maxWidth:"min(80vw,420px)",
              maxHeight:"min(70vh,480px)",
              objectFit:"contain",
              borderRadius:8,
              boxShadow:"0 0 40px rgba(0,0,0,0.8)",
            }}
          />
        </div>
      )}
    </Screen>
  );
}
