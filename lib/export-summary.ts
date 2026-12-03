import type { AnalysisResult } from '@/lib/engine/types';
import type { Locale } from '@/lib/i18n';
import { cropDisplayName, missingLabel } from '@/lib/presentation';
import { deriveDecisionHero } from '@/lib/engine/decision-hero';
import { deriveRotationCalendar, deriveSeasonInsights, describeSeasonInsight, monthLabel, seasonCaveat } from '@/lib/engine/season';
import { relativeLowVegetationMonths } from '@/lib/climate/ndvi';
import { ndviMunicipalCaveats } from '@/lib/climate/ndvi-copy';
import { RELIEF_CLASSES, reliefLabel, HOTSPOT_MIN_SLOPE_PCT } from '@/lib/terrain/terrain';
import { erosivityLabel } from '@/lib/climate/erosivity';
import { buildSourceHealth, sourceGapLabel, sourceStateLabel, sourceTitle } from '@/lib/source-health';
import { ui } from '@/lib/ui-text';

const monthNames = { 'pt-BR': ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] } as const;

function boundaryText(data: AnalysisResult, en: boolean): string {
  const boundary = data.boundaryAnalysis;
  if (boundary.status !== 'spatial_context') return 'N/D';
  const center = boundary.centroid ? `${ui('exportSummary.centroid', en)} ${boundary.centroid.latitude.toFixed(5)}, ${boundary.centroid.longitude.toFixed(5)}` : null;
  const smap = boundary.smapHistorical.spatialInterpretation === 'coarser_than_boundary' ? (ui('exportSummary.smallerThanOneNominal9Km', en)) : ui('exportSummary.maySpanSeveralNominal9Km', en);
  return [`${boundary.vertexCount} ${ui('exportSummary.vertices', en)}`, `${boundary.areaHa ?? 'N/D'} ha`, center, smap, ui('exportSummary.smapHistoricalSeriesNDRequires', en)].filter(Boolean).join(' · ');
}

function waterLines(data: AnalysisResult, en: boolean): string[] {
  const point = data.input.waterPoint;
  if (!point) return [];
  const kind = { well: ui('exportSummary.well', en), river: ui('exportSummary.river', en), reservoir: ui('exportSummary.reservoir', en), other: ui('soilObservationNote.other', en) }[point.kind];
  return [`${ui('boundarySummary.waterPointDeclaredByTheProducer', en)}: ${kind}${point.label ? ` — ${point.label}` : ''} (${ui('exportSummary.declaredContextOnlyNotUsedIn', en)})`];
}

function decisionLines(data: AnalysisResult, locale: Locale): string[] {
  const en = locale === 'en';
  const hero = deriveDecisionHero(data);
  const month = monthNames[locale][hero.month - 1];
  const state = { attention: ui('resultsBlocks.attention', en), compatible: ui('exportSummary.compatible', en), unknown: 'N/D' }[hero.state];
  const rule = ui('exportSummary.nasaPowerMedianTemperatureVsDocumented', en);
  const next = { confirm_baseline: ui('exportSummary.confirmTheBaselineThenReviewThe', en), review_with_technician: ui('exportSummary.reviewTheDocumentedRangeWithA', en), provide_data: ui('guidedDemo.provideTheMissingDataOrRetry', en) }[hero.nextCheck];
  const lines = ['', `## ${ui('exportSummary.concreteDecision', en)}`, '', `- ${ui('exportSummary.state', en)}: ${state}`, `- ${ui('monthlyChart.month', en)}: ${month}`, `- ${ui('decisionHero.nasaSignal', en)}: ${hero.observedValue === null ? 'N/D' : `${hero.observedValue} ${hero.unit}`}${hero.period ? ` (${hero.period.start}–${hero.period.end})` : ''}`, `- ${ui('evidenceCenter.rule', en)}: ${rule}`, `- ${ui('locationExplorer.source', en)}: ${hero.sourceUrl ?? 'N/D'}`];
  for (const item of hero.items) lines.push(`- ${ui('guidedDemo.hypothesis', en)} ${item.scenarioId} (${cropDisplayName(item.cropId, item.cropName, locale) || 'N/D'}): ${item.rangeC ? `${ui('timelineBands.documentedRange', en)} ${item.rangeC.min}–${item.rangeC.max} °C` : ui('exportSummary.noDocumentedRangeND', en)}`);
  if (hero.state !== 'unknown' && hero.unreadScenarioIds.length) lines.push(`- ${ui('exportSummary.noReadingNotCountedAsCompatible', en)}: ${hero.unreadScenarioIds.join(', ')}`);
  lines.push(`- ${ui('decisionHero.nextHumanCheck', en)}: ${next}`);
  return lines;
}

function soilLines(data: AnalysisResult, en: boolean): string[] {
  const soil = data.input.soilObservation;
  if (!soil) return [];
  const labels = { waterlogging: ui('soilObservationNote.standingWaterWaterlogging', en), compaction: ui('soilObservationNote.hardOrCompactedSoil', en), erosion: ui('exportSummary.erosion', en), dry_cracked: ui('soilObservationNote.veryDryOrCrackedSoil', en), salt_crust: ui('soilObservationNote.whitishOrSaltyCrust', en), discoloration: ui('soilObservationNote.stainsOrOddColor', en), other: ui('soilObservationNote.other', en) };
  return [`${ui('exportSummary.soilObservationReportedByTheProducer', en)}: ${soil.kinds.map((kind) => labels[kind]).join(', ')}${soil.note ? ` — "${soil.note}"` : ''} (${ui('exportSummary.declaredContextOnlyNotUsedIn2', en)})`];
}

function seasonLines(data: AnalysisResult, locale: Locale): string[] {
  const en = locale === 'en';
  const calendar = deriveRotationCalendar(data.nasaInsightByMonth);
  const balance = data.climate.waterBalanceByMonth ?? [];
  const lines = ['', `## ${ui('seasonPanel.climateWindowByMonth', en)}`, '', seasonCaveat(locale), ''];
  for (const insight of deriveSeasonInsights(calendar, balance, data.input.plantingMonth)) { const text = describeSeasonInsight(insight, locale); lines.push(`- **${text.title}.** ${text.detail}`); }
  if (calendar.length) {
    const head = Array.from({ length: 12 }, (_, index) => monthLabel(index + 1, locale));
    lines.push('', `### ${ui('exportSummary.thermalCalendarInsideDocumentedRangeOuts', en)}`, '', `| ${ui('guidedDemo.hypothesis', en)} | ${head.join(' | ')} |`, `|---|${head.map(() => '---').join('|')}|`);
    for (const row of calendar) lines.push(`| ${row.scenarioId} ${cropDisplayName(row.cropId, row.cropName, locale) || 'N/D'} | ${row.cells.map((cell) => cell.state === 'unknown' ? 'N/D' : `${cell.state === 'compatible' ? '✓' : '!'} ${cell.marginC}`).join(' | ')} |`);
  }
  if (balance.some((month) => month.balanceMedianMm !== null)) {
    lines.push('', `### ${ui('exportSummary.climateWaterBalanceMedianMmPrecipitation', en)}`, '', `| ${ui('monthlyChart.month', en)} | ${ui('seasonPanel.precipitation', en)} | ET0 | ${ui('exportSummary.balance', en)} |`, '|---|---|---|---|');
    for (const month of balance) lines.push(`| ${monthLabel(month.month, locale)} | ${month.precipMedianMm ?? 'N/D'} | ${month.et0MedianMm ?? 'N/D'} | ${month.balanceMedianMm ?? 'N/D'} |`);
  } else lines.push('', `${ui('exportSummary.climateWaterBalance', en)}: N/D`);
  const ndvi = data.climate.ndvi;
  if (ndvi) {
    const low = relativeLowVegetationMonths(ndvi.months);
    lines.push('', `${ui('exportSummary.modisNdviMonthlyMedian', en)}: ${ndvi.months.map((month) => `${monthLabel(month.month, locale)} ${month.medianNdvi ?? 'N/D'}`).join(', ')}${low.length ? ` — ${ui('exportSummary.relativeLowestMonths', en)}: ${low.map((month) => monthLabel(month, locale)).join(', ')}` : ''}`);
    if (ndvi.origin === 'municipal_artifact') lines.push(...ndviMunicipalCaveats(locale).map((line) => `- ${line}`), `- ${ndvi.period.start}–${ndvi.period.end}${ndvi.scope ? ` · ${ndvi.scope.municipality}/${ndvi.scope.uf} (IBGE ${ndvi.scope.ibgeCode})` : ''}`);
  } else lines.push('', `${ui('exportSummary.modisNdvi', en)}: N/D`);
  return lines;
}

function terrainLines(data: AnalysisResult, locale: Locale): string[] {
  const en = locale === 'en';
  const terrain = data.terrain;
  const erosivity = data.climate.erosivity;
  const lines = ['', `## ${ui('terrainPanel.reliefAndErosionContext', en)}`, ''];
  if (terrain?.status === 'available' && terrain.slopePct) {
    lines.push(`- ${ui('exportSummary.elevationNasaSrtm', en)}: ${terrain.elevationM ? `${terrain.elevationM.min}–${terrain.elevationM.max} m` : 'N/D'}`, `- ${ui('exportSummary.slopeMeanMax', en)}: ${terrain.slopePct.mean}% / ${terrain.slopePct.max}% (${terrain.mode === 'polygon' ? (ui('exportSummary.boundary', en)) : ui('exportSummary.localValueAroundThePointAbout', en)}; ${ui('exportSummary.grid', en)} ${terrain.gridSpacingM} m, ${terrain.sampledCells} ${ui('terrainPanel.cells', en)})`, `- ${ui('exportSummary.reliefHotspotsSlope', en, [HOTSPOT_MIN_SLOPE_PCT])}: ${terrain.hotspots.count} ${ui('terrainPanel.cells', en)} (${terrain.hotspots.sharePct}%)`, `- ${ui('terrainPanel.reliefClassesEmbrapa', en)}: ${RELIEF_CLASSES.map((item) => `${reliefLabel(item.id, locale)} ${terrain.classShares.find((entry) => entry.classId === item.id)?.sharePct ?? 0}%`).join('; ')}`);
  } else lines.push(`- ${ui('exportSummary.reliefNasaSrtm', en)}: N/D`);
  lines.push(`- ${ui('terrainPanel.rainfallErosivityArnoldusModifiedFournie', en)}: ${erosivity?.mfi !== null && erosivity?.mfi !== undefined && erosivity.classId ? `${erosivity.mfi} — ${erosivityLabel(erosivity.classId, locale)}` : 'N/D'}`, `- ${ui('exportSummary.soilLossRusle', en)}: N/D — ${ui('exportSummary.needsSoilErodibilityCoverManagementAnd', en)}`);
  return lines;
}

function sourceLines(data: AnalysisResult, locale: Locale): string[] {
  const en = locale === 'en';
  const lines = ['', `## ${ui('sourcesTab.sourceStatus', en)}`, ''];
  for (const source of buildSourceHealth(data)) {
    const parts = [sourceStateLabel(source.state, locale), source.origin, source.period, source.coveragePct === null ? null : `${source.coveragePct}%`, source.cache === 'verified_fixture' ? (ui('sourcesTab.verifiedCache', en)) : null, sourceGapLabel(source.gap, locale) ? `${ui('exportSummary.gap', en)}: ${sourceGapLabel(source.gap, locale)}` : null].filter(Boolean);
    lines.push(`- ${sourceTitle(source.id)}: ${parts.join(' · ')}`);
  }
  return lines;
}

export function buildAnalysisSummary(data: AnalysisResult, locale: Locale): string {
  const en = locale === 'en';
  const evidenceLevel = (level: string) => ({ climate_exploration: ui('evidenceCenter.climateExploration', en), regionally_contextualized: ui('evidenceCenter.regionalContext', en), locally_validated: ui('evidenceCenter.traceableLocalValidation', en) }[level] ?? level);
  const lines = [`# Plantaê — ${ui('exportSummary.exploratoryComparison', en)}`, '', `${ui('flow.location', en)}: ${data.input.location.latitude}, ${data.input.location.longitude}`, `${ui('exportSummary.exploratoryBoundary', en)}: ${boundaryText(data, en)}`, ...waterLines(data, en), ...soilLines(data, en), `${ui('exportSummary.plantingMonthClimateWindow', en)}: ${data.input.plantingMonth}`, `${ui('exportSummary.climateSource', en)}: ${data.climate.provenance?.source ?? 'N/D'} (${data.climate.provenance?.period.start ?? 'N/D'}–${data.climate.provenance?.period.end ?? 'N/D'})`, ...decisionLines(data, locale), ...seasonLines(data, locale), ...terrainLines(data, locale), ...sourceLines(data, locale), '', `## ${ui('exportSummary.scenarios', en)}`];
  for (const strategy of data.strategies) {
    lines.push('', `### ${strategy.id}. ${strategy.title}`, `${ui('exportSummary.primaryHypothesis', en)}: ${strategy.proposedCrop?.name ?? 'N/D'}`, `${ui('evidenceCenter.evidenceLevel', en)}: ${evidenceLevel(strategy.validationLevel)}`);
    for (const indicator of strategy.indicators) lines.push(`- ${indicator.label}: ${indicator.state} — ${indicator.detail}`);
    if (strategy.missingData.length) lines.push(`- ${ui('resultsDetails.missing', en)}: ${strategy.missingData.map((id) => missingLabel(id, locale)).join(', ')}`);
  }
  lines.push('', `## ${ui('exportSummary.limits', en)}`, ...data.evidenceManifest.guardrails.map((item) => `- ${item}`), '', data.disclaimer);
  return lines.join('\n');
}
