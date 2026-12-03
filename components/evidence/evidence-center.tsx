'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { EvidenceFilter, EvidenceManifest } from '@/lib/evidence/types';
import { SourceHealthList } from '@/components/evidence/source-health-list';
import { EvidenceIcon } from '@/components/pixel/evidence-icon';
import { CycleSimulationReference } from '@/components/evidence/cycle-simulation-reference';
import { F31Lot1Reference } from '@/components/evidence/f31-lot1-reference';
import { F31Lot2Reference } from '@/components/evidence/f31-lot2-reference';
import { F31Lot3Reference } from '@/components/evidence/f31-lot3-reference';
import { F31Lot4Reference } from '@/components/evidence/f31-lot4-reference';
import { cropById } from '@/lib/catalog';
import { useLocale } from '@/components/locale-provider';
import { indicatorDisplay, missingLabel } from '@/lib/presentation';
import { guardrailDisplay } from '@/lib/evidence/manifest';
import type { IndicatorState, QualitativeIndicator } from '@/lib/engine/types';
import { ui } from '@/lib/ui-text';

/** English names of the evidence layers; in Portuguese the manifest's own source title is shown. */
const SOURCE_KIND_TEXT = { nasa: 'evidenceCenter.sourceNasa', farmer: 'evidenceCenter.sourceFarmer', catalog: 'evidenceCenter.sourceCatalog', regional: 'evidenceCenter.sourceRegional' } as const;

export function EvidenceCenterTrigger({ manifest }: { manifest: EvidenceManifest }) {
  const [open, setOpen] = useState(false);
  return <><EvidenceTriggerButton manifest={manifest} onClick={() => setOpen(true)} /><EvidenceCenterDrawer manifest={manifest} open={open} onClose={() => setOpen(false)} /></>;
}

export function EvidenceTriggerButton({ manifest, onClick, label }: { manifest: EvidenceManifest; onClick: () => void; label?: string }) {
  const { copy, locale } = useLocale();
  const available = manifest.sources.filter((source) => source.status === 'available').length;
  return <button className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-cyan-300/60 bg-cyan-500/10 px-4 text-sm font-semibold text-cyan-100 hover:border-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300" type="button" onClick={onClick}><EvidenceIcon kind="source" size={16} />{label ?? copy.evidenceTrigger} · {available} {ui('evidenceCenter.sources', locale === 'en')} · {manifest.gaps.length} {ui('evidenceCenter.gaps', locale === 'en')}</button>;
}

export function EvidenceCenterDrawer({ manifest, open, onClose, filter }: { manifest: EvidenceManifest; open: boolean; onClose: () => void; filter?: EvidenceFilter }) {
  const { copy, locale } = useLocale();
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
      if (event.key !== 'Tab' || !drawerRef.current) return;
      const focusable = [...drawerRef.current.querySelectorAll<HTMLElement>('button, a[href], select, [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) return;
      const first = focusable[0]; const last = focusable.at(-1)!;
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('keydown', onKeyDown); previousFocus?.focus(); };
  }, [open]);
  if (!open) return null;
  const claims = manifest.claims.filter((claim) => (!filter ? claim.slotIndex === null : (!filter.scenarioId || claim.scenarioId === filter.scenarioId) && (filter.slotIndex === undefined || claim.slotIndex === filter.slotIndex) && (!filter.indicatorId || claim.indicatorId === filter.indicatorId)));
  const sourceLabel = (status: 'available' | 'partial' | 'unavailable') => status === 'available' ? copy.evidenceAvailable : status === 'partial' ? copy.evidencePartial : copy.evidenceUnavailable;
  const scopeLabel = (scope: string) => ({ global: ui('evidenceCenter.globalCoverage', locale === 'en'), municipal: ui('evidenceCenter.municipalCoverage', locale === 'en'), user_supplied: ui('evidenceCenter.farmerSupplied', locale === 'en') }[scope] ?? scope);
  const claimStatusLabel = (status: string) => ({ supported: ui('evidenceCenter.supported', locale === 'en'), partial: ui('evidenceCenter.partial', locale === 'en'), missing: ui('evidenceCenter.missingEvidence', locale === 'en') }[status] ?? status);
  const validationLabel = (level: string) => ({ climate_exploration: ui('evidenceCenter.climateExploration', locale === 'en'), regionally_contextualized: ui('evidenceCenter.regionalContext', locale === 'en'), locally_validated: ui('evidenceCenter.traceableLocalValidation', locale === 'en') }[level] ?? level);
  const sourceTitle = (source: EvidenceManifest['sources'][number]) => locale !== 'en' ? source.title : ui(SOURCE_KIND_TEXT[source.kind], true);
  const claimText = (claim: EvidenceManifest['claims'][number]) => {
    if (locale !== 'en') return { label: claim.label, observation: claim.observation };
    const known = ['thermal_compatibility', 'historical_precipitation', 'rainfall_distribution', 'root_zone_wetness', 'window_water_balance', 'frost_risk', 'documented_water_response', 'cover_potential', 'functional_diversity', 'soil_context'].includes(claim.indicatorId);
    if (!known) return { label: `Traceable claim${claim.scenarioId ? ` — scenario ${claim.scenarioId}` : ''}`, observation: 'See the rule, result, sources, and remaining gaps below.' };
    const display = indicatorDisplay({ id: claim.indicatorId as QualitativeIndicator['id'], label: claim.label, detail: claim.observation, state: claim.result as IndicatorState, sourceRefs: [] }, locale);
    return { label: `${display.label}${claim.scenarioId ? ` — scenario ${claim.scenarioId}${claim.slotIndex === null ? '' : `, slot ${claim.slotIndex + 1}`}` : ''}`, observation: display.detail };
  };
  return <div className="fixed inset-0 z-50 grid place-items-end bg-slate-950/75" role="presentation" onMouseDown={onClose}>
    <section ref={drawerRef} aria-label={copy.evidenceCenter} aria-modal="true" className="max-h-[88vh] w-full overflow-y-auto rounded-t-2xl border border-slate-600 bg-slate-900 p-5 shadow-2xl sm:h-full sm:max-h-none sm:max-w-xl sm:rounded-none" role="dialog" onMouseDown={(event) => event.stopPropagation()}>
      <div className="flex items-center justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-cyan-200">Plantaê</p><h2 className="text-2xl font-bold">{copy.evidenceCenter}</h2><p className="mt-1 text-sm text-slate-300">{copy.sourceHint}</p></div><button ref={closeRef} aria-label={copy.evidenceClose} className="grid h-11 w-11 place-items-center rounded-lg border border-slate-600" type="button" onClick={onClose}><X aria-hidden="true" /></button></div>
      {manifest.sourceHealth?.length ? <section className="mt-6" aria-labelledby="evidence-health"><h3 className="font-bold" id="evidence-health">{ui('evidenceCenter.sourceHealth', locale === 'en')}</h3><SourceHealthList health={manifest.sourceHealth} /></section> : null}
      {manifest.researchCropIds?.length ? <section className="mt-6"><h3 className="font-bold">{ui('evidenceCenter.cropResearchAwaitingReview', locale === 'en')}</h3>{manifest.researchCropIds.map((cropId) => <div key={cropId}><p className="mt-3 font-semibold">{cropById.get(cropId)?.commonNames[locale] ?? cropId}</p><F31Lot1Reference cropId={cropId} /><F31Lot2Reference cropId={cropId} /><F31Lot3Reference cropId={cropId} /><F31Lot4Reference cropId={cropId} /></div>)}</section> : null}
      <section className="mt-6" aria-labelledby="evidence-sources"><h3 className="font-bold" id="evidence-sources">{copy.evidenceSources}</h3><ul className="mt-3 grid gap-2">{manifest.sources.map((source) => <li className="rounded-lg border border-slate-700 p-3 text-sm" key={source.id}><div className="flex items-start justify-between gap-3"><div><b>{sourceTitle(source)}</b><p className="mt-1 text-xs text-slate-400">{scopeLabel(source.scope)} · {source.period ?? 'N/D'}{source.coveragePct === null ? '' : ` · ${source.coveragePct}%`}</p></div><span className="rounded-full border border-slate-600 px-2 py-1 text-xs">{sourceLabel(source.status)}</span></div>{source.url ? <a className="mt-2 inline-flex min-h-10 items-center gap-1 text-xs underline" href={source.url} rel="noreferrer" target="_blank">{ui('evidenceCenter.openSource', locale === 'en')}<ExternalLink size={13} aria-hidden="true" /></a> : null}</li>)}</ul></section>
      {manifest.contextualCycles?.length ? <section className="mt-6"><h3 className="font-bold">{ui('evidenceCenter.contextualCycleReferences', locale === 'en')}</h3><div className="mt-3 grid gap-3">{manifest.contextualCycles.map((item) => <article className="rounded-lg border border-slate-700 p-3 text-sm" key={item.cropId}><CycleSimulationReference cropId={item.cropId} /><h4 className="font-semibold">{item.cropName}: {item.value ? `${item.value.min}–${item.value.max} ${item.unit}` : 'Sem ciclo terminal único'}</h4><p>{item.definition}</p><p className="text-xs text-slate-300">{[item.cultivar, item.purpose, item.region, item.system].filter(Boolean).join(' · ')}</p><p className="mt-1 text-xs text-amber-200">{item.note}</p><a className="text-xs text-cyan-200 underline" href={item.sourceUrl} target="_blank" rel="noreferrer">{item.sourceTitle} · {item.locator}</a>{item.milestones.map((milestone, index) => <p className="mt-2 text-xs" key={`${milestone.kind}-${index}`}>{milestone.value.min}–{milestone.value.max} {milestone.unit}: {milestone.definition} · <a className="text-cyan-200 underline" href={milestone.sourceUrl} target="_blank" rel="noreferrer">{milestone.sourceTitle} · {milestone.locator}</a></p>)}</article>)}</div></section> : null}
      <section className="mt-6" aria-labelledby="evidence-claims"><h3 className="font-bold" id="evidence-claims">{copy.evidenceClaims}</h3>{claims.length ? <div className="mt-3 grid gap-3">{claims.map((claim) => <article className="rounded-lg border border-slate-700 p-3" key={claim.id}><div className="flex flex-wrap items-start justify-between gap-2"><h4 className="font-semibold">{claimText(claim).label}</h4><span className="rounded-full bg-slate-800 px-2 py-1 text-xs">{claimStatusLabel(claim.status)}</span></div><p className="mt-2 text-sm text-slate-300">{claimText(claim).observation}</p><dl className="mt-2 grid gap-1 text-xs text-slate-400"><div><dt className="inline font-semibold">{ui('evidenceCenter.result', locale === 'en')}: </dt><dd className="inline">{locale === 'en' ? claimStatusLabel(claim.status) : claim.result}</dd></div><div><dt className="inline font-semibold">{ui('evidenceCenter.evidenceLevel', locale === 'en')}: </dt><dd className="inline">{validationLabel(claim.validationLevel)}</dd></div></dl><details className="mt-2 text-xs text-slate-500"><summary className="cursor-pointer">{ui('evidenceCenter.seeDetails', locale === 'en')}</summary><p className="mt-1">{ui('evidenceCenter.rule', locale === 'en')}: {claim.ruleId}</p></details></article>)}</div> : <p className="mt-3 text-sm text-slate-300">{copy.evidenceNoClaims}</p>}</section>
      <section className="mt-6" aria-labelledby="evidence-gaps"><h3 className="font-bold" id="evidence-gaps">{copy.evidenceGaps}</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-300">{manifest.gaps.map((gap) => <li key={gap.id}>{`${missingLabel(gap.id, locale)} · ${gap.scenarioIds.join('/')}`}</li>)}</ul></section>
      <section className="mt-6 rounded-lg border border-amber-300/40 bg-amber-950/20 p-4" aria-labelledby="evidence-limits"><h3 className="font-bold text-amber-100" id="evidence-limits">{copy.evidenceGuardrails}</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-50">{manifest.guardrails.map((guardrail) => <li key={guardrail}>{guardrailDisplay(guardrail, locale)}</li>)}</ul></section>
    </section>
  </div>;
}
