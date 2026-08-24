// Exactly 5 fixed colors: index 0 = owner, indices 1-4 = friends (max 4 per workspace).
export const USER_COLORS = [
  "#6366f1", // Owner — indigo-500
  "#f43f5e", // Friend 1 — rose-500
  "#06b6d4", // Friend 2 — cyan-500
  "#f59e0b", // Friend 3 — amber-500
  "#10b981", // Friend 4 — emerald-500
];

export const EASY = "#22c55e";
export const MEDIUM = "#f59e0b";
export const HARD = "#ef4444";

export const LC_COLOR = "#FFA116"; // LeetCode brand orange
export const CF_COLOR = "#318CE7"; // Codeforces brand blue

// Static — hoisted so it isn't recreated (and doesn't invalidate memo comparisons) every render.
export const AXIS_STYLE = { fontSize: 11, fill: "#71717a" };

// Rating timeline brush accent — matches the indigo slide border + label stroke.
export const BRUSH_STROKE = "#8884d8";

export const PROGRESS_UP = "#10b981";
export const PROGRESS_DOWN = "#ef4444";
