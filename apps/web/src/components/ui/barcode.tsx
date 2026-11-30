import { ean13Bars } from "@/lib/barcode";

/** Draws an EAN-13 barcode as SVG, with the number under it. */
export function Barcode({ value, height = 54 }: { value: string; height?: number }) {
  const bars = ean13Bars(value);
  if (!bars) {
    return <span className="text-xs font-semibold text-red-700">Not a valid EAN-13 number</span>;
  }
  return (
    <figure role="img" aria-label={`Barcode ${value}`} className="m-0 flex flex-col items-center gap-1 rounded-lg border border-line bg-white px-3.5 py-2.5">
      <svg width={bars.length * 2} height={height} viewBox={`0 0 ${bars.length * 2} ${height}`} aria-hidden="true">
        {bars.split("").map((b, i) => (b === "1" ? <rect key={i} x={i * 2} y={0} width={2} height={height} fill="#0F172A" /> : null))}
      </svg>
      <figcaption className="text-xs tracking-[3px] tabular-nums">{value}</figcaption>
    </figure>
  );
}
