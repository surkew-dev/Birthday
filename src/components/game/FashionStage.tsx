import { StyleSpotlight } from "@/components/spotlight/StyleSpotlight";

export function FashionStage({ onBack }: { onBack: () => void }) {
  return <StyleSpotlight onExit={onBack} />;
}
