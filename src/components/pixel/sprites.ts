/** Character-grid pixel sprites. "." = transparent. */

export const boyPalette: Record<string, string> = {
  K: "#7b4a24", // Şapik hat brown
  G: "#e8b64c", // gold band / embroidery
  H: "#3a2418", // hair
  S: "#c98f5f", // olive-warm skin
  W: "#ffffff",
  E: "#241a14",
  B: "#e08a86", // blush
  N: "#1f2f52", // navy jacket
  D: "#e8b64c",
  R: "#8e2230", // dark red belt
  T: "#1c5f63", // teal trousers
  t: "#134347",
  X: "#191622",
};

export const boySprite = [
  "......KKKK......",
  ".....KKKKKK.....",
  "....KKKKKKKK....",
  "....GGGGGGGG....",
  ".....HHHHHH.....",
  "....HSSSSSSH....",
  "....SSSSSSSS....",
  "....SWESSEWS....",
  "....SBSSSSBS....",
  ".....SSSSSS.....",
  "......SSSS......",
  "...NNDNNNNDNN...",
  "..NNNDNNNNDNNN..",
  "..NNNDNNNNDNNN..",
  "..SNNDNNNNDNNS..",
  "..SNNDNNNNDNNS..",
  "..DNNDNNNNDNND..",
  "...RRRRRRRRRR...",
  "...RRRRRRRRRR...",
  "...TTTTTTTTTT...",
  "...TTtTTTTtTT...",
  "...TTtTTTTtTT...",
  "..TTTtTTTTtTTT..",
  "..TTTTT..TTTTT..",
  "..TTtTT..TTtTT..",
  "..TTTTT..TTTTT..",
  "..XXXXX..XXXXX..",
  ".XXXXXX..XXXXXX.",
];

export const girlPalette: Record<string, string> = {
  c: "#c2263a", // red headscarf
  o: "#f0c25a", // gold trim / coins
  h: "#3b2317", // long dark brown hair
  s: "#f0c39c", // warm light skin
  w: "#ffffff",
  g: "#3fd07a", // bright green iris
  p: "#17241c", // pupil
  b: "#ef9a9e", // blush
  m: "#b02a68", // magenta kiras
  d: "#8d1f52",
  f: "#f5d76e", // floral embroidery
  r: "#c2263a", // red heels
};

export const girlSprite = [
  ".......cccc.......",
  "......cccccc......",
  ".....cccccccc.....",
  "....oocccccccoo...",
  "....hhssssssshh...",
  "....hsssssssssh...",
  "....hswgsssgwsh...",
  "....hsgpsssgpsh...",
  "....hsbsssssbsh...",
  "....hsssssssssh...",
  "....hhssssssshh...",
  "....hhhhhhhhhhh...",
  "....hhoommmoohh...",
  "....hhmmfmfmmhh...",
  "....shmmffmmmhs...",
  "....shmmfffmmhs...",
  "....shmmmfmmmhs...",
  "....ommmmmmmmmo...",
  "....mmmmmmmmmmm...",
  "....mmmdmmmdmmm...",
  "...mmmmmmmmmmmmm..",
  "...mmmdmmmmmdmmm..",
  "...mmmmmmmmmmmmm..",
  "..mmmmmmmmmmmmmmm.",
  "..mmmdmmmmmmmdmmm.",
  "..mmmmmmmmmmmmmmm.",
  "..oommmmmmmmmmmoo.",
  "..ooooooooooooooo.",
  ".....rrr..rrr.....",
  "..................",
];

export const lampPalette: Record<string, string> = {
  b: "#8a5a20", // dark brass line
  B: "#d59a34", // brass
  L: "#f3cd7a", // brass highlight (hammered dimple)
  g: "#2a2030", // unlit glass
  f: "#ff9a2e",
  F: "#ffe08a",
};

/** Kurdish brass oil lamp: bulbous base, thin waist, wide funnel top, side handle. */
export const lampSprite = [
  "....FFFF....",
  "...bBLLBb...",
  "..bBLBBLBb..",
  "..bBBLLBBb..",
  "....bBBb....",
  "....BLLB....",
  "..bBBLLBBb..",
  ".bBLBBBBLBb.",
  "bBLBBLLBBLBb",
  "bBBLBBBBLBBb",
  ".bBBLLLLBBb.",
  "..bbBBBBbb..",
];

export const kirbyPalette: Record<string, string> = {
  p: "#f7a8c8",
  P: "#ffd0e2",
  o: "#d4728f",
  e: "#1d2a4a",
  w: "#ffffff",
  b: "#4aa3e0",
  r: "#e46a86",
  t: "#7fd4f5",
};

export const kirbySprite = [
  "....oooooo....",
  "..ooPPPPPPoo..",
  ".oPPpppppPPo..",
  "oPppebwpwbeppo",
  "oPppebbpbbeppo",
  "oPpptbbpbbtppo",
  "oPpprppppprppo",
  "oPpppppppppppo",
  ".oPpppppppppo.",
  "..oopppppooo..",
  "....oooooo....",
];
