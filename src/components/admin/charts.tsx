// Lightweight SVG charts (no libraries, rendered on the server).
const k = (v: number) => v >= 100000 ? `${(v / 100000).toFixed(1)}L` : v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v));

export function Spark({ values, color = "#1F6FB2" }: { values: number[]; color?: string }) {
  const w = 120, h = 36, n = values.length, max = Math.max(1, ...values);
  if (n < 2) return <div className="h-9" aria-hidden />;
  const pts = values.map((v, i) => `${(i / (n - 1)) * w},${h - 3 - (v / max) * (h - 6)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-9 w-full" aria-hidden>
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill={color} opacity="0.14" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Donut({ parts }: { parts: { label: string; value: number; color: string }[] }) {
  const total = parts.reduce((a, p) => a + p.value, 0), r = 42, c = 2 * Math.PI * r; let off = 0;
  return (
    <div className="flex flex-wrap items-center gap-5">
      <svg viewBox="0 0 120 120" className="h-36 w-36 shrink-0 -rotate-90" role="img" aria-label="Order status split">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#E5E9EC" strokeWidth="16" />
        {total > 0 && parts.filter((p) => p.value > 0).map((p) => { const len = (p.value / total) * c; const el = <circle key={p.label} cx="60" cy="60" r={r} fill="none" stroke={p.color} strokeWidth="16" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-off} />; off += len; return el; })}
      </svg>
      <ul className="space-y-1.5 text-sm">
        {parts.map((p) => (<li key={p.label} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: p.color }} />{p.label} <b>{p.value}</b>{total > 0 && <span className="text-ink/50">({Math.round((p.value / total) * 100)}%)</span>}</li>))}
      </ul>
    </div>
  );
}

export function BarLine({ labels, bars, line, barName, lineName }: { labels: string[]; bars: number[]; line: number[]; barName: string; lineName: string }) {
  const n = labels.length;
  if (n === 0) return <p className="text-sm text-ink/60">No data.</p>;
  const W = 640, H = 230, L = 34, R = 42, T = 12, B = 30, ph = H - T - B;
  const mb = Math.max(1, ...bars), ml = Math.max(1, ...line), bw = (W - L - R) / n, cx = (i: number) => L + i * bw + bw / 2, step = Math.ceil(n / 8);
  const pts = line.map((v, i) => `${cx(i)},${T + ph * (1 - v / ml)}`).join(" ");
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${barName} and ${lineName}`}>
        {[0, 1, 2, 3].map((i) => <line key={i} x1={L} x2={W - R} y1={T + ph * (i / 3)} y2={T + ph * (i / 3)} stroke="#E5E9EC" />)}
        {bars.map((v, i) => { const h = ph * (v / mb); return <rect key={i} x={cx(i) - bw * 0.3} width={bw * 0.6} y={T + ph - h} height={h} rx="3" fill="#F2B84B" />; })}
        {n > 1 && <polyline points={pts} fill="none" stroke="#1F6FB2" strokeWidth="2.5" strokeLinejoin="round" />}
        {line.map((v, i) => <circle key={i} cx={cx(i)} cy={T + ph * (1 - v / ml)} r="3" fill="#1F6FB2" />)}
        <text x={L - 6} y={T + 4} textAnchor="end" fontSize="10" fill="#6b7280">{mb}</text>
        <text x={L - 6} y={T + ph} textAnchor="end" fontSize="10" fill="#6b7280">0</text>
        <text x={W - R + 6} y={T + 4} fontSize="10" fill="#6b7280">{k(ml)}</text>
        {labels.map((l, i) => (i % step === 0 ? <text key={i} x={cx(i)} y={H - 10} textAnchor="middle" fontSize="10" fill="#6b7280">{l}</text> : null))}
      </svg>
      <div className="mt-2 flex gap-4 text-xs text-ink/70">
        <span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: "#F2B84B" }} />{barName}</span>
        <span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: "#1F6FB2" }} />{lineName}</span>
      </div>
    </div>
  );
}

export function HBars({ rows, color = "#1F6FB2" }: { rows: { label: string; value: number }[]; color?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="text-sm text-ink/60">No data in this range.</p>;
  return (
    <ul className="space-y-3 text-sm">
      {rows.map((r) => (<li key={r.label}><div className="flex justify-between"><span>{r.label}</span><b>{r.value}</b></div><div className="mt-1 h-3 rounded-full bg-fog"><div className="h-3 rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: color }} /></div></li>))}
    </ul>
  );
}
