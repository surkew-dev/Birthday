import { useState } from "react";
import { FloatingHearts, BlinkingStars, DriftingClouds } from "@/components/pixel/Scenery";
import { Girl, PixelButton, ProgressHearts, Screen, SpeechBubble } from "@/components/game/ui";
import { sfx } from "@/lib/useSound";

// ─── Types ────────────────────────────────────────────────────────────────────
type ItemKind = "dress" | "outer" | "shoes" | "accessory";

interface FashionItem {
  id: string;
  label: string;
  emoji: string;
  color: string;   // pixel swatch color
  color2?: string; // optional second tone
}

interface FashionLevel {
  sublevel: number;
  title: string;
  subtitle: string;
  sky: "dusk" | "golden" | "night";
  bgLabel: string;         // decorative scene label
  BgScene: () => JSX.Element;
  categories: { kind: ItemKind; label: string; items: FashionItem[] }[];
  compliment: string;
  starLine: string;
}

// ─── Pixel swatch (inline SVG block of colour with highlights) ────────────────
function Swatch({ color, color2, size = 22 }: { color: string; color2?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 8 8" style={{ imageRendering: "pixelated", flexShrink: 0 }} shapeRendering="crispEdges">
      <rect x={0} y={0} width={8} height={8} fill={color} />
      {color2 && <rect x={0} y={4} width={8} height={4} fill={color2} />}
      {/* highlight */}
      <rect x={1} y={1} width={2} height={1} fill="rgba(255,255,255,0.45)" />
      {/* shadow */}
      <rect x={5} y={6} width={2} height={1} fill="rgba(0,0,0,0.25)" />
    </svg>
  );
}

// ─── Pixel star (5 stars) ─────────────────────────────────────────────────────
function FiveStars() {
  return (
    <div style={{ display: "flex", gap: 3, justifyContent: "center" }}>
      {[0,1,2,3,4].map(i => (
        <svg key={i} width={16} height={16} viewBox="0 0 12 12" style={{ imageRendering: "pixelated" }} shapeRendering="crispEdges">
          <polygon points="6,0 7.5,4.5 12,4.5 8.5,7 10,12 6,9 2,12 3.5,7 0,4.5 4.5,4.5" fill="#FFD700" />
        </svg>
      ))}
    </div>
  );
}

// ─── Background scenes ────────────────────────────────────────────────────────

function CafeScene() {
  return (
    <div className="pointer-events-none absolute inset-0" style={{ overflow: "hidden" }}>
      {/* warm café wall */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#3d1a0a 0%,#6b2d0e 40%,#8b4513 100%)" }} />
      {/* window with rain */}
      <div style={{ position: "absolute", top: "8%", left: "5%", width: "28%", height: "38%", background: "#1a3a5c", border: "4px solid #7d5a3c", boxSizing: "border-box" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#2a5580 0%,#1a3a5c 100%)", opacity: 0.9 }} />
        {/* rain drops */}
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} style={{
            position: "absolute", width: 2, background: "#7ab4d4", opacity: 0.7,
            left: `${(i * 37) % 90}%`, top: `${(i * 23) % 80}%`,
            height: `${8 + (i % 5) * 4}%`,
            animation: `rainDrop ${0.6 + (i % 4) * 0.2}s linear infinite`,
            animationDelay: `${-i * 0.15}s`,
          }} />
        ))}
        {/* cross frame */}
        <div style={{ position: "absolute", left: "49%", top: 0, bottom: 0, width: 3, background: "#7d5a3c" }} />
        <div style={{ position: "absolute", top: "49%", left: 0, right: 0, height: 3, background: "#7d5a3c" }} />
      </div>
      {/* table */}
      <div style={{ position: "absolute", bottom: "18%", left: "50%", transform: "translateX(-50%)", width: "40%", height: 10, background: "#5a3410", borderRadius: 2 }} />
      <div style={{ position: "absolute", bottom: "10%", left: "55%", width: 6, height: "10%", background: "#5a3410" }} />
      <div style={{ position: "absolute", bottom: "10%", left: "43%", width: 6, height: "10%", background: "#5a3410" }} />
      {/* coffee cup */}
      <div style={{ position: "absolute", bottom: "22%", left: "52%", width: 22, height: 18 }}>
        <svg viewBox="0 0 12 10" style={{ width: "100%", height: "100%", imageRendering: "pixelated" }} shapeRendering="crispEdges">
          <rect x={1} y={3} width={8} height={7} fill="#fff8f0" />
          <rect x={2} y={1} width={6} height={3} fill="#6b3a1f" />
          <rect x={9} y={4} width={2} height={3} rx={1} fill="#d4a070" />
          <rect x={2} y={3} width={6} height={1} fill="#c8a060" />
        </svg>
      </div>
      {/* warm lights string */}
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{
          position: "absolute", top: `${6 + Math.sin(i * 0.9) * 4}%`,
          left: `${10 + i * 11}%`, width: 8, height: 8,
          background: "#ffe066", borderRadius: "50%",
          boxShadow: "0 0 8px 3px #ffe066",
          opacity: 0.85,
        }} />
      ))}
    </div>
  );
}

function KurdistanMountainScene() {
  return (
    <div className="pointer-events-none absolute inset-0" style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#2a6b2a 0%,#4a9a3a 35%,#c8e870 60%,#e8d870 80%,#f0e090 100%)" }} />
      {/* mountains */}
      {[[0,60,220],[160,50,180],[340,55,200],[480,45,160]].map(([x,y,w],i) => (
        <div key={i} style={{ position: "absolute", bottom: `${32+i*2}%`, left: `${x/6.6}%` }}>
          <svg viewBox={`0 0 ${w} ${y+40}`} style={{ width: `${w/6.6}%`, imageRendering: "pixelated" }} shapeRendering="crispEdges">
            <polygon points={`${w/2},0 ${w},${y+40} 0,${y+40}`} fill={i%2===0?"#3a7a2a":"#2d6020"} />
            <polygon points={`${w/2},0 ${w/2+20},${y*0.4} ${w/2-20},${y*0.4}`} fill="#f0f8ff" opacity="0.7" />
          </svg>
        </div>
      ))}
      {/* flowers */}
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} style={{
          position: "absolute", bottom: `${28+Math.random()*8}%`,
          left: `${i*10+Math.random()*6}%`,
          fontSize: "min(3vw,18px)",
        }}>
          {["🌸","🌺","🌼","🌻","💐"][i%5]}
        </div>
      ))}
      {/* village huts */}
      {[20,55,78].map((x,i) => (
        <div key={i} style={{ position: "absolute", bottom: "28%", left: `${x}%` }}>
          <svg viewBox="0 0 20 18" style={{ width: "min(7vw,44px)", imageRendering: "pixelated" }} shapeRendering="crispEdges">
            <rect x={2} y={8} width={16} height={10} fill="#c8a060" />
            <polygon points="0,8 10,0 20,8" fill="#c03030" />
            <rect x={7} y={12} width={6} height={6} fill="#5a3010" />
            <rect x={3} y={10} width={4} height={3} fill="#7ab4d4" />
            <rect x={13} y={10} width={4} height={3} fill="#7ab4d4" />
          </svg>
        </div>
      ))}
    </div>
  );
}

function SunsetPicnicScene() {
  return (
    <div className="pointer-events-none absolute inset-0" style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#e8602a 0%,#f09040 25%,#f8c060 50%,#90c878 70%,#60a050 100%)" }} />
      {/* sun */}
      <div style={{ position: "absolute", top: "8%", right: "12%", width: "min(10vw,60px)", height: "min(10vw,60px)", background: "#ffe060", borderRadius: "50%", boxShadow: "0 0 30px 10px #ffa030" }} />
      {/* lake reflection */}
      <div style={{ position: "absolute", bottom: "22%", left: "10%", right: "10%", height: "12%", background: "rgba(100,160,220,0.55)", borderRadius: "50%", filter: "blur(2px)" }} />
      {/* mountains silhouette */}
      <div style={{ position: "absolute", bottom: "32%", left: 0, right: 0 }}>
        <svg viewBox="0 0 660 120" style={{ width: "100%", imageRendering: "pixelated" }} shapeRendering="crispEdges" preserveAspectRatio="none">
          <polygon points="0,120 80,30 160,80 260,20 360,70 460,15 560,60 660,35 660,120" fill="#3a6030" />
        </svg>
      </div>
      {/* picnic blanket */}
      <div style={{ position: "absolute", bottom: "18%", left: "30%", width: "38%", height: "8%" }}>
        <svg viewBox="0 0 100 25" style={{ width: "100%", height: "100%", imageRendering: "pixelated" }} shapeRendering="crispEdges">
          <rect x={0} y={0} width={100} height={25} fill="#e04040" />
          {[0,10,20,30,40,50,60,70,80,90].map(x=>(
            <rect key={x} x={x} y={0} width={5} height={25} fill="#fff" opacity={0.25} />
          ))}
          {[0,8,16].map(y=>(
            <rect key={y} x={0} y={y} width={100} height={4} fill="#fff" opacity={0.25} />
          ))}
        </svg>
      </div>
      {/* flowers */}
      {["🌸","🌼","🌺","🌸","🌼"].map((f,i) => (
        <div key={i} style={{ position: "absolute", bottom: `${26+i*2}%`, left: `${8+i*18}%`, fontSize: "min(3vw,16px)" }}>{f}</div>
      ))}
    </div>
  );
}

function LuxuryNightScene() {
  return (
    <div className="pointer-events-none absolute inset-0" style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#0a0a1a 0%,#1a1a3a 50%,#2a1a0a 100%)" }} />
      {/* city lights through window */}
      {Array.from({ length: 30 }, (_, i) => (
        <div key={i} style={{
          position: "absolute",
          left: `${(i * 43) % 95}%`,
          bottom: `${10 + (i * 17) % 35}%`,
          width: `${4 + (i % 3) * 3}px`, height: `${8 + (i % 4) * 6}px`,
          background: ["#ffe066","#66aaff","#ff9944","#88ffcc"][i % 4],
          opacity: 0.7 + Math.random() * 0.3,
        }} />
      ))}
      {/* chandelier */}
      <div style={{ position: "absolute", top: "2%", left: "50%", transform: "translateX(-50%)" }}>
        <svg viewBox="0 0 60 40" style={{ width: "min(14vw,90px)", imageRendering: "pixelated" }} shapeRendering="crispEdges">
          <rect x={28} y={0} width={4} height={8} fill="#c8a840" />
          <ellipse cx={30} cy={16} rx={20} ry={6} fill="#c8a840" />
          {[10,18,24,30,36,42,50].map((x,i) => (
            <g key={i}>
              <line x1={x} y1={16} x2={x} y2={28} stroke="#c8a840" strokeWidth={1} />
              <circle cx={x} cy={30} r={3} fill="#ffe066" />
            </g>
          ))}
        </svg>
      </div>
      {/* golden decorations */}
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} style={{
          position: "absolute", top: `${20+i*12}%`, left: `${2+i*18}%`,
          fontSize: "min(2.5vw,14px)", opacity: 0.8,
        }}>✨</div>
      ))}
      {/* floor */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "18%", background: "#1a0e06" }} />
      <div style={{ position: "absolute", bottom: "17%", left: 0, right: 0, height: 3, background: "#c8a840" }} />
    </div>
  );
}

function BirthdayScene() {
  return (
    <div className="pointer-events-none absolute inset-0" style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#6b2080 0%,#a040c0 40%,#e070d0 70%,#f0b0e0 100%)" }} />
      {/* balloons */}
      {[["#ff4466","15%","12%"],["#44aaff","28%","8%"],["#ffdd00","70%","10%"],["#ff88cc","82%","14%"],["#88ff88","50%","6%"]].map(([c,l,t],i) => (
        <div key={i} style={{ position: "absolute", left: l, top: t }}>
          <svg viewBox="0 0 20 28" style={{ width: "min(6vw,36px)", imageRendering: "pixelated" }} shapeRendering="crispEdges">
            <ellipse cx={10} cy={10} rx={8} ry={10} fill={c} />
            <ellipse cx={8} cy={7} rx={2} ry={3} fill="rgba(255,255,255,0.35)" />
            <line x1={10} y1={20} x2={10} y2={28} stroke="#888" strokeWidth={1} />
          </svg>
        </div>
      ))}
      {/* birthday cake */}
      <div style={{ position: "absolute", bottom: "18%", left: "50%", transform: "translateX(-50%)" }}>
        <svg viewBox="0 0 48 36" style={{ width: "min(14vw,80px)", imageRendering: "pixelated" }} shapeRendering="crispEdges">
          {/* plate */}
          <ellipse cx={24} cy={34} rx={22} ry={3} fill="#e0d0b0" />
          {/* cake layers */}
          <rect x={4} y={20} width={40} height={14} fill="#f5c8a0" />
          <rect x={8} y={10} width={32} height={12} fill="#f0b8c8" />
          <rect x={12} y={4}  width={24} height={8}  fill="#c8a0e0" />
          {/* frosting */}
          {[4,12,20,28,36].map(x=>(
            <ellipse key={x} cx={x+4} cy={20} rx={4} ry={2} fill="#fff8f0" />
          ))}
          {/* candles */}
          {[14,22,30].map(x=>(
            <g key={x}>
              <rect x={x} y={0} width={3} height={5} fill="#ff88cc" />
              <ellipse cx={x+1.5} cy={0} rx={2} ry={2} fill="#ffe066" />
              <ellipse cx={x+1.5} cy={0} rx={1} ry={1} fill="#ff8800" />
            </g>
          ))}
          {/* decorative dots */}
          {[8,16,24,32,40].map((x,i)=>(
            <rect key={i} x={x} y={22} width={3} height={3} fill={["#ff4466","#44aaff","#ffdd00","#88ff88","#ff88cc"][i]} />
          ))}
        </svg>
      </div>
      {/* fairy lights */}
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} style={{
          position: "absolute",
          top: `${4 + Math.sin(i*0.8)*3}%`,
          left: `${5 + i * 9.5}%`,
          width: 7, height: 7,
          background: ["#ff4466","#ffdd00","#44aaff","#ff88cc","#88ffcc"][i%5],
          borderRadius: "50%",
          boxShadow: `0 0 6px 2px ${["#ff4466","#ffdd00","#44aaff","#ff88cc","#88ffcc"][i%5]}`,
          opacity: 0.9,
        }} />
      ))}
    </div>
  );
}

// ─── Fashion data for all 5 sub-levels ───────────────────────────────────────
const FASHION_LEVELS: FashionLevel[] = [
  {
    sublevel: 1,
    title: "Café Date",
    subtitle: "Pick your perfect café look ☕",
    sky: "dusk",
    bgLabel: "Cozy Café, Rainy Day",
    BgScene: CafeScene,
    categories: [
      {
        kind: "dress", label: "Dress",
        items: [
          { id:"d1", label:"Cream Floral Midi",   emoji:"👗", color:"#f5f0dc", color2:"#e8d8b0" },
          { id:"d2", label:"Soft Pink Elegant",   emoji:"👗", color:"#f5c0d0", color2:"#e8a0b8" },
          { id:"d3", label:"Beige Knit Dress",    emoji:"👗", color:"#d4b896", color2:"#b89870" },
          { id:"d4", label:"Satin Pastel",         emoji:"👗", color:"#c8d8f0", color2:"#a8b8e0" },
          { id:"d5", label:"Black Classic",        emoji:"👗", color:"#2a2a2a", color2:"#1a1a1a" },
          { id:"d6", label:"White Romantic",       emoji:"👗", color:"#f8f4ee", color2:"#e8e0d8" },
        ],
      },
      {
        kind: "outer", label: "Outerwear",
        items: [
          { id:"o1", label:"Tweed Jacket",         emoji:"🧥", color:"#8a7860", color2:"#c8b898" },
          { id:"o2", label:"Classic Cardigan",     emoji:"🧥", color:"#c0b0a0", color2:"#a09080" },
          { id:"o3", label:"Long Elegant Coat",    emoji:"🧥", color:"#4a4a5a", color2:"#3a3a4a" },
        ],
      },
      {
        kind: "shoes", label: "Shoes",
        items: [
          { id:"s1", label:"Ballet Flats",         emoji:"👟", color:"#e8c0b0", color2:"#d0a090" },
          { id:"s2", label:"Classic Leather",      emoji:"👟", color:"#3a2010", color2:"#2a1808" },
          { id:"s3", label:"Elegant Boots",        emoji:"👟", color:"#1a1a1a", color2:"#0a0a0a" },
        ],
      },
      {
        kind: "accessory", label: "Accessory",
        items: [
          { id:"a1", label:"Small Handbag",        emoji:"👜", color:"#c8a880", color2:"#a88860" },
          { id:"a2", label:"Pearl Hair Clip",      emoji:"💎", color:"#f0f0f0", color2:"#d0d0d0" },
          { id:"a3", label:"Gold Watch",           emoji:"⌚", color:"#d4a840", color2:"#c09020" },
          { id:"a4", label:"Silk Scarf",           emoji:"🧣", color:"#e04060", color2:"#c02040" },
        ],
      },
    ],
    compliment: "A beautiful choice ☕✨ Your style feels warm, elegant, and timeless. You have a natural talent for combining comfort with beauty.",
    starLine: "⭐⭐⭐⭐⭐  5/5 Perfect Style",
  },
  {
    sublevel: 2,
    title: "Kurdish Festival",
    subtitle: "Choose your traditional look 🌄",
    sky: "golden",
    bgLabel: "Kurdistan Mountains",
    BgScene: KurdistanMountainScene,
    categories: [
      {
        kind: "dress", label: "Kurdish Dress",
        items: [
          { id:"d1", label:"Red Traditional",     emoji:"👘", color:"#c02020", color2:"#901010" },
          { id:"d2", label:"Green Traditional",   emoji:"👘", color:"#206020", color2:"#104010" },
          { id:"d3", label:"Blue Traditional",    emoji:"👘", color:"#1840a0", color2:"#102870" },
          { id:"d4", label:"Gold Traditional",    emoji:"👘", color:"#c8a020", color2:"#907010" },
          { id:"d5", label:"Burgundy Traditional",emoji:"👘", color:"#701030", color2:"#500820" },
          { id:"d6", label:"White Traditional",   emoji:"👘", color:"#f0ece4", color2:"#d8d0c0" },
        ],
      },
      {
        kind: "accessory", label: "Accessories",
        items: [
          { id:"a1", label:"Kurdish Gold Belt",   emoji:"✨", color:"#d4a840", color2:"#b88820" },
          { id:"a2", label:"Traditional Jewelry", emoji:"💍", color:"#c8a030", color2:"#a88010" },
          { id:"a3", label:"Gold Necklace",       emoji:"📿", color:"#d4b040", color2:"#c09820" },
          { id:"a4", label:"Earrings & Bracelet", emoji:"💛", color:"#e0b840", color2:"#c09820" },
          { id:"a5", label:"Traditional Scarf",   emoji:"🧣", color:"#c02020", color2:"#901010" },
        ],
      },
    ],
    compliment: "Absolutely beautiful 🌄💚 Your choice celebrates Kurdish culture with elegance. You made tradition look even more special.",
    starLine: "⭐⭐⭐⭐⭐  5/5 Perfect Style",
  },
  {
    sublevel: 3,
    title: "Sunset Picnic",
    subtitle: "Your nature look 🌸",
    sky: "golden",
    bgLabel: "Kurdistan Sunset Mountains",
    BgScene: SunsetPicnicScene,
    categories: [
      {
        kind: "dress", label: "Dress",
        items: [
          { id:"d1", label:"White Linen Dress",   emoji:"👗", color:"#f4f0e8", color2:"#e0dcd0" },
          { id:"d2", label:"Floral Elegant",       emoji:"👗", color:"#e8c0d0", color2:"#d0a0b8" },
          { id:"d3", label:"Soft Pink Dress",      emoji:"👗", color:"#f0b8c8", color2:"#e098b0" },
          { id:"d4", label:"Beige Long Dress",     emoji:"👗", color:"#d4c0a0", color2:"#b8a080" },
          { id:"d5", label:"Light Blue Dress",     emoji:"👗", color:"#b8d8f0", color2:"#90b8e0" },
          { id:"d6", label:"Cream Vintage",        emoji:"👗", color:"#f0e8d0", color2:"#d8d0b0" },
        ],
      },
      {
        kind: "accessory", label: "Accessories",
        items: [
          { id:"a1", label:"Flower Basket",        emoji:"🧺", color:"#8a6030", color2:"#6a4820" },
          { id:"a2", label:"Pearl Necklace",       emoji:"📿", color:"#f0f0f0", color2:"#d8d8d8" },
          { id:"a3", label:"Silk Scarf",           emoji:"🧣", color:"#c0d8a0", color2:"#a0b880" },
          { id:"a4", label:"Elegant Sunglasses",   emoji:"🕶️", color:"#1a1a1a", color2:"#2a2a2a" },
          { id:"a5", label:"Small Handbag",        emoji:"👜", color:"#c8b090", color2:"#a89070" },
        ],
      },
    ],
    compliment: "Perfect choice 🌸 Your style matches the beauty around you. Simple, elegant, and full of personality.",
    starLine: "⭐⭐⭐⭐⭐  5/5 Perfect Style",
  },
  {
    sublevel: 4,
    title: "Luxury Night",
    subtitle: "Your evening look ✨",
    sky: "night",
    bgLabel: "Luxury Hotel, City Lights",
    BgScene: LuxuryNightScene,
    categories: [
      {
        kind: "dress", label: "Evening Gown",
        items: [
          { id:"d1", label:"Emerald Satin Gown",  emoji:"👗", color:"#106040", color2:"#084020" },
          { id:"d2", label:"Black Velvet Dress",  emoji:"👗", color:"#1a1a2a", color2:"#0a0a18" },
          { id:"d3", label:"Champagne Silk",      emoji:"👗", color:"#e8d8a8", color2:"#d0c088" },
          { id:"d4", label:"Navy Evening Dress",  emoji:"👗", color:"#101840", color2:"#080e28" },
          { id:"d5", label:"Burgundy Gown",       emoji:"👗", color:"#701030", color2:"#500820" },
          { id:"d6", label:"Gold Formal Dress",   emoji:"👗", color:"#c89820", color2:"#a07810" },
        ],
      },
      {
        kind: "accessory", label: "Accessories",
        items: [
          { id:"a1", label:"Pearl Necklace",      emoji:"📿", color:"#f0f0f0", color2:"#d8d8d8" },
          { id:"a2", label:"Elegant Earrings",    emoji:"💎", color:"#d4a840", color2:"#b88820" },
          { id:"a3", label:"Luxury Handbag",      emoji:"👜", color:"#2a1a0a", color2:"#1a1006" },
          { id:"a4", label:"Gold Bracelet",       emoji:"💛", color:"#d4a840", color2:"#b88820" },
          { id:"a5", label:"Classic Heels",       emoji:"👠", color:"#1a1a1a", color2:"#0a0a0a" },
        ],
      },
    ],
    compliment: "A stunning choice ✨ Your elegance shines naturally. This outfit shows confidence, class, and incredible taste.",
    starLine: "⭐⭐⭐⭐⭐  5/5 Perfect Style",
  },
  {
    sublevel: 5,
    title: "Birthday Party",
    subtitle: "Your special day look 🎂",
    sky: "dusk",
    bgLabel: "Birthday Celebration",
    BgScene: BirthdayScene,
    categories: [
      {
        kind: "dress", label: "Birthday Dress",
        items: [
          { id:"d1", label:"Emerald Princess",    emoji:"👗", color:"#106040", color2:"#084020" },
          { id:"d2", label:"White Pearl Dress",   emoji:"👗", color:"#f4f0e8", color2:"#e0dcd0" },
          { id:"d3", label:"Gold Elegant Dress",  emoji:"👗", color:"#c89820", color2:"#a07810" },
          { id:"d4", label:"Pink Satin Dress",    emoji:"👗", color:"#f090b8", color2:"#e070a0" },
          { id:"d5", label:"Floral Celebration",  emoji:"👗", color:"#e8a0c0", color2:"#d080a8" },
          { id:"d6", label:"Custom Birthday",     emoji:"👗", color:"#9040c0", color2:"#7020a0" },
        ],
      },
      {
        kind: "accessory", label: "Accessories",
        items: [
          { id:"a1", label:"Birthday Crown",      emoji:"👑", color:"#d4a840", color2:"#c09020" },
          { id:"a2", label:"Flower Bouquet",      emoji:"💐", color:"#e04060", color2:"#c02040" },
          { id:"a3", label:"Pearl Jewelry Set",   emoji:"💎", color:"#f0f0f0", color2:"#d8d8d8" },
          { id:"a4", label:"Gift Box",            emoji:"🎁", color:"#e04060", color2:"#c02040" },
          { id:"a5", label:"Special Handbag",     emoji:"👜", color:"#9040c0", color2:"#7020a0" },
        ],
      },
    ],
    compliment: "The perfect final look 🎂💚 Your style is unique, elegant, and unforgettable. This outfit feels made for your special moment.",
    starLine: "⭐⭐⭐⭐⭐  5/5 Perfect Style",
  },
];

// ─── Sub-level chooser screen ─────────────────────────────────────────────────
function SubLevelPicker({ fl, onDone }: { fl: FashionLevel; onDone: () => void }) {
  const { BgScene, sky, categories, compliment, starLine, subtitle } = fl;
  const [selected, setSelected] = useState<Record<ItemKind, string | null>>({ dress: null, outer: null, shoes: null, accessory: null });
  const [phase, setPhase] = useState<"pick" | "reveal">("pick");

  const chosenCount = Object.values(selected).filter(Boolean).length;
  const totalCats   = categories.length;
  const allChosen   = chosenCount >= totalCats;

  function pick(kind: ItemKind, id: string) {
    sfx.blip();
    setSelected(s => ({ ...s, [kind]: id }));
  }

  function confirm() {
    sfx.sparkle();
    setPhase("reveal");
  }

  return (
    <Screen sky={sky} className="overflow-hidden">
      <BgScene />
      <BlinkingStars count={20} />
      <FloatingHearts count={4} />

      {phase === "pick" ? (
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column", alignItems: "center",
          gap: "min(1.5vh,10px)", padding: "min(2vh,12px) min(2vw,10px)",
          overflowY: "auto",
        }}>
          <h2 style={{
            fontFamily: "'Press Start 2P', monospace",
            fontSize: "min(2vw,10px)", color: "var(--gold)",
            textShadow: "1px 1px 0 #3a2060", textAlign: "center",
          }}>{subtitle}</h2>

          {categories.map(cat => (
            <div key={cat.kind} style={{
              background: "rgba(0,0,0,0.55)", border: "2px solid var(--panel-border)",
              borderRadius: 6, padding: "min(1.2vh,8px) min(2vw,10px)",
              width: "min(98vw,600px)",
            }}>
              <div style={{
                fontFamily: "'Press Start 2P', monospace",
                fontSize: "min(1.5vw,8px)", color: "var(--gold)",
                marginBottom: "min(1vh,6px)",
              }}>
                {cat.label} {selected[cat.kind] ? "✓" : ""}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "min(1.2vw,7px)" }}>
                {cat.items.map(item => {
                  const active = selected[cat.kind] === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => pick(cat.kind, item.id)}
                      style={{
                        display: "flex", alignItems: "center", gap: 5,
                        padding: "4px 8px",
                        background: active ? "rgba(255,215,0,0.25)" : "rgba(255,255,255,0.08)",
                        border: `2px solid ${active ? "#FFD700" : "rgba(255,255,255,0.2)"}`,
                        borderRadius: 4, cursor: "pointer",
                        fontFamily: "'Press Start 2P', monospace",
                        fontSize: "min(1.3vw,7px)", color: active ? "#FFD700" : "#f0e8ff",
                        transition: "all 0.1s",
                        boxShadow: active ? "0 0 8px rgba(255,215,0,0.5)" : "none",
                      }}
                    >
                      <Swatch color={item.color} color2={item.color2} size={16} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <PixelButton
            variant={allChosen ? "gold" : "ghost"}
            onClick={allChosen ? confirm : undefined}
          >
            {allChosen ? "Confirm Look ✓" : `Choose ${totalCats - chosenCount} more…`}
          </PixelButton>
        </div>
      ) : (
        /* ── Reveal / rating screen ── */
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          gap: "min(2.5vh,16px)", padding: "0 min(4vw,20px)",
        }}>
          <FloatingHearts count={14} />

          {/* chosen swatches */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            {categories.map(cat => {
              const item = cat.items.find(i => i.id === selected[cat.kind]);
              if (!item) return null;
              return (
                <div key={cat.kind} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <Swatch color={item.color} color2={item.color2} size={32} />
                  <span style={{ fontFamily: "'Press Start 2P', monospace", fontSize: "min(1.1vw,6px)", color: "#f0e8ff" }}>
                    {item.emoji} {item.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* star rating */}
          <div style={{
            background: "rgba(0,0,0,0.6)", border: "2px solid var(--gold)",
            borderRadius: 8, padding: "min(2vh,12px) min(4vw,20px)",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
            boxShadow: "0 0 20px rgba(255,215,0,0.3)",
          }}>
            <FiveStars />
            <div style={{
              fontFamily: "'Press Start 2P', monospace",
              fontSize: "min(1.6vw,8px)", color: "#FFD700",
              textAlign: "center", lineHeight: 1.8,
            }}>
              {starLine}
            </div>
          </div>

          {/* compliment */}
          <div style={{
            background: "rgba(255,248,240,0.92)", border: "3px solid var(--bubble-ink, #e8607a)",
            borderRadius: 8, padding: "min(1.8vh,10px) min(3vw,16px)",
            maxWidth: "min(90vw,480px)",
            fontFamily: "'Press Start 2P', monospace",
            fontSize: "min(1.3vw,7px)", color: "#3a2060",
            textAlign: "center", lineHeight: 2,
          }}>
            {compliment}
          </div>

          <PixelButton variant="primary" onClick={onDone}>
            Next ▸
          </PixelButton>
        </div>
      )}
    </Screen>
  );
}

// ─── Album unlock (after all 5 sub-levels) ────────────────────────────────────
function FashionAlbum({ onComplete }: { onComplete: () => void }) {
  const entries = [
    { icon: "☕", label: "Café Style" },
    { icon: "🌄", label: "Kurdish Heritage" },
    { icon: "🌸", label: "Sunset Memory" },
    { icon: "✨", label: "Luxury Night" },
    { icon: "🎂", label: "Birthday Look" },
  ];
  return (
    <Screen sky="dusk">
      <BlinkingStars count={40} bright />
      <FloatingHearts count={12} />
      <DriftingClouds />

      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        gap: "min(2.5vh,16px)", padding: "0 min(4vw,20px)",
      }}>
        <h2 style={{
          fontFamily: "'Press Start 2P', monospace",
          fontSize: "min(2.2vw,11px)", color: "var(--gold)",
          textShadow: "2px 2px 0 #3a2060", textAlign: "center",
        }}>
          Your Style Album 👗✨
        </h2>

        <div style={{
          background: "rgba(0,0,0,0.55)", border: "2px solid var(--gold)",
          borderRadius: 8, padding: "min(2vh,12px) min(4vw,20px)",
          display: "flex", flexDirection: "column", gap: 8,
          minWidth: "min(80vw,340px)",
        }}>
          {entries.map(e => (
            <div key={e.label} style={{
              display: "flex", alignItems: "center", gap: 10,
              fontFamily: "'Press Start 2P', monospace",
              fontSize: "min(1.5vw,8px)", color: "#f0e8ff",
            }}>
              <span style={{ fontSize: "min(3vw,18px)" }}>{e.icon}</span>
              <span>{e.label}</span>
              <span style={{ marginLeft: "auto", color: "#FFD700" }}>✓</span>
            </div>
          ))}
        </div>

        <div style={{
          background: "rgba(255,248,240,0.92)", border: "3px solid #e8607a",
          borderRadius: 8, padding: "min(1.8vh,10px) min(3vw,16px)",
          maxWidth: "min(90vw,480px)",
          fontFamily: "'Press Start 2P', monospace",
          fontSize: "min(1.3vw,7px)", color: "#3a2060",
          textAlign: "center", lineHeight: 2,
        }}>
          Every choice showed your beautiful taste.{"\n"}Your style was always special. 🌹
        </div>

        <PixelButton variant="gold" onClick={onComplete}>
          Continue ▸
        </PixelButton>
      </div>
    </Screen>
  );
}

// ─── Main LevelFashion export ─────────────────────────────────────────────────
export function LevelFashion({ onComplete }: { onComplete: () => void }) {
  const [sub, setSub] = useState(0); // 0-4 = sublevel index, 5 = album

  if (sub < FASHION_LEVELS.length) {
    const fl = FASHION_LEVELS[sub]!;
    return (
      <div className="absolute inset-0">
        {/* sub-level title card */}
        <SubLevelPicker
          key={sub}
          fl={fl}
          onDone={() => { sfx.blip(); setSub(s => s + 1); }}
        />
        {/* small sub-level indicator */}
        <div style={{
          position: "absolute", top: 8, right: 10, zIndex: 50,
          fontFamily: "'Press Start 2P', monospace",
          fontSize: "min(1.3vw,7px)", color: "var(--gold)",
          textShadow: "1px 1px 0 #3a2060",
        }}>
          {fl.title} {sub + 1}/{FASHION_LEVELS.length}
        </div>
      </div>
    );
  }

  return <FashionAlbum onComplete={onComplete} />;
}
