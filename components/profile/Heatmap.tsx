export default function Heatmap({
  activity,
  palette,
}: {
  activity: Record<string, number>;
  palette: string[];
}) {
  const vals = Object.values(activity);
  const max = Math.max(...vals, 1);
  const cells = Array.from({ length: 182 }, (_, i) => {
    const keys = Object.keys(activity).sort();
    const key = keys[i % keys.length];
    const v = key ? activity[key] || 0 : 0;
    const lvl =
      v === 0
        ? 0
        : v < max * 0.25
          ? 1
          : v < max * 0.5
            ? 2
            : v < max * 0.75
              ? 3
              : 4;
    return lvl;
  });

  return (
    <div
      className="grid gap-0.5"
      style={{ gridTemplateColumns: "repeat(26, 1fr)" }}
    >
      {cells.map((lvl, i) => (
        <div
          key={i}
          className="aspect-square rounded-[2px]"
          style={{ background: palette[lvl] }}
        />
      ))}
    </div>
  );
}
