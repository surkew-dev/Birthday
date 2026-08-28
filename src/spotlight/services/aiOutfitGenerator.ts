import { itemById, LEVELS } from "@/spotlight/game/data";
import type { Selections } from "@/spotlight/game/useGameState";

export interface OutfitPreviewRequest {
  characterImage: string;
  dress: string;
  hair: string;
  handbag: string;
  accessory: string;
  shoes: string;
  special: string;
  level: number;
}

export function buildOutfitRequest(selections: Selections, level: number, characterImage: string): OutfitPreviewRequest {
  const name = (id: string | null) => itemById(id)?.name ?? "not selected";
  return {
    characterImage,
    dress: name(selections.selectedDress),
    hair: name(selections.selectedHair),
    handbag: name(selections.selectedHandBag),
    accessory: name(selections.selectedAccessory),
    shoes: name(selections.selectedShoes),
    special: name(selections.selectedSpecial),
    level,
  };
}

export function buildOutfitPrompt(req: OutfitPreviewRequest): string {
  const levelInfo = LEVELS.find((l) => l.id === req.level);
  const kurdish =
    req.level === 4
      ? "\nThe outfit is inspired by Kurdish traditional clothing. Preserve the selected Kurdish clothing details, decorative elements, colors, embroidery patterns and accessories. Do not replace the traditional clothing with generic fantasy clothing. Keep the depiction culturally respectful."
      : "";
  return `Create a fashion portrait of this game's female character for the "${levelInfo?.title ?? "Fashion"}" scene.

Use the provided character image as the primary character reference. Preserve her facial appearance, eyes, skin tone, body proportions, front-facing pose and overall identity.

The character must wear/use exactly these selected items:
Dress: ${req.dress}
Hair: ${req.hair}
Handbag: ${req.handbag}
Accessory: ${req.accessory}
Shoes: ${req.shoes}
Special item: ${req.special}

The selected items are the source of truth. Do not redesign them and do not replace them with unrelated clothing or accessories. Full body, clean stylized illustration, soft pixel-game inspired lighting, ${levelInfo?.description ?? ""}${kurdish}`;
}

export interface OutfitPreviewResult {
  imageUrl: string;
}

/** Provider-agnostic client. Swap the endpoint/server implementation without
 *  touching the dressing system. */
export async function generateOutfitPreview(
  req: OutfitPreviewRequest,
  onProgress?: (dataUrl: string, isFinal: boolean) => void,
): Promise<OutfitPreviewResult> {
  const res = await fetch("/api/generate-outfit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...req, prompt: buildOutfitPrompt(req) }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `AI request failed (${res.status})`);
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const json = (await res.json()) as { data?: { b64_json?: string }[]; error?: { message?: string } };
    const b64 = json.data?.[0]?.b64_json;
    if (!b64) throw new Error(json.error?.message ?? "The AI stylist returned no image");
    const url = `data:image/png;base64,${b64}`;
    onProgress?.(url, true);
    return { imageUrl: url };
  }

  // Server-sent events: partial previews then the final image.
  if (!res.body) throw new Error("No response stream");
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let last: string | null = null;
  let sawCompleted = false;
  let streamError: string | null = null;

  const handleFrame = (eventName: string, data: string) => {
    let payload: { type?: string; b64_json?: string; error?: { message?: string } } | undefined;
    try {
      payload = JSON.parse(data);
    } catch {
      return;
    }
    if (eventName === "error" || payload?.type === "error") {
      streamError = payload?.error?.message ?? "Image generation failed";
      return;
    }
    if (!payload?.b64_json) return;
    const isFinal = eventName.endsWith(".completed");
    last = `data:image/png;base64,${payload.b64_json}`;
    onProgress?.(last, isFinal);
    if (isFinal) sawCompleted = true;
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() ?? "";
    for (const chunk of chunks) {
      let eventName = "message";
      const dataLines: string[] = [];
      for (const line of chunk.split("\n")) {
        if (line.startsWith("event:")) eventName = line.slice(6).trim();
        else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
      }
      if (dataLines.length) handleFrame(eventName, dataLines.join("\n"));
    }
  }

  if (streamError) throw new Error(streamError);
  if (!last) throw new Error("The AI stylist returned no image");
  if (!sawCompleted && !last) throw new Error("Image stream ended early");
  return { imageUrl: last };
}
