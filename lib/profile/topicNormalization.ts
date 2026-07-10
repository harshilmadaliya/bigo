const TOPIC_MAP: Record<string, string> = {
  math: 'math',
  maths: 'math',
  greedy: 'greedy',
  sorting: 'sortings',
  sortings: 'sortings',
  string: 'strings',
  strings: 'strings',
  dp: 'dynamic_programming',
  dynamic_programming: 'dynamic_programming',
  'two pointers': 'two_pointers',
  two_pointers: 'two_pointers',
  'bit manipulation': 'bit_manipulation',
  bit_manipulation: 'bit_manipulation',
  implementation: 'implementation',
  simulation: 'implementation',
};

const COMMON_TOPICS = [
  'math',
  'greedy',
  'sortings',
  'strings',
  'dynamic_programming',
  'two_pointers',
  'bit_manipulation',
  'implementation',
];

function normalizeKey(key: string): string {
  const lower = key.toLowerCase().replace(/_/g, ' ').replace(/-/g, ' ').trim();
  return TOPIC_MAP[lower] ?? lower;
}

export interface NormalizedTopic {
  topic: string;
  lcValue: number;
  cfValue: number;
  lcPct: number;
  cfPct: number;
}

export function normalizeTopics(
  lcTopics: Record<string, number>,
  cfTopics: Record<string, number>,
): NormalizedTopic[] {
  const lcSafe = lcTopics ?? {};
  const cfSafe = cfTopics ?? {};
  const lcTotal = Object.values(lcSafe).reduce((a, b) => a + b, 0);
  const cfTotal = Object.values(cfSafe).reduce((a, b) => a + b, 0);

  const lcNormalized: Record<string, number> = {};
  for (const [key, val] of Object.entries(lcSafe)) {
    const nk = normalizeKey(key);
    lcNormalized[nk] = (lcNormalized[nk] ?? 0) + val;
  }

  const cfNormalized: Record<string, number> = {};
  for (const [key, val] of Object.entries(cfSafe)) {
    const nk = normalizeKey(key);
    cfNormalized[nk] = (cfNormalized[nk] ?? 0) + val;
  }

  const results: NormalizedTopic[] = [];

  for (const topic of COMMON_TOPICS) {
    const lv = lcNormalized[topic] ?? 0;
    const cv = cfNormalized[topic] ?? 0;
    if (lv === 0 && cv === 0) continue;
    results.push({
      topic,
      lcValue: lv,
      cfValue: cv,
      lcPct: lcTotal > 0 ? (lv / lcTotal) * 100 : 0,
      cfPct: cfTotal > 0 ? (cv / cfTotal) * 100 : 0,
    });
  }

  return results;
}

export function getCommonTopics(
  lcTopics: Record<string, number>,
  cfTopics: Record<string, number>,
): string[] {
  const lcNorm = new Set(Object.keys(lcTopics ?? {}).map(normalizeKey));
  const cfNorm = new Set(Object.keys(cfTopics ?? {}).map(normalizeKey));
  return COMMON_TOPICS.filter((t) => lcNorm.has(t) || cfNorm.has(t));
}
