// Exactly 5 fixed colors: index 0 = owner, indices 1-4 = friends (max 4 per workspace).
export const USER_COLORS = [
  "var(--member-owner)", // Owner — indigo-500
  "var(--member-1)", // Friend 1 — rose-500
  "var(--member-2)", // Friend 2 — cyan-500
  "var(--member-3)", // Friend 3 — amber-500
  "var(--member-4)", // Friend 4 — emerald-500
];

export const EASY = "var(--difficulty-easy)";
export const MEDIUM = "var(--difficulty-medium)";
export const HARD = "var(--difficulty-hard)";

export const LC_COLOR = "var(--lc, #FFA116)"; // LeetCode brand orange
export const CF_COLOR = "var(--cf, #318CE7)"; // Codeforces brand blue

// Static — hoisted so it isn't recreated (and doesn't invalidate memo comparisons) every render.
export const AXIS_STYLE = { fontSize: 11, fill: "var(--text-dim)"};

// Rating timeline brush accent — matches the indigo slide border + label stroke.
export const BRUSH_STROKE = "var(--brush-stroke)";

export const PROGRESS_UP = "var(--progress-up)";
export const PROGRESS_DOWN = "var(--progress-down)";
