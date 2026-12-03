/**
 * Starting predictor settings. Year keys follow the newest counselling year we actually have data for,
 * never today's date: seeding in early 2027 must still weight 2026/2025/2024 (decision 1: last 3 years).
 * When a new year's data is published, a super admin moves the weights forward in A11.
 */
export const LATEST_DATA_YEAR = 2026;

export function defaultYearWeights(latest = LATEST_DATA_YEAR): Record<string, number> {
  return { [latest]: 0.5, [latest - 1]: 0.3, [latest - 2]: 0.2 };
}
