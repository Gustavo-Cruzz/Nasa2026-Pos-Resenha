'use client';

import { useMemo, type ReactNode } from 'react';
import Link from 'next/link';
import { Activity, ArrowRight, CalendarRange, CloudRain, CloudSun, Database, Droplets, Flag, Layers, Mountain, Repeat, Scale, Thermometer, TriangleAlert, Waves } from 'lucide-react';
import { MonthlyChart, type MonthPoint } from '@/components/atlas/monthly-chart';
import { BoundarySummary, waterKindLabel } from '@/components/boundary/boundary-summary';
import { BrazilContextNote } from '@/components/brazil-context-note';
import { CropSprite } from '@/components/crops/crop-sprite';
import { EvidenceCenterTrigger } from '@/components/evidence/evidence-center';
import { useLocale } from '@/components/locale-provider';
import { ClimatePanel } from '@/components/results/climate-panel';
import { ClimateRiskLab } from '@/components/results/climate-risk-lab';
import { DataQualityPanel } from '@/components/results/data-quality-panel';
import { DecisionCards } from '@/components/results/decision-cards';
import { DecisionHero } from '@/components/results/decision-hero';
import { NasaInsightPanel } from '@/components/results/nasa-insight-panel';
import { RegionalSoilPanel } from '@/components/results/regional-soil-panel';
import { ScenarioComparisonTable } from '@/components/results/scenario-comparison-table';
import { SeasonPanel } from '@/components/results/season-panel';
import { SoilHealthComparison } from '@/components/results/soil-health-comparison';
import { SoilObservationNote } from '@/components/results/soil-observation-note';
import { TerrainPanel } from '@/components/results/terrain-panel';
import { CroppingSystemsSummary, DecisionSummary, RegionalContextDetails, StrategyCards } from '@/components/results/results-details';
import { KpiTile, Meter, MonthStrip, RangeGauge, StackedBar, TechDetails, WaterVisual, MONTH_NAMES } from '@/components/results/visuals';
import type { BlockId } from '@/components/results/block-comments';
import { Chip, type Tone } from '@/components/results2/drawer';
import type { BlockComment } from '@/components/results3/joao-guide';
import { deriveDecisionHero } from '@/lib/engine/decision-hero';
import type { AnalysisResult, Rotation } from '@/lib/engine/types';
import type { Locale } from '@/lib/i18n';
import { cropDisplayName, scenarioDisplayTitle } from '@/lib/presentation';
import { buildSourceHealth, sourceGapLabel, sourceStateLabel, sourceTitle } from '@/lib/source-health';
import { HOTSPOT_MIN_SLOPE_PCT } from '@/lib/terrain/terrain';
import { ui } from '@/lib/ui-text';

export type Block = { id: BlockId; title: string; takeaway: string; status: string; tone: Tone; icon: ReactNode; body: ReactNode; comment: BlockComment };

const fmt = (value: number | null | undefined, locale: Locale, unit = '', digits = 1) => value === null || value === undefined ? 'N/D' : `${new Intl.NumberFormat((locale === 'en' ? 'en-US' : 'pt-BR'), { maximumFractionDigits: digits }).format(value)}${unit}`;
const observationLabels = (locale: Locale): Record<string, string> => ({ waterlogging: ui('resultsBlocks.standingWater', locale === 'en'), compaction: ui('resultsBlocks.compactedSoil', locale === 'en'), erosion: ui('exportSummary.erosion', locale === 'en'), dry_cracked: ui('resultsBlocks.dryCrackedSoil', locale === 'en'), salt_crust: ui('resultsBlocks.saltCrust', locale === 'en'), discoloration: ui('resultsBlocks.colourChange', locale === 'en'), other: ui('resultsBlocks.otherObservation', locale === 'en') });

function scenarioTone(strategy: Rotation): Tone { return strategy.unavailable || strategy.indicators.some((item) => item.state === 'attention') ? 'attention' : strategy.indicators.every((item) => item.state === 'unknown') ? 'info' : 'ok'; }
function scenarioStatus(strategy: Rotation, en: boolean): string { return strategy.unavailable ? (ui('resultsBlocks.unavailable', en)) : strategy.indicators.some((item) => item.state === 'attention') ? (ui('resultsBlocks.needsAttention', en)) : strategy.indicators.some((item) => item.state === 'compatible' || item.state === 'yes') ? (ui('resultsBlocks.hasEvidence', en)) : (ui('resultsBlocks.partialData', en)); }

export function buildBlocks(data: AnalysisResult, comments: Record<BlockId, BlockComment>, locale: Locale): Block[] {
  const en = locale === 'en';
  const names = MONTH_NAMES[locale];
  const hero = deriveDecisionHero(data);
  const balance = Array.from({ length: 12 }, (_, index) => data.climate.waterBalanceByMonth?.find((item) => item.month === index + 1)?.balanceMedianMm ?? null);
  const knownBalance = balance.filter((value): value is number => value !== null);
  const below = knownBalance.filter((value) => value < 0).length;
  const rainy = data.climate.seasonality?.rainySeason ?? null;
  const points: MonthPoint[] = Array.from({ length: 12 }, (_, index) => ({ month: index + 1, rainMm: data.climate.historicalPrecipitationByMonth?.find((item) => item.month === index + 1)?.medianTotalMm ?? null, tempC: data.climate.monthly?.find((item) => item.month === index + 1)?.tmeanMedianC ?? null }));
  const available = data.climate.status === 'available';
  const terrain = data.terrain?.status === 'available' ? data.terrain : null;
  const health = buildSourceHealth(data);
  const healthOk = health.filter((item) => item.state === 'available' || item.state === 'cache_verified').length;
  const heroTone: Tone = hero.state === 'attention' ? 'attention' : hero.state === 'compatible' ? 'ok' : 'info';
  const heroLabel = hero.state === 'attention' ? (ui('pipelineDiagram.attention', en)) : hero.state === 'compatible' ? (ui('pipelineDiagram.compatible', en)) : 'N/D';
  const latest = data.input.history.at(-1);
  const state = (status: string, tone: Tone) => ({ status, tone });
  const soilAvailable = data.soilContext?.status === 'available';
  return [
    { id: 'glance', title: ui('resultsBlocks.decisionAtAGlance', en), takeaway: ui('resultsBlocks.theNasaTemperatureForThePlanting', en), ...state(heroLabel, heroTone), icon: <Activity size={24} />, comment: comments.glance, body: <Glance data={data} /> },
    { id: 'scenarios', title: ui('resultsBlocks.scenariosABAndC', en), takeaway: ui('resultsBlocks.threeHypothesesToCompareNotA', en), ...state(ui('resultsBlocks.3Scenarios', en), 'info'), icon: <Database size={24} />, comment: comments.scenarios, body: <Scenarios data={data} /> },
    { id: 'climate', title: ui('resultsBlocks.rainAndTemperature', en), takeaway: available ? (ui('resultsBlocks.monthlyNasaPowerHistory2011To', en)) : (ui('resultsBlocks.historicalClimateUnavailable', en)), ...state(available ? (ui('resultsBlocks.available', en)) : 'N/D', available ? 'ok' : 'attention'), icon: <CloudSun size={24} />, comment: comments.climate, body: (
      <>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <KpiTile icon={<CloudRain size={14} />} label={ui('resultsBlocks.rainPlantingMonth', en)} sub={names[data.input.plantingMonth - 1]} tone={data.climate.plantingMonthPrecipitation?.medianTotalMm == null ? 'info' : 'ok'} unit="mm" value={fmt(data.climate.plantingMonthPrecipitation?.medianTotalMm, locale, '', 0)} />
          <KpiTile icon={<Thermometer size={14} />} label={ui('resultsBlocks.temperaturePlantingMonth', en)} sub={ui('resultsBlocks.dailyMeanMedian', en)} tone={points[data.input.plantingMonth - 1].tempC === null ? 'info' : 'ok'} unit="°C" value={fmt(points[data.input.plantingMonth - 1].tempC, locale)} />
          <KpiTile icon={<Waves size={14} />} label={ui('resultsBlocks.wettestMonth', en)} sub={extreme(points.map((p) => p.rainMm), 'max', 'mm')} tone="ok" value={extremeName(points.map((p) => p.rainMm), 'max', names)} />
          <KpiTile icon={<Thermometer size={14} />} label={ui('locationExplorer.warmestMonth', en)} sub={extreme(points.map((p) => p.tempC), 'max', '°C')} tone="ok" value={extremeName(points.map((p) => p.tempC), 'max', names)} />
        </div>
        <div className="mt-5"><MonthlyChart currentMonth={data.input.plantingMonth} history={ui('resultsBlocks.median20112025', en)} points={points} /></div>
        <TechDetails technical={false} title={ui('resultsBlocks.climateAndRegionalTechnicalDetails', en)}><RegionalContextDetails data={data} /><ClimatePanel climate={data.climate} plantingMonth={data.input.plantingMonth} /></TechDetails>
        <TechDetails title={ui('resultsBlocks.climateRiskLabForecastAndDry', en)}><ClimateRiskLab location={data.input.location} /></TechDetails>
      </>
    ) },
    { id: 'water', title: ui('resultsBlocks.rainMinusEt', en), takeaway: ui('resultsBlocks.barsShowAMonthlyClimateIndicator', en), ...state(knownBalance.length ? (ui('resultsBlocks.ofMonthsBelow', en, [below, knownBalance.length])) : 'N/D', knownBalance.length ? 'info' : 'attention'), icon: <Droplets size={24} />, comment: comments.water, body: knownBalance.length ? (
      <>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <KpiTile fill={below / knownBalance.length} icon={<Scale size={14} />} label={ui('resultsBlocks.monthsWithEtAboveRain', en)} sub={ui('resultsBlocks.ofCalculated', en, [knownBalance.length])} tone={below ? 'attention' : 'ok'} value={`${below}`} />
          <KpiTile icon={<Droplets size={14} />} label={ui('resultsBlocks.largestSurplus', en)} sub={extremeBalance(balance, 'max', names)} tone="ok" unit="mm" value={fmt(Math.max(...knownBalance), locale, '', 0)} />
          <KpiTile icon={<Droplets size={14} />} label={ui('resultsBlocks.largestShortfall', en)} sub={extremeBalance(balance, 'min', names)} tone="attention" unit="mm" value={fmt(Math.min(...knownBalance), locale, '', 0)} />
        </div>
        <div className="mt-5"><WaterVisual balance={balance} /></div>
        <p className="mt-3 rounded-lg bg-slate-950/50 p-3 text-xs text-slate-300">{ui('resultsBlocks.etIsFao56ReferenceEvapotranspiration', en)}</p>
        <TechDetails title={ui('resultsBlocks.tableOfMonthlyValues', en)}><div className="overflow-x-auto"><table className="w-full min-w-[28rem] text-left text-xs"><caption className="sr-only">{ui('resultsBlocks.monthlyMedianRainReferenceEt0And', en)}</caption><thead><tr className="text-slate-400"><th className="p-1.5" scope="col">{ui('monthlyChart.month', en)}</th><th className="p-1.5" scope="col">{ui('resultsBlocks.rainMm', en)}</th><th className="p-1.5" scope="col">ET₀ (mm)</th><th className="p-1.5" scope="col">{ui('resultsBlocks.rainEtMm', en)}</th></tr></thead><tbody>{Array.from({ length: 12 }, (_, index) => { const item = data.climate.waterBalanceByMonth?.find((entry) => entry.month === index + 1); return <tr className="border-t border-slate-800" key={index}><th className="p-1.5 font-semibold" scope="row">{names[index]}</th><td className="p-1.5">{fmt(item?.precipMedianMm, locale)}</td><td className="p-1.5">{fmt(item?.et0MedianMm, locale)}</td><td className="p-1.5">{fmt(item?.balanceMedianMm, locale)}</td></tr>; })}</tbody></table></div></TechDetails>
      </>
    ) : <Unavailable /> },
    { id: 'calendar', title: ui('resultsBlocks.seasonAndCalendar', en), takeaway: ui('resultsBlocks.whichMonthsTheHistoryShowsAs', en), ...state(rainy ? `${names[rainy.startMonth - 1]}–${names[rainy.endMonth - 1]}` : 'N/D', rainy ? 'ok' : 'info'), icon: <CalendarRange size={24} />, comment: comments.calendar, body: (
      <>
        <MonthStrip ariaLabel={ui('resultsBlocks.rainySeasonByMonth', en)} cells={Array.from({ length: 12 }, (_, index) => ({ state: !rainy ? 'nd' : rainy.months.includes(index + 1) ? 'on' : 'off' }))} ndLabel={ui('resultsBlocks.notIdentifiedND', en)} offLabel={ui('resultsBlocks.outsideTheRainySeason', en)} onLabel={ui('resultsBlocks.rainySeason', en)} ring={data.input.plantingMonth} />
        <p className="mt-3 text-xs text-slate-400">{ui('resultsBlocks.rainySeasonTheLongestRunOf', en)}</p>
        <TechDetails title={ui('resultsBlocks.climateWindowByMonthVegetationAnd', en)}><SeasonPanel data={data} /><NasaInsightPanel initialMonth={data.input.plantingMonth} insights={data.nasaInsightByMonth} /></TechDetails>
      </>
    ) },
    { id: 'soil', title: ui('resultsBlocks.soilContext', en), takeaway: data.input.soil ? (ui('resultsBlocks.valuesReportedByTheProducer', en)) : (ui('resultsBlocks.regionalEstimateNotASoilTest', en)), ...state(soilAvailable ? (ui('resultsBlocks.available', en)) : (ui('resultsBlocks.partial', en)), data.input.soilObservation ? 'attention' : 'info'), icon: <Layers size={24} />, comment: comments.soil, body: (
      <>
        <SoilVisual data={data} />
        {data.input.soilObservation ? <SoilObservationNote observation={data.input.soilObservation} /> : null}
        <TechDetails title={ui('resultsBlocks.soilContextInDetailAndSoil', en)}><RegionalSoilPanel context={data.soilContext} /><SoilHealthComparison strategies={data.strategies} /></TechDetails>
      </>
    ) },
    { id: 'terrain', title: ui('resultsBlocks.reliefAndBoundary', en), takeaway: terrain ? (ui('resultsBlocks.slopeDerivedFromNasaSrtmSamples', en)) : (ui('resultsBlocks.reliefUnavailable', en)), ...state(terrain ? `${fmt(terrain.slopePct?.mean, locale, '%')} ${ui('resultsBlocks.mean', en)}` : 'N/D', terrain && terrain.hotspots.sharePct > 0 ? 'attention' : 'info'), icon: <Mountain size={24} />, comment: comments.terrain, body: (
      <>
        {terrain ? <TerrainVisual data={data} /> : <Unavailable />}
        {data.input.fieldBoundary ? <div className="mt-5"><h3 className="mb-2 font-bold">{ui('resultsBlocks.boundaryInTheAnalysis', en)}</h3><BoundarySummary boundary={data.input.fieldBoundary} waterPoint={data.input.waterPoint} /></div> : data.input.waterPoint ? <p className="mt-5 text-sm text-slate-300"><b>{ui('boundarySummary.waterPointDeclaredByTheProducer', en)}:</b> {waterKindLabel(data.input.waterPoint.kind, en)}{data.input.waterPoint.label ? ` — ${data.input.waterPoint.label}` : ''}. {ui('resultsBlocks.declaredContextOnly', en)}</p> : null}
        <TechDetails title={ui('resultsBlocks.reliefClassesErosivityAndSources', en)}><TerrainPanel data={data} /></TechDetails>
      </>
    ) },
    { id: 'rotation', title: ui('resultsBlocks.rotationAndCroppingSystems', en), takeaway: ui('resultsBlocks.whatYouGrewAndTheHypotheses', en), ...state(ui('resultsBlocks.recordS', en, [data.input.history.length]), 'info'), icon: <Repeat size={24} />, comment: comments.rotation, body: (
      <>
        <RotationVisual data={data} latestCrop={latest ? cropDisplayName(latest.cropId, latest.otherLabel, locale) : 'N/D'} />
        <TechDetails title={ui('resultsBlocks.declaredCroppingSystems', en)}><CroppingSystemsSummary data={data} />{data.strategies[0]?.croppingSystems?.length ? null : <p className="mt-3 text-sm text-slate-300">{ui('resultsBlocks.noCroppingSystemWasDeclared', en)}</p>}</TechDetails>
        <TechDetails title={ui('resultsBlocks.perScenarioDetailValidationLevelSequence', en)}><StrategyCards data={data} /></TechDetails>
      </>
    ) },
    { id: 'quality', title: ui('resultsBlocks.dataQualityAndSources', en), takeaway: ui('resultsBlocks.whereEachPieceOfDataCame', en), ...state(`${healthOk}/${health.length} ${ui('evidenceCenter.sources', en)}`, healthOk === health.length ? 'ok' : 'attention'), icon: <Flag size={24} />, comment: comments.quality, body: (
      <>
        <SourcesVisual data={data} />
        <div className="mt-5"><BrazilContextNote context={data.regionalContext} /></div>
        {data.evidenceManifest ? <div className="mt-4"><EvidenceCenterTrigger manifest={data.evidenceManifest} /></div> : null}
        <TechDetails title={ui('dataQualityPanel.dataStatusAndDerivations', en)}><DataQualityPanel records={data.dataQuality} /></TechDetails>
      </>
    ) },
    { id: 'next', title: ui('resultsBlocks.nextSteps', en), takeaway: ui('resultsBlocks.whatWeKnowWhatIsMissing', en), ...state(ui('resultsBlocks.review', en), 'info'), icon: <ArrowRight size={24} />, comment: comments.next, body: (
      <>
        <DecisionSummary data={data} />
        <div className="mt-4 flex flex-wrap gap-3"><Link className="rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-semibold" href="/methodology">{ui('resultsBlocks.seeTheMethodology', en)}</Link></div>
      </>
    ) },
  ];
}

function extreme(values: Array<number | null>, kind: 'max' | 'min', unit: string): string | undefined {
  const known = values.flatMap((value, index) => value === null ? [] : [{ value, index }]);
  if (!known.length) return undefined;
  const best = known.reduce((a, b) => (kind === 'max' ? b.value > a.value : b.value < a.value) ? b : a);
  return `${Math.round(best.value * 10) / 10} ${unit}`;
}
function extremeName(values: Array<number | null>, kind: 'max' | 'min', names: readonly string[]): string {
  const known = values.flatMap((value, index) => value === null ? [] : [{ value, index }]);
  if (!known.length) return 'N/D';
  return names[known.reduce((a, b) => (kind === 'max' ? b.value > a.value : b.value < a.value) ? b : a).index];
}
function extremeBalance(balance: Array<number | null>, kind: 'max' | 'min', names: readonly string[]): string { return extremeName(balance, kind, names); }

function Unavailable() { const en = useLocale().locale === 'en'; return <p className="flex items-center gap-2 rounded-lg bg-slate-950/50 p-4 text-sm text-slate-400"><TriangleAlert aria-hidden="true" className="shrink-0 text-slate-500" size={16} />{ui('resultsBlocks.dataNotAvailableNoEstimateWas', en)}</p>; }

function Glance({ data }: { data: AnalysisResult }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const hero = useMemo(() => deriveDecisionHero(data), [data]);
  const names = MONTH_NAMES[locale];
  const balance = (data.climate.waterBalanceByMonth ?? []).map((item) => item.balanceMedianMm).filter((value): value is number => value !== null);
  const inside = hero.items.filter((item) => item.state === 'compatible').length;
  const tone: Tone = hero.state === 'attention' ? 'attention' : hero.state === 'compatible' ? 'ok' : 'info';
  return <>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <KpiTile icon={<CalendarRange size={14} />} label={ui('registrationSummary.plantingMonth', en)} sub={ui('resultsBlocks.readingMonth', en)} value={names[hero.month - 1]} />
      <KpiTile icon={<Thermometer size={14} />} label={ui('decisionHero.nasaSignal', en)} sub={hero.period ? `${hero.period.start}–${hero.period.end}` : undefined} tone={hero.observedValue === null ? 'info' : 'ok'} unit={hero.unit ?? ''} value={fmt(hero.observedValue, locale)} />
      <KpiTile fill={hero.items.length ? inside / hero.items.length : null} icon={<Activity size={14} />} label={ui('resultsBlocks.insideDocumentedRange', en)} sub={ui('resultsBlocks.ofScenarioCrops', en, [hero.items.length])} tone={tone} value={hero.items.length ? `${inside}` : 'N/D'} />
      <KpiTile fill={balance.length ? balance.filter((value) => value < 0).length / balance.length : null} icon={<Droplets size={14} />} label={ui('resultsBlocks.monthsWithEtAboveRain', en)} sub={balance.length ? (ui('resultsBlocks.ofCalculated', en, [balance.length])) : undefined} tone={balance.some((value) => value < 0) ? 'attention' : 'info'} value={balance.length ? `${balance.filter((value) => value < 0).length}` : 'N/D'} />
    </div>
    {hero.items.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{hero.items.map((item) => { const name = cropDisplayName(item.cropId, item.cropName, locale) || 'N/D'; return <RangeGauge key={item.scenarioId} label={`${item.scenarioId} · ${name}`} range={item.rangeC} sprite={item.cropId ? <CropSprite cropId={item.cropId} name={name} size={28} /> : undefined} unit="°C" value={item.evaluatedMonth !== undefined ? item.observedValueC : hero.observedValue} />; })}</div> : null}
    <DecisionHero data={data} />
  </>;
}

function Scenarios({ data }: { data: AnalysisResult }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  return <>
    <ul className="grid gap-3 sm:grid-cols-3">{data.strategies.map((strategy) => {
      const name = cropDisplayName(strategy.proposedCrop?.cropId, strategy.proposedCrop?.name, locale);
      const good = strategy.indicators.filter((item) => item.state === 'compatible' || item.state === 'yes' || item.state === 'observed').length;
      const attention = strategy.indicators.filter((item) => item.state === 'attention').length;
      const unknown = strategy.indicators.length - good - attention;
      return <li className="rounded-xl border border-slate-700 bg-slate-950/40 p-3" key={strategy.id}>
        <div className="flex items-center justify-between gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-800 text-lg font-extrabold text-lime-200">{strategy.id}</span><Chip tone={scenarioTone(strategy)}>{scenarioStatus(strategy, en)}</Chip></div>
        <div className="mt-3 flex items-center gap-3">{strategy.proposedCrop ? <CropSprite cropId={strategy.proposedCrop.cropId} name={name} size={56} /> : null}<div className="min-w-0"><p className="font-bold leading-tight">{strategy.proposedCrop ? name : (ui('resultsBlocks.noCropDefined', en))}</p><p className="mt-0.5 text-xs text-slate-400">{scenarioDisplayTitle(strategy, locale)}</p></div></div>
        <div aria-label={ui('resultsBlocks.compatibleOrPresentAttentionUnknownIndic', en, [good, attention, unknown])} className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-slate-800" role="img">{[[good, 'bg-cyan-300'], [attention, 'bg-amber-300'], [unknown, 'bg-slate-500']].map(([count, cls]) => Number(count) > 0 ? <span className={`h-full ${cls}`} key={cls as string} style={{ width: `${(Number(count) / Math.max(1, strategy.indicators.length)) * 100}%` }} /> : null)}</div>
        <p className="mt-1.5 text-xs text-slate-300"><span className="text-cyan-200">{good}</span> · <span className="text-amber-200">{attention}</span> · <span className="text-slate-400">{unknown}</span> · {strategy.missingData.length} {ui('resultsBlocks.gapS', en)}</p>
      </li>;
    })}</ul>
    <p className="mt-2 text-xs text-slate-400"><i aria-hidden="true" className="mr-1 inline-block h-2 w-2 rounded-sm bg-cyan-300 align-middle" />{ui('resultsBlocks.compatibleOrPresent', en)} <i aria-hidden="true" className="ml-3 mr-1 inline-block h-2 w-2 rounded-sm bg-amber-300 align-middle" />{ui('resultsBlocks.attention', en)} <i aria-hidden="true" className="ml-3 mr-1 inline-block h-2 w-2 rounded-sm bg-slate-500 align-middle" />{ui('resultsBlocks.unknown', en)}</p>
    <DecisionCards data={data} />
    <ScenarioComparisonTable data={data} />
  </>;
}

function SoilVisual({ data }: { data: AnalysisResult }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const staticSoil = data.soilContext?.staticProfile.status === 'available' ? data.soilContext.staticProfile.attributes : null;
  const farmer = Boolean(data.input.soil);
  const ph = data.input.soil?.ph ?? staticSoil?.phh2o.value ?? null;
  const carbon = data.input.soil?.organicCarbonGKg ?? staticSoil?.soc.value ?? null;
  const sand = data.input.soil?.sandPct ?? staticSoil?.sand.value ?? null;
  const silt = data.input.soil?.siltPct ?? staticSoil?.silt.value ?? null;
  const clay = data.input.soil?.clayPct ?? staticSoil?.clay.value ?? null;
  const texture = [{ label: ui('farmTimeline.sand', en), value: sand, tone: 'sand' as const }, { label: ui('farmTimeline.silt', en), value: silt, tone: 'silt' as const }, { label: ui('farmTimeline.clay', en), value: clay, tone: 'clay' as const }].filter((item): item is { label: string; value: number; tone: 'sand' | 'silt' | 'clay' } => item.value !== null);
  const observations = observationLabels(locale);
  return <div className="grid gap-5 lg:grid-cols-2">
    <div className="grid gap-4">
      <p className="text-xs text-slate-400"><Chip tone="info">{farmer ? (ui('resultsBlocks.reportedByTheProducer', en)) : (ui('resultsBlocks.regionalEstimate', en))}</Chip></p>
      <Meter display={fmt(ph, locale)} domain={[3.5, 9]} label={ui('resultsBlocks.phInWater', en)} ticks={[4, 5, 6, 7, 8, 9]} value={ph} zones={[{ from: 3.5, to: 7, className: 'bg-slate-600', label: ui('resultsBlocks.acidic7', en) }, { from: 7, to: 9, className: 'bg-slate-400', label: ui('resultsBlocks.alkaline7', en) }]} />
    </div>
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3"><KpiTile label={ui('resultsBlocks.organicCarbon', en)} tone={carbon === null ? 'info' : 'ok'} unit="g/kg" value={fmt(carbon, locale)} /><KpiTile label={ui('resultsBlocks.soilTexture', en)} sub={texture.length ? undefined : (ui('climateRiskLab.notAvailable', en))} value={texture.length ? `${texture.length}/3` : 'N/D'} /></div>
      {texture.length ? <StackedBar ariaLabel={ui('resultsBlocks.soilTexture2', en)} segments={texture} unit="%" /> : null}
    </div>
    {data.input.soilObservation ? <p className="text-sm text-amber-100 lg:col-span-2"><b>{ui('resultsBlocks.producerReport', en)}:</b> {data.input.soilObservation.kinds.map((item) => observations[item] ?? item).join(', ')}.</p> : null}
  </div>;
}

function TerrainVisual({ data }: { data: AnalysisResult }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const terrain = data.terrain;
  if (!terrain || terrain.status !== 'available' || !terrain.slopePct) return <Unavailable />;
  const top = Math.max(30, Math.ceil(terrain.slopePct.max / 5) * 5);
  return <>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <KpiTile icon={<Mountain size={14} />} label={ui('resultsBlocks.meanSlope', en)} tone="ok" unit="%" value={fmt(terrain.slopePct.mean, locale)} />
      <KpiTile icon={<Mountain size={14} />} label={ui('resultsBlocks.maximumSlope', en)} tone="ok" unit="%" value={fmt(terrain.slopePct.max, locale)} />
      <KpiTile fill={terrain.hotspots.sharePct / 100} icon={<TriangleAlert size={14} />} label={ui('resultsBlocks.samples', en, [terrain.hotspots.minSlopePct])} tone={terrain.hotspots.sharePct > 0 ? 'attention' : 'ok'} unit="%" value={fmt(terrain.hotspots.sharePct, locale)} />
      <KpiTile icon={<Layers size={14} />} label={ui('resultsBlocks.elevationRange', en)} sub={terrain.elevationM ? `${fmt(terrain.elevationM.min, locale, '', 0)}–${fmt(terrain.elevationM.max, locale, '', 0)} m` : undefined} unit="m" value={fmt(terrain.elevationM?.mean, locale, '', 0)} />
    </div>
    <div className="mt-5"><Meter display={`${fmt(terrain.slopePct.mean, locale)}% ${ui('resultsBlocks.mean', en)}`} domain={[0, top]} label={ui('resultsBlocks.meanSlopeOnTheSampledGrid', en)} ticks={[0, Math.round(top / 2), top]} value={terrain.slopePct.mean} zones={[{ from: 0, to: HOTSPOT_MIN_SLOPE_PCT, className: 'bg-slate-600', label: ui('resultsBlocks.below', en, [HOTSPOT_MIN_SLOPE_PCT]) }, { from: HOTSPOT_MIN_SLOPE_PCT, to: top, className: 'bg-amber-300/70', label: ui('resultsBlocks.orMoreSteeper', en, [HOTSPOT_MIN_SLOPE_PCT]) }]} /></div>
  </>;
}

function RotationVisual({ data, latestCrop }: { data: AnalysisResult; latestCrop: string }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const history = data.input.history;
  const labels = { en: { highlights: 'Highlighted priorities', before: 'You grew', after: 'Hypotheses', assumed: 'Assumed continuation — confirm it', last: 'Last crop' }, 'pt-BR': { highlights: 'Prioridades em destaque', before: 'Você cultivou', after: 'Hipóteses', assumed: 'Continuação presumida — confirmar', last: 'Último cultivo' } }[locale];
  const priorityLabels: Record<string, string> = { root_zone_wetness: ui('resultsBlocks.rootZoneWaterContext', en), cover_potential: ui('resultsBlocks.coverPotential', en), functional_diversity: ui('resultsBlocks.functionalDiversity', en) };
  return <>
    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{labels.before}</p>
    <ol className="mt-2 flex gap-2 overflow-x-auto pb-1">{history.map((item) => { const name = cropDisplayName(item.cropId, item.otherLabel, locale); return <li className="flex min-w-[6.5rem] flex-col items-center rounded-xl border border-slate-700 bg-slate-950/40 p-2.5 text-center" key={`${item.startYearMonth}-${item.endYearMonth}`}><CropSprite cropId={item.cropId ?? 'unknown'} name={name} size={44} /><b className="mt-1 text-sm">{name}</b><span className="text-[11px] text-slate-400">{item.startYearMonth} → {item.endYearMonth}</span></li>; })}
      <li aria-hidden="true" className="grid shrink-0 place-items-center text-slate-500"><ArrowRight size={22} /></li></ol>
    <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-400">{labels.after}</p>
    <ol className="mt-2 grid gap-2 sm:grid-cols-3">{data.strategies.map((strategy) => { const name = cropDisplayName(strategy.proposedCrop?.cropId, strategy.proposedCrop?.name, locale); return <li className="flex items-center gap-3 rounded-xl border border-cyan-300/30 bg-slate-950/40 p-2.5" key={strategy.id}>{strategy.proposedCrop ? <CropSprite cropId={strategy.proposedCrop.cropId} name={name} size={44} /> : <span aria-hidden="true" className="grid h-11 w-11 place-items-center text-slate-500">–</span>}<div className="min-w-0 text-sm"><b>{strategy.id} · {strategy.proposedCrop ? name : 'N/D'}</b><span className="block text-xs text-slate-400">{strategy.baselineAssumed ? labels.assumed : scenarioDisplayTitle(strategy, locale)}</span></div></li>; })}</ol>
    <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-300"><b>{labels.highlights}:</b>{data.priorityHighlights.length ? data.priorityHighlights.map((id) => <Chip key={id} tone="info">{priorityLabels[id] ?? id}</Chip>) : 'N/D'}<span className="sr-only">{labels.last}: {latestCrop}</span></p>
  </>;
}

function SourcesVisual({ data }: { data: AnalysisResult }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const health = buildSourceHealth(data);
  const count = (...states: Array<(typeof health)[number]['state']>) => health.filter((item) => states.includes(item.state)).length;
  const mark = { available: 'border-cyan-300/60', cache_verified: 'border-cyan-300/60', partial: 'border-amber-300/60', nd: 'border-slate-600' } as const;
  return <>
    <StackedBar ariaLabel={ui('resultsBlocks.dataSourcesByState', en)} segments={[{ label: ui('resultsBlocks.available2', en), value: count('available', 'cache_verified'), tone: 'cyan' }, { label: ui('evidenceCenter.partial', en), value: count('partial'), tone: 'amber' }, { label: 'N/D', value: count('nd'), tone: 'slate' }]} />
    <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{health.map((item) => <li className={`rounded-lg border bg-slate-950/40 p-2.5 text-xs ${mark[item.state]}`} key={item.id}>
      <p className="font-bold text-slate-100">{sourceTitle(item.id)}</p><p className="text-slate-300">{sourceStateLabel(item.state, locale)}</p>
      {item.coveragePct !== null ? <div className="mt-1.5"><div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-cyan-300" style={{ width: `${Math.min(100, item.coveragePct)}%` }} /></div><p className="mt-1 text-slate-400">{ui('resultsBlocks.coverage', en)} {fmt(item.coveragePct, locale, '%', 0)}</p></div> : null}
      {item.period ? <p className="mt-1 font-mono text-[11px] text-slate-400">{item.period}</p> : null}
      {item.gap ? <p className="mt-1 text-amber-100">{sourceGapLabel(item.gap, locale)}</p> : null}
    </li>)}</ul>
  </>;
}
