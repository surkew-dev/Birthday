// @ts-nocheck
// Native React port of the standalone fashion-game build. The state machine
// and screens are translated to React idioms; the pure rendering functions
// (buildDoll, SCENE_BUILDERS, startConfetti/startFireworks) are reused as-is
// from the already jsdom-tested vanilla build to avoid behavior drift.
import { useEffect, useRef, useState } from "react";
import { LEVELS, CATEGORY_LABELS } from "./data";
import { buildDoll } from "./character";
import { SCENE_BUILDERS } from "./scenes";
import { startConfetti, startFireworks } from "./fx";
import "./fashion.css";

// ── Tiny WebAudio chime helper (no external audio files needed) ────────────
const AudioCtxCtor =
  typeof window !== "undefined" ? window.AudioContext || window.webkitAudioContext : null;
let actx = null;
function chime(freqs, dur = 0.14, type = "sine", gain = 0.05) {
  try {
    if (!AudioCtxCtor) return;
    if (!actx) actx = new AudioCtxCtor();
    if (actx.state === "suspended") actx.resume();
    freqs.forEach((f, i) => {
      const t0 = actx.currentTime + i * dur * 0.85;
      const osc = actx.createOscillator();
      const g = actx.createGain();
      osc.type = type;
      osc.frequency.value = f;
      g.gain.value = gain;
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g).connect(actx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    });
  } catch {
    /* audio not available — never let this block gameplay */
  }
}
const sfxTap = () => chime([660], 0.08, "square", 0.03);
const sfxSparkle = () => chime([880, 1180, 1480], 0.11, "sine", 0.045);
const sfxStar = () => chime([520, 660], 0.12, "triangle", 0.05);
const sfxTada = () => chime([523, 659, 784, 1046], 0.16, "triangle", 0.06);

// ── Outfit assembly ──────────────────────────────────────────────────────
function defaultSelection(level) {
  return {
    dressIdx: 0,
    outerwearIdx: level.outerwear ? 0 : null,
    beltIdx: level.belt ? 0 : null,
    shoesIdx: level.shoes ? 0 : null,
    accessoryIdxs: new Set(),
  };
}

function assembleOutfit(level, sel) {
  const accessories = [
    ...(level.belt && sel.beltIdx != null ? [level.belt[sel.beltIdx]] : []),
    ...[...sel.accessoryIdxs].sort((a, b) => a - b).map(i => level.accessories[i]),
  ];
  return {
    silhouette: level.silhouette,
    dress: level.dress[sel.dressIdx],
    outerwear:
      level.outerwear && sel.outerwearIdx != null && level.outerwear[sel.outerwearIdx].kind
        ? level.outerwear[sel.outerwearIdx]
        : null,
    shoes: level.shoes ? level.shoes[sel.shoesIdx] : { color: "#7a4b32" },
    accessories,
  };
}

const PREVIEW_OUTFIT = {
  silhouette: "birthday",
  dress: { color: "#e8b8cf", pattern: "sequin", accent: "#fff" },
  outerwear: null,
  shoes: { color: "#e8d3a0" },
  accessories: [
    { kind: "tiara", color: "#e8d9b8" },
    { kind: "necklace", color: "#f7f2e8" },
    { kind: "earrings", color: "#f7f2e8" },
  ],
};

function Doll({ outfit, id, className }) {
  if (!outfit) return <svg id={id} className={className} viewBox="0 0 200 360" />;
  return (
    <svg
      id={id}
      className={className}
      viewBox="0 0 200 360"
      dangerouslySetInnerHTML={{ __html: buildDoll(outfit) }}
    />
  );
}

function TitleSparkles() {
  const dots = Array.from({ length: 20 }).map((_, i) => {
    const x = (i * 43) % 100,
      y = (i * 29) % 100,
      delay = (i % 10) * 0.3;
    return (
      <div
        key={i}
        style={{
          position: "absolute", left: `${x}%`, top: `${y}%`, width: 3, height: 3,
          borderRadius: "50%", background: "#fff3c9", opacity: 0.7,
          animation: `twinkle 2.2s ease-in-out ${delay}s infinite`,
        }}
      />
    );
  });
  return (
    <div id="title-sparkles" className="sparkle-field">
      {dots}
    </div>
  );
}

function SparkleBurst() {
  const dots = Array.from({ length: 8 }).map((_, i) => {
    const ang = (i / 8) * Math.PI * 2;
    const dx = Math.cos(ang) * 46,
      dy = Math.sin(ang) * 46;
    return (
      <span
        key={i}
        style={{
          position: "absolute", left: "50%", top: "55%", fontSize: 12,
          "--dx": `${dx}px`, "--dy": `${dy}px`,
          animation: "sparkleOut .6s ease-out forwards",
        }}
      >
        ✨
      </span>
    );
  });
  return <div className="sparkle-burst">{dots}</div>;
}

export function FashionGame({ onExit }) {
  const [screen, setScreen] = useState("title");
  const [levelIdx, setLevelIdx] = useState(0);
  const [activeCat, setActiveCat] = useState(null);
  const [savedOutfits, setSavedOutfits] = useState([]);
  const [sparkleBurstKey, setSparkleBurstKey] = useState(null);
  const [starsShown, setStarsShown] = useState(0);
  const [msgShown, setMsgShown] = useState(false);
  const [, forceRender] = useState(0);

  const selectionsRef = useRef([]);
  const confettiRef = useRef(null);
  const fwRef = useRef(null);
  const stopFxRef = useRef([]);

  const level = LEVELS[levelIdx];

  function ensureSelection() {
    if (!selectionsRef.current[levelIdx]) selectionsRef.current[levelIdx] = defaultSelection(level);
    return selectionsRef.current[levelIdx];
  }

  function goStart() {
    sfxTap();
    setLevelIdx(0);
    setScreen("intro");
  }

  function enterDressup() {
    sfxTap();
    ensureSelection();
    setActiveCat(level.categories[0]);
    setScreen("dressup");
  }

  function triggerSparkleBurst() {
    const key = Date.now();
    setSparkleBurstKey(key);
    setTimeout(() => setSparkleBurstKey(cur => (cur === key ? null : cur)), 650);
  }

  function selectSwatch(cat, i) {
    const sel = ensureSelection();
    if (cat === "accessories") {
      if (sel.accessoryIdxs.has(i)) sel.accessoryIdxs.delete(i);
      else sel.accessoryIdxs.add(i);
    } else {
      sel[cat + "Idx"] = i;
    }
    sfxSparkle();
    triggerSparkleBurst();
    forceRender(n => n + 1);
  }

  function rate() {
    sfxTap();
    const sel = ensureSelection();
    const outfit = assembleOutfit(level, sel);
    setSavedOutfits(prev => {
      const next = [...prev];
      next[levelIdx] = outfit;
      return next;
    });
    setStarsShown(0);
    setMsgShown(false);
    setScreen("rating");
  }

  useEffect(() => {
    if (screen !== "rating") return;
    const timers = [];
    for (let i = 0; i < 5; i++) {
      timers.push(
        setTimeout(() => {
          setStarsShown(s => s + 1);
          sfxStar();
        }, 220 + i * 180)
      );
    }
    timers.push(
      setTimeout(() => {
        setMsgShown(true);
        sfxTada();
      }, 220 + 5 * 180 + 150)
    );
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, levelIdx]);

  function continueFromRating() {
    sfxTap();
    if (levelIdx < LEVELS.length - 1) {
      setLevelIdx(i => i + 1);
      setScreen("intro");
    } else {
      setScreen("finale");
    }
  }

  useEffect(() => {
    if (screen !== "finale") return;
    stopFxRef.current.forEach(fn => fn());
    const stops = [];
    if (confettiRef.current) stops.push(startConfetti(confettiRef.current));
    if (fwRef.current) stops.push(startFireworks(fwRef.current));
    stopFxRef.current = stops;
    return () => {
      stops.forEach(fn => fn());
      stopFxRef.current = [];
    };
  }, [screen]);

  // stop any running fx loops on unmount, regardless of which screen we leave from
  useEffect(() => {
    return () => stopFxRef.current.forEach(fn => fn());
  }, []);

  function replay() {
    sfxTap();
    selectionsRef.current = [];
    setSavedOutfits([]);
    setLevelIdx(0);
    setScreen("title");
  }

  const gem = screen === "title" ? "#d4a72c" : screen === "finale" ? "#d84a6b" : level.gem;

  const sel =
    screen === "dressup" || screen === "rating" ? selectionsRef.current[levelIdx] || defaultSelection(level) : null;
  const currentOutfit = sel ? assembleOutfit(level, sel) : null;

  return (
    <div className="fg-root">
      <div id="cartridge" style={{ "--level-gem": gem }}>
        <div id="cart-label">
          <div id="cart-gem" />
          <div id="cart-title" className="pixel-font">
            PIXEL RUNWAY
          </div>
        </div>

        <div id="screen">
          {/* TITLE */}
          <div className={`view ${screen === "title" ? "active" : ""}`} style={{alignItems:"center",justifyContent:"center",gap:16,padding:20,textAlign:"center",background:"radial-gradient(ellipse at 50% 20%, #6b4a8a, #3a2a5c 55%, #241a3a)"}}>
            <TitleSparkles />
            <div id="title-heading" className="pixel-font">
              Happy
              <br />
              Birthday!
            </div>
            <Doll id="title-doll" outfit={PREVIEW_OUTFIT} />
            <div id="title-sub">
              A pixel fashion adventure,
              <br />
              made just for you 💕
            </div>
            <button className="btn gold" style={{ marginTop: 6 }} onClick={goStart}>
              ▶ START
            </button>
          </div>

          {/* LEVEL INTRO */}
          <div className={`view ${screen === "intro" ? "active" : ""}`} style={{alignItems:"center",justifyContent:"center",gap:14,padding:24,textAlign:"center",background:"linear-gradient(180deg,#f6ecd9,#e8d8b8)"}}>
            <div id="intro-eyebrow" className="pixel-font">
              LEVEL <span>{levelIdx + 1}</span> OF 5
            </div>
            <div id="intro-title" className="pixel-font">
              {level.title}
            </div>
            <div id="intro-desc">{level.desc}</div>
            <div id="intro-dots">
              {LEVELS.map((_, i) => (
                <div key={i} className={`intro-dot ${i < levelIdx ? "done" : i === levelIdx ? "now" : ""}`} />
              ))}
            </div>
            <button className="btn" style={{ marginTop: 10 }} onClick={enterDressup}>
              Enter ▸
            </button>
          </div>

          {/* DRESS-UP */}
          <div className={`view ${screen === "dressup" ? "active" : ""}`} style={{ padding: 0 }}>
            {screen === "dressup" && sel && (
              <>
                <div id="scene" style={{ background: level.sky }}>
                  <div id="level-tag" className="pixel-font">
                    {level.tag}
                  </div>
                  <div id="scene-deco" dangerouslySetInnerHTML={{ __html: SCENE_BUILDERS[level.key]() }} />
                  <div id="stage">
                    <div id="doll-wrap">
                      <Doll id="doll" outfit={currentOutfit} />
                      <div className="sparkle-burst">{sparkleBurstKey && <SparkleBurst key={sparkleBurstKey} />}</div>
                    </div>
                  </div>
                </div>
                <div id="wardrobe">
                  <div id="tabs">
                    {level.categories.map(cat => (
                      <button
                        key={cat}
                        className={`tab ${cat === activeCat ? "active" : ""}`}
                        onClick={() => {
                          sfxTap();
                          setActiveCat(cat);
                        }}
                      >
                        {CATEGORY_LABELS[cat]}
                      </button>
                    ))}
                  </div>
                  <div id="swatch-rail">
                    {(level[activeCat] || []).map((item, i) => {
                      const isMulti = activeCat === "accessories";
                      const selected = isMulti ? sel.accessoryIdxs.has(i) : sel[activeCat + "Idx"] === i;
                      return (
                        <button
                          key={i}
                          className={`swatch ${selected ? "selected" : ""}`}
                          onClick={() => selectSwatch(activeCat, i)}
                        >
                          <div
                            className={item.color ? "chip" : "chip none"}
                            style={item.color ? { background: item.color } : undefined}
                          />
                          <span>{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div id="bottom-bar">
                    <div id="hearts-mini">
                      {LEVELS.map((_, i) => {
                        const filled = i < levelIdx,
                          now = i === levelIdx;
                        const color = filled ? "#e8879a" : now ? "#d4a72c" : "#d8c39a";
                        return (
                          <span key={i} style={{ color, fontSize: 13 }}>
                            {filled ? "♥" : "♡"}
                          </span>
                        );
                      })}
                    </div>
                    <button className="btn gold" onClick={rate}>
                      Rate My Outfit ★
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* RATING */}
          <div className={`view rating-view-bg ${screen === "rating" ? "active" : ""}`} style={{color:"#fdeede"}}>
            {screen === "rating" && (
              <>
                <Doll id="rating-doll" outfit={savedOutfits[levelIdx] || currentOutfit} />
                <div id="stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={`star ${i < starsShown ? "show" : ""}`}>
                      ★
                    </span>
                  ))}
                </div>
                <div id="rating-msg" className={msgShown ? "show" : ""}>
                  {level.message}
                </div>
                <button className="btn gold" style={{ marginTop: 4 }} onClick={continueFromRating}>
                  Continue ▸
                </button>
              </>
            )}
          </div>

          {/* FINALE */}
          <div className={`view finale-view-bg ${screen === "finale" ? "active" : ""}`}>
            {screen === "finale" && (
              <>
                <div id="runway-stage">
                  <canvas ref={fwRef} id="fw-canvas" />
                  <canvas ref={confettiRef} id="confetti-canvas" />
                  <div id="runway-floor" />
                  <Doll id="runway-doll" outfit={savedOutfits[LEVELS.length - 1]} />
                </div>
                <div id="finale-msg-wrap">
                  <div id="finale-title" className="pixel-font">
                    The End 🌹
                  </div>
                  <div id="gallery">
                    {savedOutfits.map((outfit, i) => (
                      <div key={i} className="gallery-item">
                        <Doll outfit={outfit} />
                      </div>
                    ))}
                  </div>
                  <div id="finale-msg">
                    Happy Birthday 💕 Five looks, one unforgettable you. Every outfit told a little bit of your
                    story — cozy, cultural, joyful, glamorous, and finally, radiant. Here's to another beautiful
                    year.
                  </div>
                  <button className="btn ghost" onClick={replay}>
                    ↺ Play Again
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={() => {
          sfxTap();
          onExit();
        }}
        className="fg-exit-btn pixel-font"
      >
        ← Back
      </button>
    </div>
  );
}
