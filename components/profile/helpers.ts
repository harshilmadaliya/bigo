export function fmtDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}m ${sec}s`;
}

export function totalCFSolved(
  stats: { solvedCount: number }[]
) {
  return stats.reduce((sum, s) => sum + s.solvedCount, 0);
}
