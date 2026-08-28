// @ts-nocheck
// ── Level data: 5 distinct scenes, each with unique wardrobe items ──────────

const LEVELS = [
  // ──────────────────────────────────────────────────────────────────────────
  // LEVEL 1 — CAFÉ DATE (Zakho, rainy afternoon)
  // Silhouette: midi dress — accessories: structured bag, hair clip, watch, scarf, drop earrings
  // ──────────────────────────────────────────────────────────────────────────
  {
    key: "cafe",
    title: "Café Date",
    tag: "ZAKHO — RAINY AFTERNOON",
    gem: "#c17a54",
    sky: "linear-gradient(180deg,#8a7a94 0%,#a08fa8 55%,#c2a9a0 100%)",
    silhouette: "cafe",
    desc: "Rain taps the window of a cozy little café. Pick something warm and elegant for an afternoon date.",
    categories: ["dress", "outerwear", "shoes", "accessories"],
    dress: [
      { name: "Cream Floral", color: "#f3e6cf", pattern: "dots",   accent: "#c98a6b" },
      { name: "Soft Pink Shirtdress", color: "#eec3cf", pattern: "solid", cut: "cafeShirt" },
      { name: "Beige Knit",   color: "#cbb08a", pattern: "stripe", accent: "#93724a" },
      { name: "Satin Pastel Shirtdress", color: "#c9d6e8", pattern: "solid", cut: "cafeShirt" },
      { name: "White Romantic", color: "#faf6ee", pattern: "dots", accent: "#e3b6c4" },
      { name: "Black Classic Shirtdress", color: "#34303c", pattern: "solid", cut: "cafeShirt" },
      { name: "Dusty Blue",   color: "#aecbe0", pattern: "solid" },
    ],
    outerwear: [
      { name: "None",          kind: null },
      { name: "Tweed Jacket",  kind: "jacket",   color: "#a68a5b" },
      { name: "Soft Cardigan", kind: "cardigan",  color: "#d9c3a3" },
      { name: "Beige Coat",    kind: "coat",      color: "#c7ad86" },
    ],
    shoes: [
      { name: "Ballet Flats",    color: "#caa06a" },
      { name: "Ankle Boots",     color: "#5c4330" },
      { name: "Leather Loafers", color: "#7a4b32" },
    ],
    accessories: [
      { name: "Structured Bag",  kind: "bag",      color: "#7a4b32" },
      { name: "Pearl Hair Clip", kind: "hairclip", color: "#f7f2e8" },
      { name: "Gold Watch",      kind: "watch",    color: "#d4af37" },
      { name: "Silk Scarf",      kind: "scarf",    color: "#c96b7a" },
      { name: "Drop Earrings",   kind: "earrings", color: "#e8c766" },
    ],
    message: "A beautiful choice ☕✨ Warm, elegant, and timeless — you have a natural eye for putting looks together.",
  },

  // ──────────────────────────────────────────────────────────────────────────
  // LEVEL 2 — KURDISH FESTIVAL (Kurdistan mountains, sunset)
  // Silhouette: kurdish — accessories: ornate coin belt, layered necklace, stacked bracelets, decorative scarf, shawl
  // ──────────────────────────────────────────────────────────────────────────
  {
    key: "festival",
    title: "Kurdish Festival",
    tag: "KURDISTAN MOUNTAINS — SUNSET",
    gem: "#2e9e5b",
    sky: "linear-gradient(180deg,#f6b56a 0%,#e87a63 45%,#8a4a6b 100%)",
    silhouette: "kurdish",
    desc: "Wildflowers sway in the mountain breeze and music drifts from the festival. Celebrate in traditional Kurdish elegance.",
    categories: ["dress", "accessories"],
    dress: [
      { name: "Emerald",        color: "#1f7a4c", pattern: "gold-trim", accent: "#e8c766" },
      { name: "Burgundy",       color: "#7a2035", pattern: "gold-trim", accent: "#e8c766" },
      { name: "Royal Blue",     color: "#22448a", pattern: "gold-trim", accent: "#e8c766" },
      { name: "White Embr.",    color: "#f7f1e4", pattern: "gold-trim", accent: "#c9a13a" },
      { name: "Deep Red",       color: "#9c2b2b", pattern: "gold-trim", accent: "#e8c766" },
      { name: "Golden",         color: "#c9962f", pattern: "gold-trim", accent: "#fff3c9" },
      { name: "Purple Tradit.", color: "#5c3178", pattern: "gold-trim", accent: "#e8c766" },
    ],
    accessories: [
      { name: "Coin Belt",      kind: "kurdishbelt", color: "#d4af37" },
      { name: "Gold Necklace",  kind: "necklace",    color: "#d4af37" },
      { name: "Stacked Bangles",kind: "bracelet",    color: "#d4af37" },
      { name: "Decorat. Scarf", kind: "scarf",       color: "#e8879a" },
      { name: "Tradit. Shawl",  kind: "shawl",       color: "#c9962f" },
      { name: "Drop Earrings",  kind: "earrings",    color: "#d4af37" },
    ],
    message: "Absolutely beautiful 🌄💚 Your choice celebrates Kurdish culture with elegance. You made tradition look even more special.",
  },

  // ──────────────────────────────────────────────────────────────────────────
  // LEVEL 3 — SUNSET PICNIC (mountain lakeside, golden hour)
  // Silhouette: midi — accessories: flower crown, wicker basket, vintage camera, pearl necklace, scarf
  // ──────────────────────────────────────────────────────────────────────────
  {
    key: "picnic",
    title: "Sunset Picnic",
    tag: "MOUNTAIN LAKESIDE — GOLDEN HOUR",
    gem: "#e0a23c",
    sky: "linear-gradient(180deg,#f6c86b 0%,#f2a06a 40%,#c96b8a 75%,#6b4a8a 100%)",
    silhouette: "picnic",
    desc: "Butterflies drift over a blanket by the lake. Something soft and easy for a golden-hour picnic.",
    categories: ["dress", "outerwear", "shoes", "accessories"],
    dress: [
      { name: "White Linen",      color: "#f7f2e4", pattern: "solid" },
      { name: "Floral Wrap",      color: "#f0d9de", pattern: "dots",   accent: "#8fa876", cut: "picnicWrap" },
      { name: "Cream Vintage",    color: "#f0e2c4", pattern: "stripe", accent: "#d2b98a" },
      { name: "Soft Pink Wrap",   color: "#ecc3cf", pattern: "solid", cut: "picnicWrap" },
      { name: "Beige Maxi",       color: "#d8bd93", pattern: "solid" },
      { name: "Sage Green Wrap",  color: "#a8b98f", pattern: "solid", cut: "picnicWrap" },
      { name: "Blue Flowing",     color: "#b8d3e4", pattern: "dots",   accent: "#fff" },
    ],
    outerwear: [
      { name: "None",             kind: null },
      { name: "Linen Cardigan",   kind: "cardigan", color: "#e3cfa8" },
      { name: "Linen Jacket",     kind: "jacket",   color: "#e8e0cc" },
    ],
    shoes: [
      { name: "Ballet Flats",     color: "#caa06a" },
      { name: "White Sneakers",   color: "#f7f4ee" },
      { name: "Ankle Boots",      color: "#6b4a35" },
    ],
    accessories: [
      { name: "Flower Crown",     kind: "flowercrown", color: "#e8879a" },
      { name: "Wicker Basket",    kind: "basket",      color: "#a97a48" },
      { name: "Vintage Camera",   kind: "camera",      color: "#4a4038" },
      { name: "Pearl Necklace",   kind: "necklace",    color: "#f7f2e8" },
      { name: "Silk Scarf",       kind: "scarf",       color: "#e8a97a" },
    ],
    message: "Perfect choice 🌸 Your style matches the beauty around you — simple, elegant, and full of personality.",
  },

  // ──────────────────────────────────────────────────────────────────────────
  // LEVEL 4 — OPERA NIGHT (opera house, midnight) — fully redesigned
  // Cuts: fitted sheath w/ slit + halter gown — accessories: choker, gloves,
  // velvet clutch, chandelier earrings, diamond bracelet, silk stole
  // ──────────────────────────────────────────────────────────────────────────
  {
    key: "luxury",
    title: "Opera Night",
    tag: "THE OPERA HOUSE — MIDNIGHT",
    gem: "#8a6bd8",
    sky: "linear-gradient(180deg,#140f2e 0%,#241a3a 45%,#3a2450 75%,#5c1c30 100%)",
    silhouette: "luxurySheath",
    desc: "Chandeliers blaze above the marble staircase and the orchestra is tuning up. Choose something unforgettable.",
    categories: ["dress", "shoes", "accessories"],
    dress: [
      { name: "Midnight Sheath",    color: "#1b2a4a", pattern: "sequin", accent: "#cfe0ff" },
      { name: "Ruby Halter",        color: "#7a1030", pattern: "solid",  cut: "luxuryHalter" },
      { name: "Onyx Velvet",        color: "#1a171f", pattern: "solid" },
      { name: "Pearl Halter",       color: "#f0e8dc", pattern: "sequin", accent: "#e8d9b8", cut: "luxuryHalter" },
      { name: "Amethyst Sheath",    color: "#4a2a6b", pattern: "sequin", accent: "#e0c9ff" },
      { name: "Rose Gold Halter",   color: "#c98a76", pattern: "solid",  cut: "luxuryHalter" },
      { name: "Silver Starlight",   color: "#a8b0bd", pattern: "sequin", accent: "#ffffff" },
    ],
    shoes: [
      { name: "Onyx Stilettos",     color: "#1a171f" },
      { name: "Silver Heels",       color: "#c4ccd6" },
      { name: "Rose Gold Heels",    color: "#c98a76" },
    ],
    accessories: [
      { name: "Diamond Choker",     kind: "necklace2", color: "#dfe9f5" },
      { name: "Opera Gloves",       kind: "gloves",    color: "#f2ece0" },
      { name: "Velvet Clutch",      kind: "clutch",    color: "#4a2a6b" },
      { name: "Chandelier Earr.",   kind: "earrings",  color: "#dfe9f5" },
      { name: "Diamond Bracelet",   kind: "bracelet",  color: "#dfe9f5" },
      { name: "Silk Stole",         kind: "shawl",     color: "#7a1030" },
    ],
    message: "A breathtaking choice 🎭✨ You'd turn every head on that staircase — pure poise and elegance.",
  },

  // ──────────────────────────────────────────────────────────────────────────
  // LEVEL 5 — BIRTHDAY PARTY (the celebration)
  // Silhouette: gown — accessories: jewelled tiara, bridal bouquet, gift box, gold bangles, gold necklace
  // ──────────────────────────────────────────────────────────────────────────
  {
    key: "birthday",
    title: "Birthday Party",
    tag: "YOUR CELEBRATION 🎂",
    gem: "#d84a6b",
    sky: "linear-gradient(180deg,#3a2158 0%,#5c2f66 45%,#8a3f6b 80%,#c9678a 100%)",
    silhouette: "birthday",
    desc: "Balloons, fairy lights, and cake. The final look — for the birthday girl herself.",
    categories: ["dress", "accessories"],
    dress: [
      { name: "Emerald Ballgown",   color: "#1c7a52", pattern: "sequin",    accent: "#fff" },
      { name: "White Pearl A-Line", color: "#f7f2e8", pattern: "sequin",    accent: "#e8d9b8", cut: "birthdayAline" },
      { name: "Gold Embroidered",   color: "#c9962f", pattern: "gold-trim", accent: "#fff3c9" },
      { name: "Pink Satin A-Line",  color: "#ecb8c9", pattern: "solid", cut: "birthdayAline" },
      { name: "Floral Celebration", color: "#f0d0da", pattern: "dots",      accent: "#8fa876" },
      { name: "Ivory A-Line",       color: "#f2ece0", pattern: "solid", cut: "birthdayAline" },
      { name: "Royal Blue Ballgown",color: "#22448a", pattern: "sequin",    accent: "#fff" },
    ],
    accessories: [
      { name: "Jewelled Tiara",     kind: "tiara",    color: "#e8d9b8" },
      { name: "Rose Bouquet",       kind: "bouquet",  color: "#e8879a" },
      { name: "Birthday Gift Box",  kind: "giftbox",  color: "#c9678a" },
      { name: "Gold Bangles",       kind: "bracelet", color: "#d4af37" },
      { name: "Gold Necklace",      kind: "necklace", color: "#d4af37" },
      { name: "Drop Earrings",      kind: "earrings", color: "#d4af37" },
    ],
    message: "The perfect final look 🎂💖 Unique, elegant, and unforgettable — today is all about celebrating you!",
  },
];

const CATEGORY_LABELS = {
  dress:       "Dress",
  outerwear:   "Layer",
  shoes:       "Shoes",
  accessories: "Extras",
};

export { LEVELS, CATEGORY_LABELS };
