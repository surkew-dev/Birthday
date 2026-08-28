// @ts-nocheck
// ── Layered paper-doll character — FIXED version ───────────────────────────
// viewBox is always 0 0 200 360. Correct draw order: back-to-front.
// Hair bug fixed: back hair clipped to head region, front hair drawn last.
// Head geometry simplified for clean silhouette.

const SKIN       = "#d9a878";
const HAIR_BACK  = "#4a3526";
const HAIR_FRONT = "#3b2a1e";
const EYE        = "#6f9463";

// A softly rounded hand: palm + a thumb bump on the body-facing side + faint
// finger creases, instead of a plain circle.
function handShape(cx, cy, side) {
  const inward = side === "left" ? 1 : -1; // thumb points toward the body
  const thumbX = cx + inward * 7;
  return `
    <ellipse cx="${cx}" cy="${cy}" rx="8.5" ry="10.5" fill="${SKIN}"/>
    <ellipse cx="${thumbX}" cy="${cy - 4}" rx="3.4" ry="4.4" fill="${SKIN}"/>
    <path d="M${cx - 4},${cy - 8} L${cx - 4},${cy - 3} M${cx},${cy - 9.5} L${cx},${cy - 4}
             M${cx + 4},${cy - 8} L${cx + 4},${cy - 3}"
          stroke="rgba(0,0,0,0.08)" stroke-width="1.1" stroke-linecap="round"/>
  `;
}

// A simple flat shoe: rounded toe box + a small heel block + a thin sole line,
// instead of a flat color polygon.
function shoeShape(cx, topY, color) {
  return `
    <ellipse cx="${cx + 1}" cy="${topY + 8}" rx="10.5" ry="7.5" fill="${color}"/>
    <rect x="${cx - 9}" y="${topY - 1}" width="9" height="13" rx="3" fill="${color}"/>
    <rect x="${cx - 10}" y="${topY + 13}" width="21" height="3" rx="1.4" fill="${color}" opacity="0.75"/>
    <rect x="${cx - 8}" y="${topY - 3}" width="15" height="3" rx="1.4" fill="${color}" opacity="0.9"/>
  `;
}

// Each level gets its own silhouette: a sleeve *type* (rendered differently,
// not just recolored) and its own skirt shape, so events actually look
// different from each other rather than sharing 3 shapes across 5 levels.
const SILHOUETTES = {
  // Café Date — cozy tea-length dress, fitted 3/4 sleeves
  cafe: {
    sleeveType: "threeQuarter",
    skirt: { pts: "80,150 120,150 168,266 32,266", hem: 266 },
  },
  // Café Date, variant 2 — collared shirtdress, belted, straighter A-line
  cafeShirt: {
    sleeveType: "cap",
    skirt: { pts: "82,150 118,150 155,266 45,266", hem: 266 },
    collar: true,
    thinBelt: true,
  },
  // Sunset Picnic — flowy sundress, short puff sleeves, fuller flowing hem
  picnic: {
    sleeveType: "puff",
    skirt: { pts: "78,150 122,150 178,286 22,286", hem: 286 },
    pleats: true,
  },
  // Sunset Picnic, variant 2 — thin-strap wrap dress, softly flowing
  picnicWrap: {
    sleeveType: "strap",
    skirt: { pts: "80,150 120,150 172,288 28,288", hem: 288 },
    wrapLine: true,
  },
  // Kurdish Festival — traditional, wide dropped sleeves, long full skirt
  kurdish: {
    sleeveType: "dropped",
    skirt: { pts: "78,150 122,150 188,334 12,334", hem: 334 },
  },
  // Luxury Night — fitted column sheath gown with a thigh-high slit
  luxurySheath: {
    sleeveType: "strap",
    skirt: { pts: "80,150 120,150 126,330 74,330", hem: 330 },
    slit: true,
  },
  // Luxury Night — halter neck, softly flowing floor-length gown
  luxuryHalter: {
    sleeveType: "halter",
    skirt: { pts: "80,150 120,150 166,330 34,330", hem: 330 },
  },
  // Birthday Party — princess ballgown, cap sleeves, dramatically full skirt
  birthday: {
    sleeveType: "cap",
    skirt: { pts: "76,150 124,150 192,332 8,332", hem: 332 },
    sash: true,
  },
  // Birthday Party, variant 2 — simpler knee-length A-line party dress
  birthdayAline: {
    sleeveType: "strap",
    skirt: { pts: "80,150 120,150 158,270 42,270", hem: 270 },
  },
};

const BODICE = "74,96 126,96 120,150 80,150";

// Renders one of 5 distinct sleeve silhouettes (not just recolors) so each
// event reads as visually different at a glance.
function sleeveShape(type, color) {
  switch (type) {
    case "threeQuarter":
      return `
        <polygon points="74,98 54,104 58,148 78,146" fill="${color}"/>
        <polygon points="126,98 146,104 142,148 122,146" fill="${color}"/>
      `;
    case "puff":
      return `
        <ellipse cx="62" cy="109" rx="13" ry="14" fill="${color}"/>
        <ellipse cx="138" cy="109" rx="13" ry="14" fill="${color}"/>
      `;
    case "dropped":
      return `
        <polygon points="74,98 38,112 44,158 78,150" fill="${color}"/>
        <polygon points="126,98 162,112 156,158 122,150" fill="${color}"/>
      `;
    case "strap":
      return `
        <polygon points="80,96 76,80 82,80 85,96" fill="${color}"/>
        <polygon points="120,96 124,80 118,80 115,96" fill="${color}"/>
      `;
    case "halter":
      return `
        <polygon points="82,96 97,72 101,72 86,96" fill="${color}"/>
        <polygon points="118,96 103,72 99,72 114,96" fill="${color}"/>
      `;
    case "cap":
      return `
        <ellipse cx="77" cy="100" rx="10" ry="8" fill="${color}"/>
        <ellipse cx="123" cy="100" rx="10" ry="8" fill="${color}"/>
      `;
    default:
      return "";
  }
}

let clipCounter = 0;

function scatterPts(box, n, seed) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const fx = ((i * 53 + seed * 17) % 97) / 97;
    const fy = ((i * 61 + seed * 41) % 89) / 89;
    out.push([box[0] + fx * (box[2] - box[0]), box[1] + fy * (box[3] - box[1])]);
  }
  return out;
}

function patternOverlay(pattern, accent, sil) {
  if (!pattern || pattern === "solid" || !accent) return "";
  const box = sil.skirt.hem <= 270 ? [58,165,142,252] : [55,165,145,315];
  if (pattern === "dots") {
    return scatterPts(box, 18, 2)
      .map(([x,y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="${accent}" opacity="0.7"/>`)
      .join("");
  }
  if (pattern === "sequin") {
    return scatterPts(box, 30, 7)
      .map(([x,y],i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i%3===0?1.8:1.2}" fill="${accent}" opacity="${i%2?0.9:0.6}"/>`)
      .join("");
  }
  if (pattern === "stripe") {
    let out = "";
    for (let i=0;i<8;i++){
      const x1 = box[0]-10+i*14;
      out += `<line x1="${x1}" y1="${box[1]}" x2="${x1+26}" y2="${box[3]}" stroke="${accent}" stroke-width="2.4" opacity="0.45"/>`;
    }
    return out;
  }
  if (pattern === "gold-trim") {
    // Decorative border + hem dots + bodice embroidery
    const hemY = box[3];
    return `
      <polygon points="${BODICE}" fill="none" stroke="${accent}" stroke-width="2"/>
      <line x1="${box[0]}" y1="${hemY-10}" x2="${box[2]}" y2="${hemY-10}" stroke="${accent}" stroke-width="1.4" opacity="0.7"/>
      ${scatterPts([box[0],hemY-8,box[2],hemY-2],10,4)
        .map(([x,y])=>`<circle cx="${x.toFixed(1)}" cy="${(hemY-6).toFixed(1)}" r="2.2" fill="${accent}"/>`)
        .join("")}
      <path d="M88,100 Q100,107 112,100" stroke="${accent}" stroke-width="1.4" fill="none" opacity="0.8"/>
    `;
  }
  return "";
}

function outerwearShape(kind, color) {
  if (!kind) return "";
  const len = kind === "coat" ? 235 : kind === "cardigan" ? 172 : 150;
  const lapel = kind === "jacket" ? `<path d="M92,98 L84,118 L100,112 L116,118 L108,98 Z" fill="${color}" opacity="0.7"/>` : "";
  return `
    <path d="M62,98 Q100,89 138,98 L138,108 Q100,100 62,108 Z" fill="${color}"/>
    <path d="M60,98 C48,100 42,104 44,109 C40,${len - 40} 42,${len - 10} 48,${len}
             C58,${len - 6} 68,${len - 10} 76,${len - 12} L76,98 Z" fill="${color}"/>
    <path d="M140,98 C152,100 158,104 156,109 C160,${len - 40} 158,${len - 10} 152,${len}
             C142,${len - 6} 132,${len - 10} 124,${len - 12} L124,98 Z" fill="${color}"/>
    <path d="M60,100 C50,103 46,106 47,110" stroke="rgba(255,255,255,0.18)" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M140,100 C150,103 154,106 153,110" stroke="rgba(0,0,0,0.12)" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${lapel}
  `;
}

// ── Per-level-specific accessory shapes ──────────────────────────────────────
function accessoryShape(kind, color) {
  switch (kind) {
    // ── CAFÉ DATE accessories ──────────────────────────────────────────────
    case "bag":
      // Structured handbag with handle and clasp
      return `
        <path d="M136,188 Q144,181 152,188" stroke="${color}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <rect x="134" y="188" width="20" height="17" rx="3" fill="${color}"/>
        <rect x="134" y="191" width="20" height="2" fill="rgba(255,255,255,0.2)"/>
        <ellipse cx="144" cy="188" rx="3" ry="2" fill="#c8a060" opacity="0.8"/>
      `;
    case "hairclip":
      // Jewelled hair clip, pinned into the hair near the part
      return `
        <ellipse cx="112" cy="26" rx="7.5" ry="4.5" fill="${color}" transform="rotate(-16 112 26)"/>
        <circle cx="112" cy="26" r="2" fill="#c9678a"/>
        <circle cx="108" cy="24.5" r="1" fill="#fff" opacity="0.75"/>
      `;
    case "watch":
      // Elegant wristwatch — right wrist
      return `
        <rect x="134" y="183" width="13" height="9" rx="2.5" fill="${color}"/>
        <rect x="135" y="185" width="11" height="5" rx="1.5" fill="rgba(255,255,255,0.25)"/>
        <line x1="133" y1="186" x2="148" y2="186" stroke="${color}" stroke-width="2"/>
        <line x1="133" y1="190" x2="148" y2="190" stroke="${color}" stroke-width="2"/>
      `;
    case "scarf":
      // Silk neck scarf with flowing tail
      return `
        <path d="M78,96 Q100,113 122,96 L122,104 Q100,121 78,104 Z" fill="${color}" opacity="0.9"/>
        <path d="M100,113 Q106,128 103,140" stroke="${color}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>
      `;
    case "earrings":
      // Drop earrings
      return `
        <circle cx="73" cy="57" r="2.8" fill="${color}"/>
        <line x1="73" y1="60" x2="73" y2="66" stroke="${color}" stroke-width="1.8"/>
        <ellipse cx="73" cy="68" rx="2.4" ry="3" fill="${color}"/>
        <circle cx="127" cy="57" r="2.8" fill="${color}"/>
        <line x1="127" y1="60" x2="127" y2="66" stroke="${color}" stroke-width="1.8"/>
        <ellipse cx="127" cy="68" rx="2.4" ry="3" fill="${color}"/>
      `;

    // ── KURDISH FESTIVAL accessories ───────────────────────────────────────
    case "kurdishbelt":
      // Ornate traditional Kurdish coin belt
      return `
        <rect x="74" y="143" width="52" height="13" rx="3" fill="${color}"/>
        <rect x="74" y="143" width="52" height="4" rx="2" fill="rgba(255,255,255,0.15)"/>
        ${scatterPts([78,147,122,153],7,1).map(([x,y])=>`
          <circle cx="${x.toFixed(1)}" cy="150" r="3" fill="#fff3c9"/>
          <circle cx="${x.toFixed(1)}" cy="150" r="1.4" fill="${color}"/>
        `).join("")}
        <rect x="97" y="156" width="6" height="9" rx="2" fill="${color}"/>
        <circle cx="100" cy="167" r="4" fill="${color}"/><circle cx="100" cy="167" r="2" fill="#fff3c9"/>
      `;
    case "necklace":
      // Traditional gold necklace with pendant
      return `
        <path d="M82,94 Q100,114 118,94" stroke="${color}" stroke-width="2.4" fill="none"/>
        <circle cx="100" cy="111" r="4" fill="${color}"/>
        <circle cx="100" cy="111" r="1.8" fill="#fff3c9"/>
        <circle cx="88" cy="103" r="2" fill="${color}"/>
        <circle cx="112" cy="103" r="2" fill="${color}"/>
      `;
    case "bracelet":
      // Stacked gold bracelets left wrist
      return `
        <rect x="47" y="183" width="12" height="5" rx="2.5" fill="${color}"/>
        <rect x="47" y="190" width="12" height="5" rx="2.5" fill="${color}" opacity="0.7"/>
        <rect x="47" y="197" width="12" height="4" rx="2" fill="${color}" opacity="0.5"/>
      `;
    case "shawl":
      // Decorative traditional shawl draped over shoulders
      return `
        <path d="M56,97 Q100,84 144,97 L156,148 Q100,128 44,148 Z" fill="${color}" opacity="0.88"/>
        <path d="M56,97 Q100,84 144,97" stroke="${color}" stroke-width="3" fill="none" opacity="0.6"/>
        ${scatterPts([55,140,145,148],8,9).map(([x,y])=>`<line x1="${x.toFixed(1)}" y1="142" x2="${(parseFloat(x)-2).toFixed(1)}" y2="152" stroke="${color}" stroke-width="1.5" opacity="0.7"/>`).join("")}
      `;

    // ── PICNIC accessories ─────────────────────────────────────────────────
    case "flowercrown":
      // Full flower crown with stems visible
      return `
        <path d="M74,38 Q100,27 126,38" stroke="#4a7a4a" stroke-width="2" fill="none"/>
        ${scatterPts([74,26,126,36],8,3).map(([x,y],i)=>`
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${["#e8879a","#f2d778","#fff","#c98adf","#f0a060"][i%5]}"/>
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="#f9e860"/>
        `).join("")}
      `;
    case "basket":
      // Wicker picnic basket with lid and handle
      return `
        <path d="M136,190 Q144,183 152,190" stroke="#7a5a35" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <rect x="134" y="190" width="20" height="15" rx="2" fill="${color}"/>
        <line x1="135" y1="195" x2="153" y2="195" stroke="#7a5a35" stroke-width="1.2"/>
        <line x1="135" y1="199" x2="153" y2="199" stroke="#7a5a35" stroke-width="1.2"/>
        <rect x="134" y="188" width="20" height="5" rx="2" fill="#8a6a40"/>
      `;
    case "camera":
      // Vintage camera on strap across body
      return `
        <path d="M88,100 Q80,130 78,148" stroke="#5a4a38" stroke-width="2.2" fill="none"/>
        <path d="M112,100 Q120,130 122,148" stroke="#5a4a38" stroke-width="2.2" fill="none"/>
        <rect x="78" y="146" width="44" height="28" rx="3" fill="${color}"/>
        <rect x="78" y="146" width="44" height="6" rx="3" fill="rgba(0,0,0,0.2)"/>
        <circle cx="100" cy="162" r="9" fill="#2a2a2a"/>
        <circle cx="100" cy="162" r="6" fill="#3a5a7a"/>
        <circle cx="100" cy="162" r="2.4" fill="#1a2a3a"/>
        <circle cx="96" cy="158" r="1.2" fill="rgba(255,255,255,0.5)"/>
        <rect x="88" y="148" width="8" height="4" rx="1.5" fill="#c0a040"/>
      `;

    // ── LUXURY NIGHT accessories ───────────────────────────────────────────
    case "necklace2":
      // Diamond statement necklace
      return `
        <path d="M82,94 Q100,118 118,94" stroke="${color}" stroke-width="2.2" fill="none"/>
        <polygon points="100,112 104,118 100,124 96,118" fill="${color}"/>
        <circle cx="100" cy="118" r="1.8" fill="#fff" opacity="0.8"/>
        ${[88,94,106,112].map(x=>`<circle cx="${x}" cy="${(94+(x-88)*1.2).toFixed(1)}" r="1.6" fill="${color}"/>`).join("")}
      `;
    case "clutch":
      // Elegant evening clutch
      return `
        <rect x="136" y="190" width="18" height="13" rx="3" fill="${color}"/>
        <rect x="136" y="190" width="18" height="4" rx="2" fill="rgba(255,255,255,0.12)"/>
        <ellipse cx="145" cy="197" rx="3" ry="2" fill="${color==='#221e28'?'#888':'rgba(255,255,255,0.2)'}"/>
        <line x1="145" y1="190" x2="145" y2="186" stroke="${color}" stroke-width="1.5"/>
      `;
    case "gloves":
      // Long opera gloves
      return `
        <rect x="46" y="148" width="16" height="52" rx="8" fill="${color}" opacity="0.92"/>
        <rect x="134" y="148" width="16" height="52" rx="8" fill="${color}" opacity="0.92"/>
        <rect x="46" y="148" width="16" height="4" fill="rgba(0,0,0,0.1)"/>
        <rect x="134" y="148" width="16" height="4" fill="rgba(0,0,0,0.1)"/>
      `;

    // ── BIRTHDAY PARTY accessories ─────────────────────────────────────────
    case "tiara":
      // Elegant jewelled tiara with gems
      return `
        <path d="M80,27 L88,13 L100,20 L112,13 L120,27 Z" fill="${color}" stroke="#c9a030" stroke-width="1"/>
        <circle cx="100" cy="17" r="3.5" fill="#e8879a"/>
        <circle cx="88" cy="20" r="2.4" fill="#6bcfdf"/>
        <circle cx="112" cy="20" r="2.4" fill="#6bcfdf"/>
        <circle cx="81" cy="26" r="1.8" fill="${color}" stroke="#c9a030" stroke-width="0.8"/>
        <circle cx="119" cy="26" r="1.8" fill="${color}" stroke="#c9a030" stroke-width="0.8"/>
      `;
    case "bouquet":
      // Bridal bouquet held at hip
      return `
        <line x1="148" y1="220" x2="150" y2="200" stroke="#3a6a3a" stroke-width="2.4"/>
        <line x1="144" y1="222" x2="146" y2="204" stroke="#3a6a3a" stroke-width="2"/>
        ${scatterPts([139,190,161,208],9,5).map(([x,y],i)=>`
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${["#e8879a","#f2d778","#fff","#dfa8d8","#f9c0d0"][i%5]}"/>
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="rgba(255,255,255,0.5)"/>
        `).join("")}
        <path d="M140,210 Q150,218 160,212" stroke="#3a6a3a" stroke-width="1.5" fill="none" opacity="0.6"/>
      `;
    case "giftbox":
      // Birthday gift box with bow
      return `
        <rect x="134" y="192" width="18" height="16" fill="${color}" rx="1"/>
        <rect x="134" y="196" width="18" height="3.5" fill="rgba(255,255,255,0.3)"/>
        <rect x="142" y="192" width="2.5" height="16" fill="rgba(255,255,255,0.3)"/>
        <path d="M140,192 Q143,187 146,192" fill="rgba(255,255,255,0.5)" stroke="rgba(255,255,255,0.6)" stroke-width="1"/>
        <path d="M143,192 Q140,188 138,192" fill="rgba(255,255,255,0.4)"/>
        <circle cx="143" cy="192" r="2" fill="#fff"/>
      `;

    default:
      return "";
  }
}

function buildDoll(outfit) {
  const sil = SILHOUETTES[outfit.dress.cut || outfit.silhouette];
  const d   = outfit.dress;
  const clipId = `gc-${++clipCounter}`;
  const skinGradId = `sg-${clipCounter}`;
  const skinDefs = `
    <defs>
      <linearGradient id="${skinGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e8bc90"/>
        <stop offset="55%" stop-color="${SKIN}"/>
        <stop offset="100%" stop-color="#c99566"/>
      </linearGradient>
    </defs>
  `;
  const SKIN_FILL = `url(#${skinGradId})`;

  // ── 1. HAIR BACK — clipped to stay behind/around head ─────────────────────
  const hairBackId = `hb-${clipCounter}`;
  const hairBack = `
    <defs>
      <clipPath id="${hairBackId}">
        <rect x="52" y="16" width="96" height="130"/>
      </clipPath>
    </defs>
    <g clip-path="url(#${hairBackId})">
      <path d="
        M100,20
        C64,20 56,62 62,104
        C50,130 48,178 60,204
        C64,190 66,148 72,116
        C76,92 82,62 100,56
        C118,62 124,92 128,116
        C134,148 136,190 140,204
        C152,178 150,130 138,104
        C144,62 136,20 100,20 Z
      " fill="${HAIR_BACK}"/>
      <path d="M84,26 C72,44 66,74 68,104 C70,90 76,58 88,34 Z" fill="#5f4632" opacity="0.55"/>
      <path d="M118,30 C128,50 132,80 130,110 C127,92 122,60 112,36 Z" fill="#3a2a1c" opacity="0.4"/>
    </g>
  `;

  // ── 2. LEGS ────────────────────────────────────────────────────────────────
  const legs = `
    <rect x="80" y="172" width="18" height="155" rx="7" fill="${SKIN_FILL}"/>
    <rect x="102" y="172" width="18" height="155" rx="7" fill="${SKIN_FILL}"/>
    <rect x="80" y="172" width="6" height="155" rx="3" fill="rgba(255,255,255,0.14)"/>
    <rect x="112" y="172" width="8" height="155" rx="3" fill="rgba(0,0,0,0.08)"/>
  `;

  // ── 3. ARMS ────────────────────────────────────────────────────────────────
  const arms = `
    <polygon points="72,98 82,98 58,194 46,194" fill="${SKIN_FILL}"/>
    <polygon points="128,98 118,98 142,194 154,194" fill="${SKIN_FILL}"/>
    ${handShape(50, 197, "left")}
    ${handShape(150, 197, "right")}
  `;

  // ── 4. GARMENT (dress) ─────────────────────────────────────────────────────
  const skirtPolys = `<polygon points="${sil.skirt.pts}" fill="${d.color}"/>` +
    (sil.skirt.pts2 ? `<polygon points="${sil.skirt.pts2}" fill="${d.color}"/>` : "");
  const skirtClip = `<polygon points="${sil.skirt.pts}"/>` +
    (sil.skirt.pts2 ? `<polygon points="${sil.skirt.pts2}"/>` : "");
  // subtle fabric folds — soft translucent light/shadow streaks so the skirt
  // reads as cloth rather than a single flat color triangle. Lines run from
  // the waist down to the hem, following the skirt's actual flare.
  const hemSource = sil.skirt.pts2 || sil.skirt.pts;
  const hemPts = hemSource.split(" ").slice(-2).map(p => p.split(",").map(Number));
  const [hemRight, hemLeft] = [hemPts[0], hemPts[1]]; // polygon order: ...waistR waistL hemR hemL
  const folds = [0.15, 0.38, 0.62, 0.85].map((f, i) => {
    const waistX = 80 + f * 40;
    const hemX = hemLeft[0] + f * (hemRight[0] - hemLeft[0]);
    const shade = i % 2 === 0 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.09)";
    return `<line x1="${waistX.toFixed(1)}" y1="151" x2="${hemX.toFixed(1)}" y2="${sil.skirt.hem - 6}"
                  stroke="${shade}" stroke-width="6" stroke-linecap="round"/>`;
  }).join("");
  const bodiceSheen = `<polygon points="82,98 96,98 90,148 80,148" fill="rgba(255,255,255,0.12)"/>`;
  const pleats = sil.pleats
    ? [0, 1, 2, 3].map(i => {
        const x = 84 + i * 11;
        return `<line x1="${x}" y1="152" x2="${x - 4 + i * 2}" y2="182" stroke="rgba(0,0,0,0.08)" stroke-width="1.4"/>`;
      }).join("")
    : "";
  const sash = sil.sash
    ? `<rect x="74" y="147" width="52" height="7" fill="rgba(255,255,255,0.22)"/>
       <rect x="74" y="147" width="52" height="7" fill="none" stroke="rgba(0,0,0,0.08)" stroke-width="1"/>`
    : "";
  const collar = sil.collar
    ? `<polygon points="87,96 100,94 100,111 90,103" fill="rgba(255,255,255,0.2)" stroke="rgba(0,0,0,0.12)" stroke-width="0.6"/>
       <polygon points="113,96 100,94 100,111 110,103" fill="rgba(0,0,0,0.06)" stroke="rgba(0,0,0,0.12)" stroke-width="0.6"/>`
    : "";
  const thinBelt = sil.thinBelt
    ? `<rect x="78" y="147.5" width="44" height="3.5" fill="rgba(0,0,0,0.22)"/>
       <rect x="97" y="146" width="6" height="6.5" rx="1" fill="rgba(0,0,0,0.3)"/>`
    : "";
  const wrapLine = sil.wrapLine
    ? `<line x1="79" y1="98" x2="111" y2="149" stroke="rgba(0,0,0,0.14)" stroke-width="1.4"/>
       <line x1="121" y1="98" x2="111" y2="149" stroke="rgba(0,0,0,0.09)" stroke-width="1"/>`
    : "";
  const slit = sil.slit
    ? `<polygon points="103,232 108,232 107,${sil.skirt.hem - 2} 101,${sil.skirt.hem - 2}" fill="${SKIN}" opacity="0.9"/>
       <line x1="103" y1="232" x2="101" y2="${sil.skirt.hem - 2}" stroke="rgba(0,0,0,0.16)" stroke-width="0.8"/>`
    : "";
  const garment = `
    <defs>
      <clipPath id="${clipId}">
        <polygon points="${BODICE}"/>
        ${skirtClip}
      </clipPath>
    </defs>
    <polygon points="${BODICE}" fill="${d.color}"/>
    ${sleeveShape(sil.sleeveType, d.color)}
    ${skirtPolys}
    <g clip-path="url(#${clipId})">${folds}${patternOverlay(d.pattern, d.accent, sil)}${pleats}${bodiceSheen}${slit}</g>
    ${sash}${collar}${thinBelt}${wrapLine}
    <polygon points="${BODICE}" fill="none" stroke="rgba(0,0,0,0.06)" stroke-width="1"/>
  `;

  // ── 5. OUTERWEAR ───────────────────────────────────────────────────────────
  const outerwear = outfit.outerwear ? outerwearShape(outfit.outerwear.kind, outfit.outerwear.color) : "";

  // ── 6. SHOES ───────────────────────────────────────────────────────────────
  const shoeY = 310;
  const shoes = shoeY + 16 > sil.skirt.hem
    ? shoeShape(89, shoeY, outfit.shoes.color) + shoeShape(111, shoeY, outfit.shoes.color)
    : "";

  // ── 7. HEAD + NECK ─────────────────────────────────────────────────────────
  const headNeck = `
    <polygon points="93,76 107,76 111,100 89,100" fill="${SKIN_FILL}"/>
    <ellipse cx="72" cy="57" rx="4.2" ry="6" fill="${SKIN_FILL}"/>
    <ellipse cx="128" cy="57" rx="4.2" ry="6" fill="${SKIN_FILL}"/>
    <path d="M74,49 C74,30 85,19 100,19 C115,19 126,30 126,49
             C126,65 122,78 111,86 C106,90 94,90 89,86 C78,78 74,65 74,49 Z" fill="${SKIN_FILL}"/>
    <path d="M100,19 C115,19 126,30 126,49 C126,65 122,78 111,86 C108,88 104,89 100,89.5 Z"
          fill="rgba(0,0,0,0.06)"/>
  `;

  // ── 8. FACE ────────────────────────────────────────────────────────────────
  const face = `
    <path d="M80,45 Q87,41 94,44" stroke="${HAIR_FRONT}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M106,44 Q113,41 120,45" stroke="${HAIR_FRONT}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M82,50 Q88,47 93,50" stroke="rgba(59,42,30,0.4)" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M107,50 Q112,47 118,50" stroke="rgba(59,42,30,0.4)" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <ellipse cx="88"  cy="53" rx="5.5" ry="7"   fill="${EYE}"/>
    <ellipse cx="112" cy="53" rx="5.5" ry="7"   fill="${EYE}"/>
    <circle  cx="88"  cy="55" r="2.2"            fill="#2b2b2b"/>
    <circle  cx="112" cy="55" r="2.2"            fill="#2b2b2b"/>
    <circle  cx="90"  cy="51" r="1.1"            fill="#fff"/>
    <circle  cx="114" cy="51" r="1.1"            fill="#fff"/>
    <path d="M99,58 Q97,63 99,65 Q100,66 102,65" stroke="rgba(0,0,0,0.14)" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="78"  cy="62" rx="6"  ry="3.2"   fill="#e8879a" opacity="0.32"/>
    <ellipse cx="122" cy="62" rx="6"  ry="3.2"   fill="#e8879a" opacity="0.32"/>
    <path d="M91,69 Q100,75 109,69" stroke="#b5646a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M93,68 Q100,73 107,68" fill="#e8879a" opacity="0.22"/>
    <ellipse cx="100" cy="64" rx="3" ry="1.5" fill="${SKIN}" opacity="0.6"/>
  `;

  // ── 9. ACCESSORIES — split by whether they sit ON the hair (must render
  //      above hairFront) or on the body (render below, as before) ───────────
  const HEAD_ACCESSORY_KINDS = new Set(["hairclip", "tiara", "flowercrown"]);
  const bodyAccessories = (outfit.accessories || [])
    .filter(a => !HEAD_ACCESSORY_KINDS.has(a.kind))
    .map(a => accessoryShape(a.kind, a.color)).join("");
  const headAccessories = (outfit.accessories || [])
    .filter(a => HEAD_ACCESSORY_KINDS.has(a.kind))
    .map(a => accessoryShape(a.kind, a.color)).join("");

  // ── 10. HAIR FRONT ───────────────────────────────────────────────────────
  const hairFront = `
    <path d="M75,32 C78,19 122,19 125,32
             C126,42 120,47 100,43
             C80,47 74,42 75,32 Z" fill="${HAIR_FRONT}"/>
    <path d="M85,23 Q88,34 85,43 M100,20 Q101,32 99,42 M115,23 Q112,34 115,43"
          stroke="${HAIR_BACK}" stroke-width="1" opacity="0.4" fill="none" stroke-linecap="round"/>
    <path d="M70,36 C57,62 55,102 63,144 C67,120 69,80 76,46 Z" fill="${HAIR_FRONT}"/>
    <path d="M130,36 C143,62 145,102 137,144 C133,120 131,80 124,46 Z" fill="${HAIR_FRONT}"/>
    <path d="M68,42 C60,64 58,96 62,128" stroke="#5f4632" stroke-width="1.1" opacity="0.4" fill="none" stroke-linecap="round"/>
    <path d="M132,42 C140,64 142,96 138,128" stroke="#2e2115" stroke-width="1.1" opacity="0.35" fill="none" stroke-linecap="round"/>
  `;

  // Draw order: hairBack → legs → arms → garment → outerwear → shoes → headNeck
  //   → face → bodyAccessories → hairFront → headAccessories (on top of hair)
  return skinDefs + hairBack + legs + arms + garment + outerwear + shoes + headNeck + face + bodyAccessories + hairFront + headAccessories;
}

export { buildDoll };
