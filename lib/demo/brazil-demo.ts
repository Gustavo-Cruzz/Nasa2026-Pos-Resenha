import type { AnalysisInput } from '@/lib/schema';

/**
 * Illustrative farmer declaration for the Rio Verde (GO) demonstration.
 * These are example answers a producer could give (history and priorities), not measurements;
 * climate and regional context still come from the real NASA POWER and IBGE/ZARC pipelines.
 */
export const BRAZIL_DEMO_INPUT: AnalysisInput = {
  location: { latitude: -17.798, longitude: -50.919 },
  plantingMonth: 10,
  history: [
    { cropId: 'soybean', startYearMonth: '2023-10', endYearMonth: '2024-02' },
    { cropId: 'maize', startYearMonth: '2024-02', endYearMonth: '2024-06' },
    { cropId: 'soybean', startYearMonth: '2024-10', endYearMonth: '2025-02' },
  ],
  priorities: { water: 2, soil: 3, operations: 1 },
  irrigation: 'unknown',
};

export const BRAZIL_DEMO_LABEL = 'Rio Verde (GO)';

/** True when the saved draft is the unmodified demonstration (same place and history), so the demo banner is never shown over a producer's own data. */
export function isBrazilDemoInput(input: Pick<AnalysisInput, 'location' | 'history'>): boolean {
  const demo = BRAZIL_DEMO_INPUT;
  if (input.location.latitude !== demo.location.latitude || input.location.longitude !== demo.location.longitude) return false;
  if (input.history.length !== demo.history.length) return false;
  return input.history.every((event, index) => {
    const expected = demo.history[index];
    return event.cropId === expected.cropId && event.startYearMonth === expected.startYearMonth && event.endYearMonth === expected.endYearMonth;
  });
}
