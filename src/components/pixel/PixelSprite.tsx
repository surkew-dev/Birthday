type Props = {
  rows: string[];
  palette: Record<string, string>;
  scale?: number | undefined;
  className?: string | undefined;
  style?: React.CSSProperties | undefined;
};

/**
 * Renders a character-grid sprite as crisp pixel rects.
 * Sizing is done with CSS (width/height) so it scales responsively.
 */
export function PixelSprite({ rows, palette, className, style }: Props) {
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={className}
      style={{ imageRendering: "pixelated", shapeRendering: "crispEdges", ...style }}
      aria-hidden="true"
    >
      {rows.map((row, y) =>
        row.split("").map((ch, x) => {
          const fill = palette[ch];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={fill} />;
        }),
      )}
    </svg>
  );
}
