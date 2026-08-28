import { PixelButton } from "@/components/spotlight/pixel/PixelButton";
import { PixelPanel, PanelTitle } from "@/components/spotlight/pixel/PixelPanel";

const STEPS = [
  { icon: "🗺️", text: "Choose a level from the level map." },
  { icon: "👗", text: "Select a dress - it appears on your character." },
  { icon: "💇", text: "Choose a hairstyle - it goes on her head." },
  { icon: "👜", text: "Pick a handbag - it fills the Hand Bag box." },
  { icon: "💍", text: "Pick accessories - they fill the Accessory box." },
  { icon: "👟", text: "Pick shoes - they fill the Shoes box." },
  { icon: "✨", text: "Pick a special item - it fills the Special box." },
  { icon: "✓", text: "Complete your outfit when you're happy." },
  { icon: "★", text: "Receive your 5-star rating and a compliment." },
  { icon: "🔓", text: "Unlock the next level and keep styling!" },
];

export function HowToPlay({ onBack }: { onBack: () => void }) {
  return (
    <div className="anim-wipe mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="mb-4 text-center text-xl text-gold text-pixel-shadow sm:text-2xl">HOW TO PLAY</h1>
      <PixelPanel>
        <PanelTitle>Your Fashion Quest</PanelTitle>
        <ol className="space-y-2">
          {STEPS.map((s, i) => (
            <li key={i} className="flex items-start gap-3 border-b-2 border-outline/40 pb-2 last:border-0">
              <span className="text-2xl" aria-hidden="true">
                {s.icon}
              </span>
              <span className="text-lg">{s.text}</span>
            </li>
          ))}
        </ol>
      </PixelPanel>
      <p className="mt-4 text-center text-lg text-peach">
        Remember: every outfit is a great outfit. You always get ★★★★★ 💖
      </p>
      <div className="mt-6 flex justify-center">
        <PixelButton variant="gold" onClick={onBack}>
          ← Back
        </PixelButton>
      </div>
    </div>
  );
}
