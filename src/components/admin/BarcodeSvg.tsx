// Pure SVG Code-39 Barcode generator (zero dependencies, crisp at any print DPI)
const CODE39: Record<string, string> = {
  "0": "nnnwwnwnn", "1": "wnnwnnnnw", "2": "nnwwnnnnw", "3": "wnwwnnnnn",
  "4": "nnnwwnnnw", "5": "wnnwwnnnn", "6": "nnwwwnnnn", "7": "nnnwnnwnw",
  "8": "wnnwnnwnn", "9": "nnwwnnwnn", "A": "wnnnnwnnw", "B": "nnwnnwnnw",
  "C": "wnwnnwnnn", "D": "nnnnwwnnw", "E": "wnnnwwnnn", "F": "nnwnwwnnn",
  "G": "nnnnnwwnw", "H": "wnnnnwwnn", "I": "nnwnnwwnn", "J": "nnnnwwwnn",
  "K": "wnnnnnnww", "L": "nnwnnnnww", "M": "wnwnnnnwn", "N": "nnnnwnnww",
  "O": "wnnnwnnwn", "P": "nnwnwnnwn", "Q": "nnnnnnwww", "R": "wnnnnnwwn",
  "S": "nnwnnnwwn", "T": "nnnnwnwwn", "U": "wwnnnnnnw", "V": "nwwnnnnnw",
  "W": "wwwnnnnnn", "X": "nwnnwnnnw", "Y": "wwnnwnnnn", "Z": "nwwnwnnnn",
  "-": "nwnnnnwnw", ".": "wwnnnnwnn", " ": "nwwnnnwnn", "*": "nwnnwnwnn",
};

export default function BarcodeSvg({ value }: { value: string }) {
  const text = `*${value.toUpperCase().replace(/[^0-9A-Z-. ]/g, "")}*`;
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (const ch of text) {
    const pattern = CODE39[ch] ?? CODE39[" "];
    for (let i = 0; i < pattern.length; i++) {
      const w = pattern[i] === "w" ? 3 : 1.2;
      if (i % 2 === 0) bars.push({ x, w });
      x += w;
    }
    x += 1.5;
  }

  return (
    <div className="inline-flex flex-col items-center">
      <svg viewBox={`0 0 ${Math.max(1, x)} 44`} className="h-12 w-full max-w-[260px]" aria-label={`Barcode ${value}`}>
        {bars.map((b, i) => (
          <rect key={i} x={b.x} y={0} width={b.w} height={44} fill="#111" />
        ))}
      </svg>
      <span className="mt-1 font-mono text-xs tracking-widest text-ink">{value}</span>
    </div>
  );
}
