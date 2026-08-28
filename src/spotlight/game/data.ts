import { GEAR_ITEMS } from "./gearItems";
import { ART_ITEMS } from "./artItems";
export type CategoryId = "dresses" | "hair" | "handbags" | "accessories" | "shoes" | "special";

export type DressShape = "sheath" | "aline" | "shirt" | "tiered" | "kurdish";
export type DressPattern = "none" | "dots" | "stripes" | "floral" | "lace" | "embroidery";
export type HairShape = "long" | "wavy" | "ponytail" | "bun" | "short" | "curly" | "traditional" | "elegant";
export type PropShape =
  | "bag-tote"
  | "bag-clutch"
  | "bag-basket"
  | "necklace"
  | "earrings"
  | "bracelet"
  | "ring"
  | "heels"
  | "flats"
  | "boots"
  | "sandals"
  | "flower"
  | "coffee"
  | "gift"
  | "umbrella"
  | "lantern"
  | "fan";

export interface Item {
  /** path to real pixel art; rendered instead of a drawn sprite when set */
  art?: string;
  /** the head this dress was drawn with, so hair can be fitted to it */
  headW?: number;
  headTop?: number;
  headCx?: number;
  id: string;
  name: string;
  category: CategoryId;
  colors: [string, string];
  shape: DressShape | HairShape | PropShape;
  pattern?: DressPattern;
  levels: number[];
}

export const CATEGORIES: { id: CategoryId; label: string; icon: string; onCharacter: boolean }[] = [
  { id: "dresses", label: "Dresses", icon: "👗", onCharacter: true },
  { id: "hair", label: "Hair", icon: "💇", onCharacter: true },
  { id: "handbags", label: "Hand Bags", icon: "👜", onCharacter: false },
  { id: "accessories", label: "Accessories", icon: "💍", onCharacter: false },
  { id: "shoes", label: "Shoes", icon: "👟", onCharacter: false },
  { id: "special", label: "Special", icon: "✨", onCharacter: false },
];

export interface Level {
  id: number;
  icon: string;
  title: string;
  description: string;
  sky: [string, string, string];
  ground: string;
  accent: string;
}

export const LEVELS: Level[] = [
  {
    id: 1,
    icon: "☕",
    title: "Cafe Outfit",
    description: "Create a cute and stylish look for a cozy cafe date.",
    sky: ["#3b1f5e", "#7b3f8f", "#f2a488"],
    ground: "#5a2f52",
    accent: "#ffb0c8",
  },
  {
    id: 2,
    icon: "🌙",
    title: "Luxury Night",
    description: "Dress up for an elegant and glamorous evening.",
    sky: ["#150a29", "#3b1244", "#6b1f3f"],
    ground: "#241033",
    accent: "#f4c76b",
  },
  {
    id: 3,
    icon: "🌸",
    title: "Picnic Day",
    description: "Create a beautiful and relaxed outfit for a sunny picnic.",
    sky: ["#4aa6d8", "#8fd0ea", "#d9f2c4"],
    ground: "#3f8f45",
    accent: "#ffe98a",
  },
  {
    id: 4,
    icon: "🧿",
    title: "Kurdish Tradition",
    description: "Celebrate Kurdish culture through traditional fashion.",
    sky: ["#2a1030", "#7a2338", "#e0913f"],
    ground: "#4a2a20",
    accent: "#f2c14e",
  },
];

const ALL = [1, 2, 3, 4];

export const ITEMS: Item[] = [
  // Dresses — inspired by the reference sheet
  { id: "velvet-emerald", name: "Velvet Emerald", category: "dresses", colors: ["#0d4033", "#136b52"], shape: "sheath", pattern: "none", levels: [1, 2] },
  { id: "daisy-sun", name: "Daisy Sun", category: "dresses", colors: ["#f2c033", "#ffe07a"], shape: "aline", pattern: "floral", levels: [1, 3] },
  { id: "collared-noir", name: "Collared Noir", category: "dresses", colors: ["#181820", "#33333f"], shape: "shirt", pattern: "none", levels: [1, 2] },
  { id: "cream-knit", name: "Cream Knit", category: "dresses", colors: ["#e8ddc4", "#f6efdd"], shape: "sheath", pattern: "stripes", levels: [1, 3] },
  { id: "pleated-rose", name: "Pleated Rose", category: "dresses", colors: ["#d98aa6", "#f0b7c9"], shape: "aline", pattern: "stripes", levels: [1, 3] },
  { id: "nautical-chic", name: "Nautical Chic", category: "dresses", colors: ["#1e2f5c", "#3e5a96"], shape: "shirt", pattern: "stripes", levels: [1, 3] },
  { id: "retro-polka", name: "Retro Polka", category: "dresses", colors: ["#1a1a22", "#3a3a48"], shape: "aline", pattern: "dots", levels: [1, 2] },
  { id: "tiered-peach", name: "Tiered Peach", category: "dresses", colors: ["#f2b083", "#ffd3ad"], shape: "tiered", pattern: "floral", levels: [1, 3] },
  { id: "burgundian-lace", name: "Burgundian Lace", category: "dresses", colors: ["#5c1028", "#8c1f3f"], shape: "sheath", pattern: "lace", levels: [1, 2] },
  // Kurdish traditional dresses
  { id: "kurdi-kirasi-red", name: "Kirasî Sor (Red Kurdish Dress)", category: "dresses", colors: ["#a51228", "#e0453f"], shape: "kurdish", pattern: "embroidery", levels: [4] },
  { id: "kurdi-zagros-green", name: "Zagros Green Kurdish Dress", category: "dresses", colors: ["#14603f", "#2c9c62"], shape: "kurdish", pattern: "embroidery", levels: [4] },
  { id: "kurdi-gold-vest", name: "Golden Kurdish Vest Gown", category: "dresses", colors: ["#7d2a5c", "#e8b23c"], shape: "kurdish", pattern: "embroidery", levels: [4] },
  { id: "kurdi-blue-festival", name: "Newroz Blue Kurdish Gown", category: "dresses", colors: ["#1c3f8c", "#5b86d6"], shape: "kurdish", pattern: "embroidery", levels: [4] },

  // Hair
  { id: "hair-long-black", name: "Long Black Hair", category: "hair", colors: ["#1a1420", "#332a3d"], shape: "long", levels: ALL },
  { id: "hair-wavy-brown", name: "Long Wavy Brown", category: "hair", colors: ["#4a2a18", "#7a4a28"], shape: "wavy", levels: ALL },
  { id: "hair-ponytail", name: "Ponytail", category: "hair", colors: ["#2b1c2e", "#4d3450"], shape: "ponytail", levels: ALL },
  { id: "hair-bun", name: "Elegant Bun", category: "hair", colors: ["#1f1620", "#3d2f3f"], shape: "bun", levels: ALL },
  { id: "hair-short", name: "Short Bob", category: "hair", colors: ["#3a1f2b", "#5f3446"], shape: "short", levels: ALL },
  { id: "hair-curly", name: "Curly Auburn", category: "hair", colors: ["#5c2413", "#96421f"], shape: "curly", levels: ALL },
  { id: "hair-traditional", name: "Kurdish Braided Style", category: "hair", colors: ["#241a1f", "#4b3236"], shape: "traditional", levels: [4, 1, 2, 3] },
  { id: "hair-evening", name: "Evening Updo", category: "hair", colors: ["#20141c", "#463141"], shape: "elegant", levels: ALL },

  // Handbags
  { id: "bag-black-mini", name: "Small Black Handbag", category: "handbags", colors: ["#17171f", "#3b3b4a"], shape: "bag-clutch", levels: ALL },
  { id: "bag-gold-clutch", name: "Gold Evening Clutch", category: "handbags", colors: ["#b98a1e", "#f0cb62"], shape: "bag-clutch", levels: [2, 4] },
  { id: "bag-tote-cream", name: "Cream Day Tote", category: "handbags", colors: ["#c9b189", "#eddfc2"], shape: "bag-tote", levels: ALL },
  { id: "bag-picnic-basket", name: "Woven Picnic Basket", category: "handbags", colors: ["#9a6a2f", "#d3a05a"], shape: "bag-basket", levels: [3] },
  { id: "bag-kurdish-pouch", name: "Embroidered Kurdish Pouch", category: "handbags", colors: ["#7d1f33", "#e0b04a"], shape: "bag-tote", levels: [4] },

  // Accessories
  { id: "acc-gold-necklace", name: "Gold Necklace", category: "accessories", colors: ["#c99522", "#ffe08a"], shape: "necklace", levels: ALL },
  { id: "acc-pearl-earrings", name: "Pearl Earrings", category: "accessories", colors: ["#d8d4e0", "#ffffff"], shape: "earrings", levels: ALL },
  { id: "acc-silver-bracelet", name: "Silver Bracelet", category: "accessories", colors: ["#9aa3b5", "#e2e8f2"], shape: "bracelet", levels: ALL },
  { id: "acc-ruby-ring", name: "Ruby Ring", category: "accessories", colors: ["#8c1230", "#e04a6a"], shape: "ring", levels: [2] },
  { id: "acc-kurdish-coins", name: "Kurdish Coin Jewelry", category: "accessories", colors: ["#a8761c", "#f6cf6a"], shape: "necklace", levels: [4] },
  { id: "acc-flower-clip", name: "Flower Hair Clip", category: "accessories", colors: ["#c85f8c", "#ffb4d0"], shape: "ring", levels: [1, 3] },

  // Shoes
  { id: "shoes-black-heels", name: "Black Heels", category: "shoes", colors: ["#15151d", "#3a3a4a"], shape: "heels", levels: ALL },
  { id: "shoes-gold-heels", name: "Golden Heels", category: "shoes", colors: ["#b8891c", "#f5d067"], shape: "heels", levels: [2, 4] },
  { id: "shoes-cream-flats", name: "Cream Flats", category: "shoes", colors: ["#d8c9a8", "#f5ecd6"], shape: "flats", levels: ALL },
  { id: "shoes-summer-sandals", name: "Summer Sandals", category: "shoes", colors: ["#c98a5a", "#eeb98a"], shape: "sandals", levels: [1, 3] },
  { id: "shoes-klash", name: "Traditional Klash Shoes", category: "shoes", colors: ["#e8e2d0", "#b7302f"], shape: "flats", levels: [4] },
  { id: "shoes-boots", name: "Velvet Boots", category: "shoes", colors: ["#3a1830", "#6b3358"], shape: "boots", levels: [1, 2] },

  // Special
];

// Real art replaces the code-drawn dresses and hair; other categories keep
// their generated sprites.
// Real art now covers dresses, hair, handbags, shoes, accessories and props,
// so the code-drawn sprites are only a fallback for anything not yet supplied.
const _replaced = new Set(["dresses", "hair", "handbags", "shoes", "accessories", "special"]);
const _base = ITEMS.filter((i) => !_replaced.has(i.category));
export const ALL_ITEMS: Item[] = [..._base, ...ART_ITEMS, ...GEAR_ITEMS];

export const itemsFor = (category: CategoryId, level: number) =>
  ALL_ITEMS.filter((i) => i.category === category && i.levels.includes(level));

export const itemById = (id: string | null) => (id ? (ALL_ITEMS.find((i) => i.id === id) ?? null) : null);

const COMPLIMENTS: Record<number, string[]> = {
  1: [
    "Absolutely adorable! Your cafe-Outfit look is full of charm. ☕💖",
    "Such a lovely choice! This outfit feels perfect for a cozy cafe date. ✨",
    "You picked the sweetest combination warm, cute and totally you. 🧁💕",
  ],
  2: [
    "Stunning choice! You created such an elegant evening look. 🌙✨",
    "Absolutely gorgeous! Your luxury-night outfit looks amazing. 💖",
    "Pure glamour! This look belongs under the chandeliers. ✨🥂",
  ],
  3: [
    "So cute! Your outfit is perfect for a sunny picnic. 🌸☀️",
    "What a lovely combination! Your picnic look is cheerful and stylish. 💕",
    "Fresh, breezy and effortlessly charming perfect picnic energy. 🌼",
  ],
  4: [
    "Beautiful choice! Your Kurdish-inspired look is elegant and full of character. ❤️",
    "What a wonderful traditional look! The details make this outfit truly special. ✨",
    "Radiant! The colors and embroidery carry so much warmth and pride. 🧿💛",
  ],
  5: [
    "Absolutely stunning! You created a celebration look to remember. 🎉💖",
    "Five stars! Your final outfit looks incredible. ✨",
    "A showstopper! This is a grand-celebration look worth dancing in. 🎊💕",
  ],
};

export function complimentFor(level: number, seedItems: (string | null)[]): string {
  const pool = COMPLIMENTS[level] ?? COMPLIMENTS[1]!;
  const seed = seedItems.filter(Boolean).join("").length + Math.floor(Math.random() * 3);
  return pool[seed % pool.length]!;
}
