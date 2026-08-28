const P = ({ x, y, w = 1, h = 1, f, opacity }: { x: number; y: number; w?: number; h?: number; f: string; opacity?: number }) => (
  <rect x={x} y={y} width={w} height={h} fill={f} opacity={opacity} />
);

export function PixelGirl({ className }: { className?: string }) {
  const hair = "#4a2a1e";
  const hairLight = "#6b3d2a";
  const skin = "#e8bd9a";
  const dress = "#bcd8f2";
  const dressDark = "#95b9dd";
  const lace = "#eaf4ff";
  const gold = "#e0b64d";

  return (
    <svg viewBox="0 0 32 64" shapeRendering="crispEdges" className={className} style={{ imageRendering: "pixelated" }}>
      {/* hair back */}
      <P x={7} y={6} w={18} h={30} f={hair} />
      {/* head */}
      <P x={10} y={8} w={12} h={12} f={skin} />
      <P x={9} y={4} w={14} h={6} f={hairLight} />
      <P x={8} y={6} w={3} h={16} f={hair} />
      <P x={21} y={6} w={3} h={16} f={hair} />
      {/* eyes + blush */}
      <P x={12} y={13} w={2} h={2} f="#2b1a16" />
      <P x={18} y={13} w={2} h={2} f="#2b1a16" />
      <P x={11} y={16} w={2} h={1} f="#e79aa5" />
      <P x={19} y={16} w={2} h={1} f="#e79aa5" />
      <P x={15} y={17} w={2} h={1} f="#c56a76" />
      {/* neck */}
      <P x={14} y={20} w={4} h={3} f={skin} />
      {/* dress bodice */}
      <P x={10} y={23} w={12} h={10} f={dress} />
      <P x={10} y={23} w={12} h={2} f={lace} />
      <P x={15} y={26} w={2} h={8} f={gold} />
      {/* arms */}
      <P x={6} y={24} w={4} h={9} f={dress} />
      <P x={22} y={24} w={4} h={9} f={dress} />
      <P x={6} y={33} w={4} h={4} f={skin} />
      <P x={22} y={33} w={4} h={4} f={skin} />
      {/* skirt */}
      <P x={9} y={33} w={14} h={8} f={dress} />
      <P x={7} y={41} w={18} h={9} f={dress} />
      <P x={5} y={50} w={22} h={9} f={dressDark} />
      <P x={5} y={56} w={22} h={3} f={lace} />
      <P x={11} y={41} w={2} h={18} f={lace} opacity={0.6} />
      <P x={19} y={41} w={2} h={18} f={lace} opacity={0.6} />
      <P x={4} y={59} w={24} h={2} f="#7f9fc0" />
    </svg>
  );
}
