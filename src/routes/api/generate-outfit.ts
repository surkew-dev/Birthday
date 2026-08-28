import { createFileRoute } from "@tanstack/react-router";

interface Body {
  prompt?: string;
  characterImage?: string;
  stream?: boolean;
}

/**
 * AI outfit preview.
 *
 * Calls Google's Gemini image API directly. The key is read from the
 * environment on the SERVER only — the browser calls this route, never Google,
 * so the key never reaches the client. Do NOT rename these variables to
 * anything starting with VITE_, or Vite will inline the value into the public
 * bundle where anyone can read it.
 *
 * Google returns candidates[].content.parts[].inlineData.data, but the game's
 * client expects { data: [{ b64_json }] }, so the response is translated here.
 * That keeps the provider swappable without touching the dressing system.
 */
export const Route = createFileRoute("/api/generate-outfit")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as Body;
        const prompt = typeof body.prompt === "string" ? body.prompt.slice(0, 4000) : "";
        if (!prompt) return new Response("Missing prompt", { status: 400 });

        const googleKey =
          process.env["GEMINI_API_KEY"] || process.env["GOOGLE_API_KEY"] || process.env["AI_API_KEY"];
        const lovableKey = process.env["LOVABLE_API_KEY"];

        if (!googleKey && !lovableKey) {
          // Self-diagnosing: a plain "not configured" message can't tell you
          // whether the variable is misnamed, or whether the host isn't
          // exposing env vars to the server at all (which is what happens on
          // a hosted preview, where a local .env file is never deployed).
          // Only NAMES are reported, never values.
          const seen = Object.keys(process.env ?? {})
            .filter((k) => /GEMINI|GOOGLE|LOVABLE|AI_/i.test(k))
            .sort();
          const total = Object.keys(process.env ?? {}).length;
          return json(
            {
              error: {
                message:
                  "The AI stylist isn't configured yet. Add a GEMINI_API_KEY to enable it.",
                diagnostics: {
                  lookedFor: ["GEMINI_API_KEY", "GOOGLE_API_KEY", "AI_API_KEY", "LOVABLE_API_KEY"],
                  matchingVarsFound: seen,
                  totalEnvVarsVisible: total,
                  hint:
                    total === 0
                      ? "The server can see NO environment variables at all — a .env file won't work here. Set the key in your hosting platform's secrets/environment settings."
                      : seen.length === 0
                        ? "Env vars are visible but none match. Check the exact spelling, and that there are no quotes or spaces around the value."
                        : "A matching name was found but it is empty. Check the value.",
                },
              },
            },
            503,
          );
        }

        // Optional: send her sprite so the model styles HER rather than a
        // generic figure. Failing to fetch it is not fatal.
        let refImage: { mimeType: string; data: string } | null = null;
        if (body.characterImage) {
          try {
            const url = body.characterImage.startsWith("http")
              ? body.characterImage
              : new URL(body.characterImage, request.url).toString();
            const img = await fetch(url);
            if (img.ok) {
              const bytes = new Uint8Array(await img.arrayBuffer());
              let binary = "";
              for (const b of bytes) binary += String.fromCharCode(b);
              refImage = { mimeType: img.headers.get("content-type") ?? "image/png", data: btoa(binary) };
            }
          } catch {
            /* reference image is optional */
          }
        }

        if (googleKey) {
          const model = process.env["AI_IMAGE_MODEL"] || "gemini-3.1-flash-image";
          const parts: Array<Record<string, unknown>> = [{ text: prompt }];
          if (refImage) parts.push({ inlineData: refImage });

          const upstream = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            {
              method: "POST",
              headers: { "x-goog-api-key": googleKey, "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ role: "user", parts }],
                generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
              }),
            },
          );

          const raw = await upstream.text();
          if (!upstream.ok) {
            let detail = raw;
            try {
              detail = (JSON.parse(raw) as { error?: { message?: string } }).error?.message ?? raw;
            } catch {
              /* keep raw text */
            }
            // Google's raw errors are long and full of quota metric names — not
            // something to show a player. Map the common ones to one short line
            // and keep the full text in `detail` for the console.
            let message = `The AI stylist couldn't be reached (error ${upstream.status}).`;
            if (upstream.status === 429 || /quota|rate limit/i.test(detail)) {
              message = /limit: 0/.test(detail)
                ? "This Google account can't use image generation yet — it needs billing enabled on the project."
                : "The AI stylist has hit its rate limit. Try again in a moment.";
            } else if (upstream.status === 401 || upstream.status === 403) {
              message = "That API key was rejected. Check it's correct and that the Gemini API is enabled.";
            } else if (upstream.status === 404) {
              message = `Model "${model}" isn't available to this key. Try setting AI_IMAGE_MODEL to one you have access to.`;
            }
            return json({ error: { message, detail, status: upstream.status } }, upstream.status);
          }

          let b64: string | undefined;
          try {
            const parsed = JSON.parse(raw) as {
              candidates?: { content?: { parts?: { inlineData?: { data?: string } }[] } }[];
            };
            for (const part of parsed.candidates?.[0]?.content?.parts ?? []) {
              if (part.inlineData?.data) {
                b64 = part.inlineData.data;
                break;
              }
            }
          } catch {
            return json({ error: { message: "Could not read Gemini's response" } }, 502);
          }
          if (!b64) return json({ error: { message: "Gemini returned no image for this outfit" } }, 502);

          // shape it the way the game's client already expects
          return json({ data: [{ b64_json: b64 }] }, 200);
        }

        // Fallback: the original Lovable gateway, if that key is set instead.
        const content: Array<Record<string, unknown>> = [{ type: "text", text: prompt }];
        if (refImage) {
          content.push({
            type: "image_url",
            image_url: { url: `data:${refImage.mimeType};base64,${refImage.data}` },
          });
        }
        const upstream = await fetch("https://ai.gateway.lovable.dev/v1/images/generations", {
          method: "POST",
          headers: { Authorization: `Bearer ${lovableKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: process.env["AI_IMAGE_MODEL"] || "google/gemini-3.1-flash-image",
            messages: [{ role: "user", content }],
            modalities: ["image", "text"],
          }),
        });
        if (!upstream.ok || !upstream.body) {
          return new Response(await upstream.text(), { status: upstream.status });
        }
        return new Response(upstream.body, { headers: { "Content-Type": "application/json" } });
      },
    },
  },
});

function json(payload: unknown, status: number) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
