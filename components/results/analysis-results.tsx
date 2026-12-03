'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { loadDraft, type Draft } from '@/lib/storage';
import { analysisMatchesDraft, loadLastAnalysis, saveLastAnalysis } from '@/lib/analysis-cache';
import type { AnalysisResult } from '@/lib/engine/types';
import { Button } from '@/components/ui/button';
import { PixelAnimation } from '@/components/pixel/pixel-animation';
import { useLocale } from '@/components/locale-provider';
import { recordJourneyCompletion } from '@/lib/journey-metrics';
import { SimpleComparison } from '@/components/results/simple-comparison';
import { RotationTimelineView } from '@/components/rotation-timeline/rotation-timeline-view';
import { DemoBrazilButton } from '@/components/demo-brazil-button';
import { AlternativesNotice } from '@/components/results/alternatives-notice';
import { DecisionSummaryCard } from '@/components/results/decision-summary';
import { PlanDrawer } from '@/components/results/plan-drawer';
import { buildDecisionSummary } from '@/lib/engine/decision-summary';
import { BRAZIL_DEMO_INPUT, BRAZIL_DEMO_LABEL, isBrazilDemoInput } from '@/lib/demo/brazil-demo';
import { saveDraft } from '@/lib/storage';
import { ui } from '@/lib/ui-text';

type State = { kind: 'loading' } | { kind: 'empty' } | { kind: 'error'; message: string } | { kind: 'ready'; data: AnalysisResult; draft: Draft; cachedAt?: string };
export function AnalysisResults({ demo = false }: { demo?: boolean }) {
  const { locale, copy } = useLocale();
  const en = locale === 'en';
  const router = useRouter(); const pathname = usePathname(); const searchParams = useSearchParams();
  const mode = searchParams.get('mode') === 'advanced' ? 'advanced' : 'simple';
  const setMode = (next: 'simple' | 'advanced') => { const params = new URLSearchParams(searchParams.toString()); if (next === 'simple') params.delete('mode'); else params.set('mode', next); router.replace(`${pathname}${params.size ? `?${params}` : ''}`, { scroll: false }); };
  const [state, setState] = useState<State>({ kind: 'loading' });
  const planOpen = searchParams.get('plano') === 'ajustar';
  /** Closing the drawer drops the query flag and re-reads the draft, so saved adjustments show up in the comparison. */
  const closePlan = () => { const params = new URLSearchParams(searchParams.toString()); params.delete('plano'); router.replace(`${pathname}${params.size ? `?${params}` : ''}`, { scroll: false }); setAttempt((value) => value + 1); };
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let draft = loadDraft();
    // A shared demo link opens the example when this browser has no draft of its own.
    if (!draft && demo) {
      saveDraft(BRAZIL_DEMO_INPUT);
      try { window.localStorage.setItem('field-shift:atlas-point', JSON.stringify({ ...BRAZIL_DEMO_INPUT.location, label: BRAZIL_DEMO_LABEL })); } catch { /* storage unavailable */ }
      draft = loadDraft();
    }
    if (!draft) { void Promise.resolve().then(() => setState({ kind: 'empty' })); return; }
    const cached = loadLastAnalysis();
    if (cached && analysisMatchesDraft(cached.data, draft.data, draft.labPlan)) { void Promise.resolve().then(() => setState({ kind: 'ready', data: cached.data, draft, cachedAt: cached.savedAt })); return; }
    void fetch('/api/analyze', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ input: draft.data, ...(draft.labPlan ? { labPlan: draft.labPlan } : {}) }) })
      .then(async (response) => { const body: unknown = await response.json(); if (!response.ok) throw new Error(typeof body === 'object' && body && 'message' in body ? String(body.message) : 'Não foi possível analisar o rascunho.'); const result = body as AnalysisResult; saveLastAnalysis(result); setState({ kind: 'ready', data: result, draft }); })
      .catch((error: unknown) => setState({ kind: 'error', message: error instanceof Error ? error.message : 'Não foi possível analisar o rascunho.' }));
  }, [attempt, demo]);
  useEffect(() => { if (state.kind === 'ready') recordJourneyCompletion(); }, [state.kind]);
  if (state.kind === 'loading') return <p role="status" className="mt-6 flex items-center gap-3 text-slate-300"><PixelAnimation fallback="/assets/interactions/analysis-loading-static.png" frames={8} loop sheet="/assets/interactions/analysis-loading-sheet.png" />{ui('analysisResults.analyzingClimateAndScenarios', en)}</p>;
  if (state.kind === 'empty') return <Empty demoOffer message={copy.demo.emptyHint} />;
  if (state.kind === 'error') return <Empty message={state.message} onRetry={() => { setState({ kind: 'loading' }); setAttempt((value) => value + 1); }} />;
  const ready = state.data;
  const showDemoBanner = isBrazilDemoInput(state.draft.data);
  const decision = buildDecisionSummary(ready, locale);
  return <section className="mx-auto max-w-6xl pb-28 lg:pb-0" id="results-readable">
    {showDemoBanner ? <aside className="mt-5 rounded-xl border border-cyan-300/60 bg-cyan-500/10 p-4"><p className="font-bold text-cyan-100">{copy.demo.bannerTitle}</p><p className="mt-1 text-sm text-slate-200">{copy.demo.bannerText}</p></aside> : null}
    <AlternativesNotice identical={decision.identicalAlternatives} profile={state.draft.data.farmerCrops} />
    <DecisionSummaryCard summary={decision} />
    <div className="mt-6" role="tablist" aria-label={ui('analysisResults.comparisonMode', en)} onKeyDown={(event) => { if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') return; event.preventDefault(); const next = event.key === 'ArrowLeft' || event.key === 'Home' ? 'simple' : 'advanced'; setMode(next); window.setTimeout(() => document.getElementById(`${next}-comparison-tab`)?.focus()); }}><button aria-controls="results-mode-panel" aria-selected={mode === 'simple'} className={`min-h-11 rounded-l-lg border px-4 text-sm font-semibold ${mode === 'simple' ? 'border-lime-300 bg-lime-300 text-slate-950' : 'border-slate-600 bg-slate-900 hover:border-lime-300'}`} id="simple-comparison-tab" role="tab" tabIndex={mode === 'simple' ? 0 : -1} type="button" onClick={() => setMode('simple')}>🌱 {ui('analysisResults.simpleComparison', en)}</button><button aria-controls="results-mode-panel" aria-selected={mode === 'advanced'} className={`-ml-px min-h-11 rounded-r-lg border px-4 text-sm font-semibold ${mode === 'advanced' ? 'border-lime-300 bg-lime-300 text-slate-950' : 'border-slate-600 bg-slate-900 hover:border-lime-300'}`} id="advanced-comparison-tab" role="tab" tabIndex={mode === 'advanced' ? 0 : -1} type="button" onClick={() => setMode('advanced')}>📊 {ui('analysisResults.advancedComparison', en)}</button></div>
    <p className="mt-2 text-sm text-slate-300" role="status">{mode === 'simple' ? (ui('analysisResults.aGuidedOverviewOfTheThree', en)) : (ui('analysisResults.a24MonthTimelineWithClimate', en))}</p>
    <div aria-labelledby={mode === 'simple' ? 'simple-comparison-tab' : 'advanced-comparison-tab'} id="results-mode-panel" role="tabpanel">
    {mode === 'advanced' ? <RotationTimelineView data={ready} /> : <SimpleComparison croppingSystems={state.draft.data.croppingSystems} data={ready} plan={state.draft.labPlan} onAdvanced={() => setMode('advanced')} />}
    </div>
    <PlanDrawer open={planOpen} onClose={closePlan} />
  </section>;
}

function Empty({ message, onRetry, demoOffer = false }: { message: string; onRetry?: () => void; demoOffer?: boolean }) {
  const { locale, copy } = useLocale();
  return <section className="mt-6 rounded-xl border border-slate-700 p-5" role={onRetry ? 'alert' : 'status'}><p>{message}</p><div className="mt-5 flex flex-wrap gap-3">
    {onRetry ? <Button onClick={onRetry} type="button">{ui('locationExplorer.tryAgain', locale === 'en')}</Button> : null}
    <Button asChild variant={onRetry ? 'secondary' : 'primary'}><Link href="/farm">{copy.analyzeFarm}</Link></Button>
    {demoOffer ? <DemoBrazilButton label={copy.demo.homeLink} variant="secondary" /> : null}
  </div></section>;
}
