import { itemById, LEVELS } from "@/spotlight/game/data";
import type { Selections } from "@/spotlight/game/useGameState";

/**
 * Render the finished look to a PNG and hand it to the browser as a download.
 *
 * The character is drawn from the same registered 560x1120 artwork the game
 * uses, in the same layer order, so the saved picture matches exactly what she
 * is wearing on screen. Everything is drawn onto one canvas — dress, hair, then
 * the accessories laid out beside her with a caption — and exported as a file.
 */

const CANVAS_W = 560;
const CANVAS_H = 1120;

function load(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);      // a missing layer must not abort the save
    img.src = src;
  });
}

export async function downloadLookPhoto(level: number, selections: Selections) {
  const W = 900, H = 1240;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;        // keep the pixel art crisp

  const info = LEVELS.find((l) => l.id === level);

  // backdrop, using the level's own sky colours
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  const cols = info?.sky ?? ["#2a1746", "#55306e", "#a8628c"];
  sky.addColorStop(0, cols[0]!); sky.addColorStop(0.55, cols[1] ?? cols[0]!); sky.addColorStop(1, cols[2] ?? cols[1] ?? cols[0]!);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,.10)";
  for (let i = 0; i < 40; i++) {
    ctx.fillRect((i * 137) % W, (i * 311) % (H - 260), 3, 3);
  }

  // frame
  ctx.strokeStyle = "#e8be6a"; ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.strokeStyle = "#261a3a"; ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // ── the character, same layer order as in the dressing room
  const dress = itemById(selections.selectedDress);
  const hair = itemById(selections.selectedHair);
  const figureH = 830;
  const figureW = figureH * (CANVAS_W / CANVAS_H);
  const fx = (W - figureW) / 2, fy = 130;

  const base = await load("/wardrobe/base-registered.png");
  if (!dress?.art && base) ctx.drawImage(base, fx, fy, figureW, figureH);
  if (dress?.art) {
    const im = await load(dress.art);
    if (im) ctx.drawImage(im, fx, fy, figureW, figureH);
  }
  if (hair?.art) {
    const im = await load(hair.art);
    if (im) ctx.drawImage(im, fx, fy, figureW, figureH);
  }

  // ── the four accessory slots, always shown and labelled so the picture
  //    records the whole outfit even when a slot was left empty
  const slots: { label: string; id: string | null }[] = [
    { label: "BAG",     id: selections.selectedHandBag },
    { label: "JEWELS",  id: selections.selectedAccessory },
    { label: "SHOES",   id: selections.selectedShoes },
    { label: "SPECIAL", id: selections.selectedSpecial },
  ];

  const box = 132, gap = 20;
  const totalW = slots.length * box + (slots.length - 1) * gap;
  let x = (W - totalW) / 2;
  const y = H - 232;
  for (const slot of slots) {
    const it = slot.id ? itemById(slot.id) : null;
    ctx.fillStyle = "rgba(20,12,32,.55)";
    ctx.fillRect(x, y, box, box);
    ctx.strokeStyle = it ? "#e8be6a" : "rgba(232,190,106,.35)";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, box, box);

    if (it?.art) {
      const im = await load(it.art);
      if (im) {
        const s2 = Math.min((box - 18) / im.width, (box - 18) / im.height);
        const w = im.width * s2, h = im.height * s2;
        ctx.drawImage(im, x + (box - w) / 2, y + (box - h) / 2, w, h);
      }
    } else {
      ctx.fillStyle = "rgba(255,255,255,.28)";
      ctx.font = "26px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("—", x + box / 2, y + box / 2 + 9);
    }

    ctx.fillStyle = it ? "#f3d98b" : "rgba(243,217,139,.45)";
    ctx.font = "15px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText(slot.label, x + box / 2, y + box + 21);
    x += box + gap;
  }

  // ── caption
  ctx.textAlign = "center";
  ctx.fillStyle = "#f3d98b";
  ctx.font = "bold 34px ui-monospace, monospace";
  ctx.fillText(`LEVEL ${level} — ${(info?.title ?? "").toUpperCase()}`, W / 2, 84);
  ctx.fillStyle = "#ffffff";
  ctx.font = "22px ui-monospace, monospace";
  ctx.fillText("★ ★ ★ ★ ★", W / 2, H - 56);
  ctx.fillStyle = "rgba(255,255,255,.75)";
  ctx.font = "18px ui-monospace, monospace";
  ctx.fillText([dress?.name, hair?.name].filter(Boolean).join("  ·  "), W / 2, H - 26);

  const name = `erivan-level-${level}-look.png`;

  /**
   * Saving reliably across browsers takes three routes.
   *
   * A data: URL on an <a download> quietly does nothing on iOS Safari, which is
   * why the button appeared dead there. A Blob URL works in Chrome and desktop
   * Safari; iOS ignores `download` altogether, so the picture is opened in a
   * new tab where it can be long-pressed and saved to Photos. If a browser
   * supports the share sheet with files, that is nicer still, so it is tried
   * first.
   */
  const blob: Blob | null = await new Promise((res) => cv.toBlob(res, "image/png"));
  if (!blob) return;
  const file = new File([blob], name, { type: "image/png" });

  const nav = navigator as Navigator & {
    canShare?: (d: { files: File[] }) => boolean;
    share?: (d: { files: File[]; title?: string }) => Promise<void>;
  };
  if (nav.canShare?.({ files: [file] }) && nav.share) {
    try {
      await nav.share({ files: [file], title: name });
      return;
    } catch {
      /* cancelled or unavailable — fall through */
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.rel = "noopener";

  const iOS =
    /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (iOS || typeof a.download === "undefined") {
    // iOS ignores `download`; showing the image lets her long-press to save it
    window.open(url, "_blank");
  } else {
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
