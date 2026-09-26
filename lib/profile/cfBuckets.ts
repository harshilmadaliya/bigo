// Codeforces problem-rating buckets, shared by the profile donuts and the
// workspace comparison bar chart.
//
// The backend only ever emits a row for problems that carry a real rating
// (getCodeforcesQuestionStats skips falsy ones), but every row repeats the
// user's *global* deduped solved count in `total` — and that total is computed
// before the rating filter runs, so it already includes unrated problems.
// The unrated bucket therefore isn't missing data, it's derivable:
//
//   unrated = total - sum(solvedCount)
//
// Which means we never need a re-sync to show it, and old snapshots (written
// before this module existed) work unchanged.

export interface CFRatingStat {
  rating: number;
  solvedCount: number;
  total: number;
}

export interface CFBucket {
  name: string;
  value: number;
  total: number;
  color: string;
}

export function cfRatingLabel(rating: number): string {
  return rating === 0 ? "Unrated" : `${rating}`;
}

export function getCFRatingColor(rating: number): string {
  if (rating === 0) return "var(--rating-0)";
  if (rating === 800) return "var(--rating-800)";
  if (rating === 900) return "var(--rating-900)";
  if (rating === 1000) return "var(--rating-1000)";
  if (rating === 1100) return "var(--rating-1100)";
  if (rating === 1200) return "var(--rating-1200)";
  if (rating === 1300) return "var(--rating-1300)";
  if (rating === 1400) return "var(--rating-1400)";
  if (rating === 1500) return "var(--rating-1500)";
  if (rating === 1600) return "var(--rating-1600)";
  if (rating === 1700) return "var(--rating-1700)";
  if (rating === 1800) return "var(--rating-1800)";
  if (rating === 1900) return "var(--rating-1900)";
  return "var(--rating-2000)";
}

// `total` is denormalized onto every row, so take the max rather than trusting
// row order. Snapshots written before `total` existed yield 0, and the
// subtraction is clamped so those degrade to "no unrated slice" instead of a
// negative count.
export function unratedSolvedCount(stats?: CFRatingStat[] | null): number {
  if (!stats?.length) return 0;
  const totalSolved = stats.reduce(
    (max, s) => Math.max(max, s.total ?? 0),
    0,
  );
  const ratedSolved = stats.reduce(
    (sum, s) => sum + (s.solvedCount ?? 0),
    0,
  );
  return Math.max(totalSolved - ratedSolved, 0);
}

export function buildCFBuckets(stats?: CFRatingStat[] | null): CFBucket[] {
  if (!stats?.length) return [];

  const totalSolved = stats.reduce(
    (max, s) => Math.max(max, s.total ?? 0),
    0,
  );
  const sorted = stats
    .slice()
    .sort((a, b) => (a.rating ?? 0) - (b.rating ?? 0));

  const buckets: CFBucket[] = sorted.map((s) => {
    const rating = s.rating ?? 0;
    return {
      name: cfRatingLabel(rating),
      value: s.solvedCount ?? 0,
      total: totalSolved,
      color: getCFRatingColor(rating),
    };
  });

  // Skip synthesis if the backend ever starts emitting a real rating:0 row,
  // otherwise we'd double-count the unrated problems.
  const hasExplicitUnrated = sorted.some((s) => (s.rating ?? 0) === 0);
  if (!hasExplicitUnrated) {
    const unrated = unratedSolvedCount(sorted);
    if (unrated > 0) {
      // rating 0 sorts first, so unshift keeps it at the head of the donut.
      buckets.unshift({
        name: cfRatingLabel(0),
        value: unrated,
        total: totalSolved,
        color: getCFRatingColor(0),
      });
    }
  }

  return buckets;
}
