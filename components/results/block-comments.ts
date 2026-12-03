import type { AnalysisResult } from '@/lib/engine/types';
import type { Locale } from '@/lib/i18n';
import { deriveDecisionHero } from '@/lib/engine/decision-hero';
import { buildSourceHealth } from '@/lib/source-health';
import type { BlockComment } from '@/components/results3/joao-guide';
import { MONTH_NAMES } from '@/components/results/visuals';
import { cropDisplayName } from '@/lib/presentation';
import { ui } from '@/lib/ui-text';

export const blockIds = ['glance', 'scenarios', 'climate', 'water', 'calendar', 'soil', 'terrain', 'rotation', 'quality', 'next'] as const;
export type BlockId = (typeof blockIds)[number];
/** Blocks that João's Gemini explanation covers, and the section whose comment they reuse. */
export const sectionForBlock: Partial<Record<BlockId, 'overview' | 'climate' | 'water' | 'soil' | 'rotation' | 'terrain'>> = { scenarios: 'overview', climate: 'climate', water: 'water', soil: 'soil', rotation: 'rotation', terrain: 'terrain' };

/** Comments for the blocks without a Gemini section: built only from fields already in the analysis, never from new facts. */
export function localBlockComments(data: AnalysisResult, locale: Locale): Record<'glance' | 'calendar' | 'quality' | 'next', BlockComment> {
  const en = locale === 'en';
  const names = MONTH_NAMES[locale];
  const hero = deriveDecisionHero(data);
  const month = names[hero.month - 1];
  const health = buildSourceHealth(data);
  const ok = health.filter((item) => item.state === 'available' || item.state === 'cache_verified').length;
  const rainy = data.climate.seasonality?.rainySeason;
  const cropNames = hero.items.map((item) => `${cropDisplayName(item.cropId, item.cropName, locale)} (${item.scenarioId})`).join(', ');
  const assumed = data.strategies.some((strategy) => strategy.baselineAssumed);
  const heroLine = hero.state === 'attention'
    ? ui('blockComments.inTheNasaTemperatureFallsOutside', en, [month, cropNames])
    : hero.state === 'compatible'
      ? ui('blockComments.inTheNasaTemperatureIsInside', en, [month])
      : ui('blockComments.inThereIsNoReadingThat', en, [month]);
  return {
    glance: ({ happening: ui('blockComments.thisFirstBlockPutsTheMain', en, [heroLine]), points: hero.observedValue !== null ? [ui('blockComments.nasaMedianFor', en, [month, hero.observedValue, hero.unit ?? '']).trim()] : [], limit: ui('blockComments.aDocumentedRangeIsAReference', en) }),
    calendar: ({ happening: rainy ? ui('blockComments.cyanMonthsAreTheRainySeason', en, [names[rainy.startMonth - 1], names[rainy.endMonth - 1], rainy.lengthMonths]) : ui('blockComments.noContinuousRainySeasonCouldBe', en), points: [ui('blockComments.plantingMonthInTheAnalysis', en, [names[data.input.plantingMonth - 1]])], limit: ui('blockComments.aClimateWindowIsNotA', en) }),
    quality: { happening: ui('blockComments.hereYouCanSeeWhereEach', en, [ok, health.length]), points: [], limit: ui('blockComments.aMissingSourceStaysND', en) },
    next: ({ happening: ui('blockComments.thisPageComparesHypothesesItDoes', en), points: assumed ? [ui('blockComments.theBaselineWasAssumedConfirmIt', en)] : [], limit: ui('blockComments.humanReviewIsNotAnAutomatic', en) }),
  };
}
