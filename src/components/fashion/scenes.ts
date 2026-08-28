// @ts-nocheck
// Ported from the standalone fashion-game vanilla JS build (already tested via
// jsdom smoke tests). Kept close to the original to avoid behavior drift.
// ── Scene decorations: lightweight flat-shape scenery per level, layered
// behind/around the character on the stage. Pure DOM/CSS, no assets needed.

function sceneCafe() {
  return `
    <div style="position:absolute;inset:0;overflow:hidden;">
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,#6b5a78 0%,#8a7a94 55%,#b09a92 100%);"></div>
      <!-- window frame with warm interior glow -->
      <div style="position:absolute;left:12%;top:10%;width:76%;height:58%;background:radial-gradient(ellipse at 50% 40%, rgba(232,201,140,0.55), rgba(120,90,80,0.25) 70%);border:5px solid #3a2a30;border-radius:6px;box-shadow:0 4px 14px rgba(0,0,0,.35);"></div>
      <div style="position:absolute;left:50%;top:10%;width:5px;height:58%;background:#3a2a30;"></div>
      <div style="position:absolute;left:12%;top:38%;width:76%;height:5px;background:#3a2a30;"></div>
      <!-- rain streaks over the glass -->
      ${Array.from({ length: 16 }).map((_, i) => {
        const x = 14 + (i * 23) % 72;
        const delay = (i % 6) * 0.4;
        const dur = 1.1 + (i % 4) * 0.3;
        return `<div style="position:absolute;left:${x}%;top:8%;width:1.5px;height:30px;background:linear-gradient(#fff,transparent);opacity:.4;animation:rainFall ${dur}s linear ${delay}s infinite;"></div>`;
      }).join("")}
      <!-- awning -->
      <div style="position:absolute;left:8%;top:6%;width:84%;height:8%;background:repeating-linear-gradient(90deg,#8a4a4a 0 8%,#e8d9c4 8% 16%);border-radius:3px 3px 0 0;clip-path:polygon(0 0,100% 0,92% 100%,8% 100%);"></div>
      <!-- hanging pendant lights -->
      ${Array.from({ length: 3 }).map((_, i) => {
        const x = 26 + i * 24;
        return `<div style="position:absolute;left:${x}%;top:16%;width:2px;height:10%;background:rgba(60,40,30,.5);"><div style="position:absolute;bottom:-5px;left:-3px;width:8px;height:8px;border-radius:50%;background:#f9e0a0;box-shadow:0 0 8px 3px rgba(249,224,160,.7);"></div></div>`;
      }).join("")}
      <!-- potted plant -->
      <div style="position:absolute;left:4%;bottom:0;width:16%;height:30%;">
        <div style="position:absolute;bottom:0;left:25%;width:50%;height:40%;background:#6b4a3a;border-radius:2px;"></div>
        <div style="position:absolute;bottom:32%;left:10%;width:80%;height:60%;background:radial-gradient(circle,#5a8a5c,#3a6b42 70%);border-radius:50% 50% 40% 40%;"></div>
      </div>
      <!-- table + cup silhouette -->
      <div style="position:absolute;right:6%;bottom:0;width:26%;height:20%;background:#3a2a30;opacity:.55;border-radius:2px 2px 0 0;"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:16%;background:linear-gradient(180deg,transparent,rgba(40,25,25,.4));"></div>
    </div>
    <style>@keyframes rainFall{0%{transform:translateY(0)}100%{transform:translateY(220px)}}</style>
  `;
}

function sceneFestival() {
  return `
    <div style="position:absolute;inset:0;overflow:hidden;">
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,#f2a05a 0%,#e87a63 45%,#8a4a6b 100%);"></div>
      <svg viewBox="0 0 300 160" style="position:absolute;bottom:0;left:0;width:100%;height:66%;" preserveAspectRatio="none">
        <polygon points="0,160 0,80 50,30 100,85 160,20 220,95 300,50 300,160" fill="#8a5a5c" opacity="0.55"/>
        <polygon points="0,160 0,100 80,55 150,110 240,60 300,100 300,160" fill="#5a3a5c" opacity="0.75"/>
        <polygon points="0,160 0,120 70,95 140,130 230,90 300,120 300,160" fill="#3a2545" opacity="0.92"/>
      </svg>
      <!-- traditional stone houses cluster -->
      <div style="position:absolute;left:6%;bottom:14%;width:20%;height:24%;">
        <div style="position:absolute;bottom:0;left:0;width:60%;height:70%;background:#8a6b4a;border-radius:1px;"></div>
        <div style="position:absolute;bottom:0;left:55%;width:45%;height:50%;background:#7a5c40;border-radius:1px;"></div>
        <div style="position:absolute;bottom:66%;left:-3%;width:66%;height:14%;background:#5a4530;clip-path:polygon(0 100%,50% 0,100% 100%);"></div>
        <div style="position:absolute;bottom:14%;left:10%;width:12%;height:16%;background:#f2d778;opacity:.8;"></div>
      </div>
      <!-- string of festival lights across the top -->
      <svg viewBox="0 0 300 40" style="position:absolute;top:4%;left:0;width:100%;height:14%;" preserveAspectRatio="none">
        <path d="M0,6 Q75,32 150,10 Q225,32 300,6" stroke="rgba(60,30,30,.4)" stroke-width="1" fill="none"/>
        ${Array.from({ length: 9 }).map((_, i) => {
          const t = i / 8;
          const x = t * 300;
          const y = 6 + Math.sin(t * Math.PI) * 24;
          const c = ["#f2d778","#e8879a","#6bbf8a","#f2d778"][i % 4];
          return `<circle cx="${x}" cy="${y}" r="3.2" fill="${c}"/>`;
        }).join("")}
      </svg>
      ${Array.from({ length: 12 }).map((_, i) => {
        const x = 5 + (i * 41) % 92;
        const y = 58 + (i * 23) % 32;
        const c = ["#f2d778","#e8879a","#fff"][i % 3];
        return `<div style="position:absolute;left:${x}%;bottom:${y * 0.3}%;width:5px;height:5px;border-radius:50%;background:${c};opacity:.85;box-shadow:0 0 5px 1px ${c}88;"></div>`;
      }).join("")}
      <div style="position:absolute;left:0;right:0;bottom:0;height:10%;background:linear-gradient(180deg,transparent,rgba(20,10,25,.35));"></div>
    </div>
  `;
}

function scenePicnic() {
  return `
    <div style="position:absolute;inset:0;overflow:hidden;">
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,#f6c86b 0%,#f2a06a 38%,#c96b8a 68%,#6b4a8a 100%);"></div>
      <div style="position:absolute;left:50%;top:14%;transform:translateX(-50%);width:60px;height:60px;border-radius:50%;background:radial-gradient(circle,#fff3c9,#f6c86b 70%);box-shadow:0 0 40px 14px rgba(255,210,140,.55);"></div>
      <svg viewBox="0 0 300 160" style="position:absolute;bottom:14%;left:0;width:100%;height:40%;" preserveAspectRatio="none">
        <polygon points="0,160 0,90 70,40 140,100 210,30 300,80 300,160" fill="#6b3a5c" opacity="0.55"/>
        <polygon points="0,160 0,115 90,75 170,120 260,70 300,95 300,160" fill="#4a2c52" opacity="0.7"/>
      </svg>
      <div style="position:absolute;left:0;right:0;bottom:0;height:16%;background:linear-gradient(180deg,#3a6b8a,#1e3a52);"></div>
      ${Array.from({ length: 7 }).map((_, i) => {
        const x = 6 + (i * 53) % 88;
        const y = 8 + (i * 31) % 45;
        return `<div class="butterfly" style="position:absolute;left:${x}%;top:${y}%;font-size:12px;animation:flutter ${2.4 + (i % 3) * 0.5}s ease-in-out ${i * 0.3}s infinite;">🦋</div>`;
      }).join("")}
      <!-- picnic blanket + basket in the foreground -->
      <div style="position:absolute;left:10%;bottom:1%;width:34%;height:9%;background:repeating-linear-gradient(90deg,#e8879a 0 10%,#f7f2e4 10% 20%);border-radius:3px;transform:perspective(120px) rotateX(35deg);opacity:.92;"></div>
      <div style="position:absolute;left:16%;bottom:5%;width:9%;height:8%;background:#a97a48;border-radius:2px 2px 4px 4px;"></div>
      <div style="position:absolute;left:17.5%;bottom:11.5%;width:6%;height:3%;border:2px solid #8a5c30;border-top:none;border-radius:0 0 40% 40%;"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:8%;background:linear-gradient(180deg,transparent,rgba(20,15,30,.3));"></div>
    </div>
    <style>@keyframes flutter{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-10px) rotate(4deg)}}</style>
  `;
}

function sceneLuxury() {
  return `
    <div style="position:absolute;inset:0;overflow:hidden;">
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,#140f2e 0%,#241a3a 45%,#3a2450 75%,#5c1c30 100%);"></div>
      <!-- city skyline silhouette -->
      <svg viewBox="0 0 300 100" style="position:absolute;bottom:30%;left:0;width:100%;height:30%;" preserveAspectRatio="none">
        ${Array.from({ length: 11 }).map((_, i) => {
          const w = 300 / 11;
          const h = 30 + ((i * 37) % 55);
          const x = i * w;
          return `<rect x="${x}" y="${100 - h}" width="${w - 2}" height="${h}" fill="#1c1430" opacity="0.9"/>` +
            Array.from({ length: 4 }).map((_, j) => {
              if ((i + j) % 2 !== 0) return "";
              return `<rect x="${x + 3 + (j % 2) * (w / 2 - 5)}" y="${100 - h + 6 + j * (h / 4)}" width="3" height="3" fill="#ffe9a8" opacity="0.8"/>`;
            }).join("");
        }).join("")}
      </svg>
      <!-- crystal chandelier -->
      <div style="position:absolute;left:50%;top:3%;transform:translateX(-50%);width:30%;">
        <div style="width:2px;height:10px;background:rgba(255,224,150,.5);margin:0 auto;"></div>
        <svg viewBox="0 0 100 40" style="width:100%;height:auto;">
          <path d="M10,4 Q50,-4 90,4" stroke="#d4af37" stroke-width="1.5" fill="none" opacity="0.7"/>
          ${Array.from({ length: 7 }).map((_, i) => {
            const x = 10 + i * 13.3;
            const y = 4 + Math.sin((i / 6) * Math.PI) * 10;
            return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 10}" stroke="#d4af37" stroke-width="0.8" opacity="0.6"/><circle cx="${x}" cy="${y + 12}" r="2.4" fill="#fff3c9"><animate attributeName="opacity" values="0.6;1;0.6" dur="${2 + i * 0.2}s" repeatCount="indefinite"/></circle>`;
          }).join("")}
        </svg>
      </div>
      ${Array.from({ length: 18 }).map((_, i) => {
        const x = (i * 41) % 100;
        const y = 4 + (i * 17) % 26;
        const s = 2 + (i % 3);
        return `<div style="position:absolute;left:${x}%;top:${y}%;width:${s}px;height:${s}px;border-radius:50%;background:#fff8d8;opacity:${0.3 + (i % 4) * 0.15};box-shadow:0 0 6px 1px rgba(255,235,180,.5);"></div>`;
      }).join("")}
      <!-- red carpet with gold trim, in perspective -->
      <div style="position:absolute;left:32%;bottom:0;width:36%;height:22%;background:linear-gradient(180deg,#8a1c2c,#6b1420);clip-path:polygon(30% 0,70% 0,100% 100%,0 100%);box-shadow:0 0 0 1px rgba(212,175,55,.4);"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:6%;background:linear-gradient(180deg,transparent,rgba(10,5,15,.4));"></div>
    </div>
  `;
}

function sceneBirthday() {
  return `
    <div style="position:absolute;inset:0;overflow:hidden;">
      <div style="position:absolute;inset:0;background:linear-gradient(180deg,#3a2158 0%,#5c2f66 45%,#8a3f6b 80%,#c9678a 100%);"></div>
      <!-- bunting banner -->
      <svg viewBox="0 0 300 20" style="position:absolute;top:2%;left:0;width:100%;height:8%;" preserveAspectRatio="none">
        <path d="M0,2 Q150,20 300,2" stroke="rgba(255,255,255,.3)" stroke-width="1" fill="none"/>
        ${Array.from({ length: 10 }).map((_, i) => {
          const t = i / 9;
          const x = t * 300;
          const y = 2 + Math.sin(t * Math.PI) * 15;
          const c = ["#f2d778", "#e8879a", "#6bbf8a", "#8fd6c9"][i % 4];
          return `<polygon points="${x - 6},${y} ${x + 6},${y} ${x},${y + 12}" fill="${c}" opacity="0.9"/>`;
        }).join("")}
      </svg>
      ${["#e8879a", "#f2d778", "#6bbf8a", "#8fd6c9", "#c9a0e8"].map((c, i) => {
        const x = 4 + (i * 21) % 92;
        const dur = 3.4 + (i % 3) * 0.6;
        const baseY = 14 + (i % 3) * 8;
        return `<div style="position:absolute;left:${x}%;bottom:${baseY}%;animation:balloonBob ${dur}s ease-in-out ${i * 0.4}s infinite;">
          <div style="width:22px;height:28px;border-radius:50% 50% 50% 50%/58% 58% 42% 42%;background:${c};box-shadow:inset -3px -3px 0 rgba(0,0,0,.15), 0 4px 10px rgba(0,0,0,.25);"></div>
          <div style="width:1px;height:40px;background:rgba(255,255,255,.35);margin:0 auto;"></div>
        </div>`;
      }).join("")}
      ${Array.from({ length: 14 }).map((_, i) => {
        const x = (i * 31) % 100;
        const y = 4 + (i * 19) % 30;
        return `<div style="position:absolute;left:${x}%;top:${y}%;width:3px;height:3px;border-radius:50%;background:#f2d778;opacity:.8;box-shadow:0 0 5px 1px rgba(242,215,120,.6);"></div>`;
      }).join("")}
      <!-- cake silhouette in the corner -->
      <div style="position:absolute;left:6%;bottom:2%;width:15%;">
        <div style="width:30%;height:14px;background:#f2d778;margin:0 auto 2px;clip-path:polygon(50% 0,60% 40%,50% 40%,50% 0);opacity:.9;"></div>
        <div style="width:100%;height:16px;background:#f7e0e8;border-radius:2px;"></div>
        <div style="width:100%;height:16px;background:#e8a9c0;border-radius:2px;margin-top:2px;"></div>
      </div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:8%;background:linear-gradient(180deg,transparent,rgba(20,10,25,.35));"></div>
    </div>
    <style>@keyframes balloonBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}</style>
  `;
}

const SCENE_BUILDERS = {
  cafe: sceneCafe,
  festival: sceneFestival,
  picnic: scenePicnic,
  luxury: sceneLuxury,
  birthday: sceneBirthday,
};

export { SCENE_BUILDERS };
