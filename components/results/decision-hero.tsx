'use client';

import { useMemo } from 'react';
import { CheckCircle2, CircleHelp, TriangleAlert, ExternalLink } from 'lucide-react';
import type { AnalysisResult } from '@/lib/engine/types';
import { deriveDecisionHero, type HeroState, type NextCheck } from '@/lib/engine/decision-hero';
import { buildSourceHealth, sourceStateLabel, sourceTitle, summarizeSourceStates, type SourceState } from '@/lib/source-health';
import { StatusCharacter } from '@/components/pixel/status-character';
import { useLocale } from '@/components/locale-provider';
import { cropDisplayName } from '@/lib/presentation';
import { deriveRotationCalendar, deriveSeasonInsights, describeSeasonInsight } from '@/lib/engine/season';
import { ui } from '@/lib/ui-text';

const months = { 'pt-BR': ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] } as const;
// Cyan = observed data within a documented range (never a green "approval" seal); amber = attention or limited evidence.
const tone: Record<HeroState, string> = { attention: 'border-amber-300 bg-amber-950/40', compatible: 'border-cyan-300/70 bg-cyan-500/10', unknown: 'border-amber-300/50 bg-amber-950/20' };
const chipTone: Record<SourceState, string> = { available: 'border-cyan-300/60', cache_verified: 'border-cyan-300/60', partial: 'border-amber-300/60', nd: 'border-slate-500' };
const chipMark: Record<SourceState, string> = { available: '●', cache_verified: '◆', partial: '◐', nd: '○' };

export function DecisionHero({ data }: { data: AnalysisResult }) {
  const { locale, copy } = useLocale();
  const en = locale === 'en';
  const hero = useMemo(() => deriveDecisionHero(data), [data]);
  const health = useMemo(() => buildSourceHealth(data), [data]);
  const highlights = useMemo(() => deriveSeasonInsights(deriveRotationCalendar(data.nasaInsightByMonth), data.climate.waterBalanceByMonth ?? [], data.input.plantingMonth).filter((insight) => insight.kind !== 'no_reading'), [data]);
  const month = months[locale][hero.month - 1];
  const name = (item: (typeof hero.items)[number]) => cropDisplayName(item.cropId, item.cropName, locale) || 'N/D';
  const state = { attention: ui('pipelineDiagram.attention', en), compatible: ui('pipelineDiagram.compatible', en), unknown: ui('decisionHero.nDLimitedEvidence', en) }[hero.state];
  const Icon = hero.state === 'attention' ? TriangleAlert : hero.state === 'compatible' ? CheckCircle2 : CircleHelp;
  const headline = hero.state === 'attention'
    ? ui('decisionHero.attention', en, [month, hero.items.map((item) => `${name(item)} (scenario ${item.scenarioId})`).join(' · '), hero.items.length > 1 ? 'need' : 'needs', hero.items.map((item) => `${name(item)} (cenário ${item.scenarioId})`).join(' · '), hero.items.length > 1 ? 'ficam' : 'fica'])
    : hero.state === 'compatible'
      ? ui('decisionHero.theNasaSignalIsInsideThe', en, [month])
      : ui('decisionHero.noReadingToCompare', en, [month]);
  const unreadNote = hero.state !== 'unknown' && hero.unreadScenarioIds.length ? (ui('decisionHero.scenarioNDNoDocumentedRange', en, [hero.unreadScenarioIds.join('/')])) : null;
  const unknownWhy = hero.state === 'unknown' ? `${copy.insufficientEvidence} ` + (data.climate.status !== 'available' ? (ui('decisionHero.nasaHistoricalClimateIsUnavailableFor', en)) : ui('decisionHero.noDocumentedThermalRangeForThe', en)) : null;
  const next: Record<NextCheck, string> = { confirm_baseline: ui('decisionHero.confirmTheBaselineThenAskA', en), review_with_technician: ui('decisionHero.askALocalAgronomistOrTechnician', en), provide_data: ui('decisionHero.addTheMissingDataOrTry', en) };
  const rule = ui('decisionHero.nasaPowerMedianTemperatureVsThe', en);
  return <section aria-labelledby="decision-hero-heading" className={`mt-5 rounded-xl border-2 p-5 ${tone[hero.state]}`} data-hero-state={hero.state}>
    <div className="flex items-start gap-4">
      <StatusCharacter locale={locale} state={hero.state} />
      <div className="min-w-0 flex-1">
        <p className="inline-flex items-center gap-2 rounded-full border border-current px-3 py-1 text-sm font-bold"><Icon aria-hidden="true" size={16} />{state}</p>
        <h2 className="mt-2 text-xl font-bold sm:text-2xl" id="decision-hero-heading">{headline}</h2>
      </div>
    </div>
    <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
      <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{ui('decisionHero.nasaSignal', en)} · {month}</dt><dd className="mt-1 text-2xl font-bold">{hero.observedValue === null ? 'N/D' : `${hero.observedValue} ${hero.unit}`}</dd>{hero.period ? <dd className="font-mono text-xs text-slate-400">{hero.period.start}–{hero.period.end}</dd> : null}</div>
      <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{ui('decisionHero.documentedRange', en)}</dt>{hero.items.length ? hero.items.map((item) => <dd className="mt-1" key={item.scenarioId}><b>{name(item)}</b> · {item.rangeC ? `${item.rangeC.min}–${item.rangeC.max} °C` : 'N/D'}{item.evaluatedMonth !== undefined ? ` · ${item.evaluatedMonth === null ? (ui('decisionHero.safrinhaMonthNotInformed', en)) : `${ui('decisionHero.readIn', en)} ${['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][item.evaluatedMonth - 1]}: ${item.observedValueC === null || item.observedValueC === undefined ? 'N/D' : `${item.observedValueC} °C`}`}` : ''}</dd>) : <dd className="mt-1">N/D</dd>}</div>
    </dl>
    {unknownWhy ? <p className="mt-3 text-sm">{unknownWhy}</p> : null}
    {unreadNote ? <p className="mt-3 text-sm text-slate-300">{unreadNote}</p> : null}
    {highlights.length ? <ul aria-label={ui('decisionHero.highlights', en)} className="mt-4 grid gap-2">{highlights.map((insight, index) => { const text = describeSeasonInsight(insight, locale); return <li className="rounded-lg border border-slate-600 bg-slate-950/40 p-3 text-sm" key={`${insight.kind}-${index}`}><b>{text.title}</b><span className="mt-1 block text-slate-300">{text.detail}</span></li>; })}</ul> : null}
    <p className="mt-3 text-xs text-slate-300"><b>{ui('evidenceCenter.rule', en)}:</b> {rule}{hero.sourceUrl ? <> · <a className="inline-flex items-center gap-1 underline" href={hero.sourceUrl} title={copy.sourceHint} rel="noreferrer" target="_blank">{ui('locationExplorer.source', en)}<ExternalLink aria-hidden="true" size={12} /></a></> : null}</p>
    <p className="mt-3 rounded-lg bg-slate-950/50 p-3 text-sm"><b>{ui('decisionHero.nextHumanCheck', en)}:</b> {next[hero.nextCheck]}</p>
    <ul aria-label={ui('decisionHero.dataStates', en)} className="mt-4 flex flex-wrap gap-2 text-xs">{summarizeSourceStates(health).map((group) => <li className={`rounded-full border px-3 py-1 ${chipTone[group.state]}`} key={group.state}><span aria-hidden="true">{chipMark[group.state]} </span><b>{sourceStateLabel(group.state, locale)}</b>: {group.sources.map(sourceTitle).join(', ')}</li>)}</ul>
  </section>;
}
