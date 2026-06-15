export default function DonutChart({ lc, cf }: { lc: number; cf: number }) {
  const total = lc + cf;
  const lcPct = (lc / total) * 100;
  const r = 40,
    c = 50,
    circ = 2 * Math.PI * r;
  const lcDash = (lcPct / 100) * circ;

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <circle
        cx={c}
        cy={c}
        r={r}
        fill="none"
        stroke="#e4e4e7"
        strokeWidth="18"
        className="dark:stroke-zinc-700"
      />
      <circle
        cx={c}
        cy={c}
        r={r}
        fill="none"
        stroke="#F59E0B"
        strokeWidth="18"
        strokeDasharray={`${lcDash} ${circ - lcDash}`}
        strokeLinecap="butt"
        transform={`rotate(-90 ${c} ${c})`}
      />
      <circle
        cx={c}
        cy={c}
        r={r}
        fill="none"
        stroke="#8B5CF6"
        strokeWidth="18"
        strokeDasharray={`${circ - lcDash} ${lcDash}`}
        strokeLinecap="butt"
        strokeDashoffset={0}
        transform={`rotate(-90 ${c} ${c})`}
      />
      <text
        x={c}
        y={c - 4}
        textAnchor="middle"
        className="fill-zinc-800 dark:fill-zinc-200 font-bold"
        style={{ fontSize: 10, fontWeight: 700, fill: "currentColor" }}
      >
        {total}
      </text>
      <text
        x={c}
        y={c + 9}
        textAnchor="middle"
        style={{ fontSize: 6, fill: "#a1a1aa" }}
      >
        total
      </text>
    </svg>
  );
}
