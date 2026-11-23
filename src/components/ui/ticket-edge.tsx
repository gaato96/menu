/**
 * The torn bottom edge of a ticket, as a real SVG shape rather than a CSS
 * mask — deterministic, and safe on iOS where mask-composite support is
 * unreliable.
 *
 * The polygon is the row of paper teeth hanging under the card, so `fill` is
 * the colour of the TICKET (cream paper by default); the gaps between teeth
 * are transparent and show whatever is behind, like a real torn receipt.
 * Sits flush under a card with square bottom corners.
 */
export function TicketEdge({
  fill = "var(--color-paper)",
  teeth = 14,
  className,
}: {
  fill?: string;
  teeth?: number;
  className?: string;
}) {
  const toothWidth = 100 / teeth;
  const points = Array.from({ length: teeth }, (_, i) => {
    const x1 = i * toothWidth;
    const xMid = x1 + toothWidth / 2;
    const x2 = x1 + toothWidth;
    return `${x1.toFixed(3)},0 ${xMid.toFixed(3)},10 ${x2.toFixed(3)},0`;
  }).join(" ");

  return (
    <svg
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      className={className}
      style={{ display: "block", width: "100%", height: "0.625rem", marginTop: "-1px" }}
      aria-hidden
    >
      <polygon points={`0,0 ${points} 100,0`} fill={fill} />
    </svg>
  );
}
