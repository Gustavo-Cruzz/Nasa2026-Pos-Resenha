'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { evidenceCoverageAssessment, type CropCoverage } from '@/lib/evidence-coverage';
import { crops as p0Crops } from '@/lib/catalog';
import { changeLabSlot, createDefaultLabPlan, type LabCropId, type LabPlan } from '@/lib/lab';
import { loadDraft, saveLabPlan, upgradeLegacyLabPlan } from '@/lib/storage';
import { CropSprite } from '@/components/crops/crop-sprite';
import { PixelAnimation } from '@/components/pixel/pixel-animation';
import { ScenarioArtwork } from '@/components/pixel/scenario-artwork';
import { Button } from '@/components/ui/button';
import { analyze, generateCandidates } from '@/lib/engine';
import { BrazilContextNote } from '@/components/brazil-context-note';
import type { AnalysisResult } from '@/lib/engine/types';
import { diffLabSlot, type LabChangeDelta } from '@/lib/lab/diff';
import { LabChangeFeedback } from '@/components/lab/lab-change-feedback';
import { EvidenceCenterDrawer, EvidenceTriggerButton } from '@/components/evidence/evidence-center';
import type { EvidenceFilter } from '@/lib/evidence/types';
import { useLocale } from '@/components/locale-provider';
import { permittedCatalogCrops } from '@/lib/farmer-profile';
import { cropDisplayName, scenarioDisplayTitle } from '@/lib/presentation';

import { cycleSimulationDataset } from '@/lib/cycle-simulation';
import { usePlaceLabel } from '@/components/farm/use-place-label';
import { AlternativesNotice } from '@/components/results/alternatives-notice';
import { ui } from '@/lib/ui-text';

type Target = { scenario: 'A' | 'B' | 'C'; slot: number };
const season = (slot: { year: number; season: string }, en: boolean) => { const label = slot.season === 'A' ? ui('rotationLab.mainSeasonSummer', en) : ui('rotationLab.offSeason2ndCrop', en); return ui('rotationLab.year', en, [slot.year, label]); };

/** Plan adjustment, shown inside the comparison drawer (see PlanDrawer). */
export function RotationLab({ onClose }: { onClose: () => void }) {
  const { locale, copy } = useLocale();
  const text = copy.plan;
  const en = locale === 'en';
  const [loaded] = useState(() => {
    const draft = loadDraft();
    if (!draft) return { draft, plan: undefined, fresh: undefined };
    const candidates = generateCandidates(draft.data);
    const fresh = createDefaultLabPlan(draft.data, candidates);
    const plan = draft.labPlan ? upgradeLegacyLabPlan(draft.labPlan, draft.data, candidates.map((scenario) => scenario.proposedCrop?.cropId), fresh) : fresh;
    return { draft, plan, fresh };
  });
  const { draft } = loaded;
  const [plan, setPlan] = useState<LabPlan | undefined>(loaded.plan);
  const [target, setTarget] = useState<Target>();
  const [updatedSlot, setUpdatedSlot] = useState<string>();
  const [activeScenario, setActiveScenario] = useState<'A' | 'B' | 'C'>('A');
  const [message, setMessage] = useState<string | undefined>();
  const [analysis, setAnalysis] = useState<AnalysisResult>();
  const [analysisError, setAnalysisError] = useState<string>();
  const [changeFeedback, setChangeFeedback] = useState<{ delta: LabChangeDelta; cropName: string; previousPlan: LabPlan }>();
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [evidenceFilter, setEvidenceFilter] = useState<EvidenceFilter>();
  useEffect(() => {
    if (!loaded.draft || !loaded.plan) return;
    void fetch('/api/analyze', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ input: loaded.draft.data, labPlan: loaded.plan }) })
      .then(async (response) => { if (!response.ok) throw new Error(ui('rotationLab.couldNotLoadThePlanAssessment', en)); return response.json() as Promise<AnalysisResult>; })
      .then((result) => setAnalysis(result))
      .catch((error: unknown) => setAnalysisError(error instanceof Error ? error.message : ui('rotationLab.couldNotLoadThePlanAssessment', en)));
  }, [en, loaded]);
  const regionalContext = analysis?.regionalContext;
  const coverage = useMemo(() => draft ? permittedCatalogCrops(draft.data.farmerCrops).map((crop) => evidenceCoverageAssessment(draft.data.location, crop.id, regionalContext, locale)) : [], [draft, regionalContext, locale]);
  const placeLabel = usePlaceLabel(draft?.data.location.latitude ?? 0, draft?.data.location.longitude ?? 0);

  if (!draft || !plan) return <section className="mt-6 rounded-xl border border-slate-700 p-5"><h2 className="text-3xl font-bold leading-tight" id="plan-drawer-title">{text.title}</h2><p className="mt-3 text-slate-300">{text.noFarm}</p><Button asChild className="mt-5"><Link href="/farm">{copy.analyzeFarm}</Link></Button></section>;

  const pick = (cropId: LabCropId | null) => {
    if (!target) return;
    const previousPlan = plan;
    const nextPlan = changeLabSlot(plan, target.scenario, target.slot, cropId);
    if (analysis) {
      const nextAnalysis = analyze(draft.data, analysis.climate, nextPlan, analysis.regionalContext);
      const before = analysis.strategies.find((strategy) => strategy.id === target.scenario)?.slots[target.slot];
      const after = nextAnalysis.strategies.find((strategy) => strategy.id === target.scenario)?.slots[target.slot];
      if (before && after) setChangeFeedback({ delta: diffLabSlot(before, after), cropName: after.cropId ? cropDisplayName(after.cropId, after.cropName, locale) : text.emptySlot, previousPlan });
      setAnalysis(nextAnalysis);
    } else setMessage(text.slotUpdated);
    setPlan(nextPlan);
    setUpdatedSlot(`${target.scenario}-${target.slot}`);
    setTarget(undefined);
  };
  const undo = () => {
    if (!changeFeedback) return;
    setPlan(changeFeedback.previousPlan);
    if (analysis) setAnalysis(analyze(draft.data, analysis.climate, changeFeedback.previousPlan, analysis.regionalContext));
    setChangeFeedback(undefined);
    setUpdatedSlot(undefined);
    setMessage(ui('rotationLab.lastChangeUndone', en));
  };
  const restore = () => {
    if (!loaded.fresh) return;
    setPlan(loaded.fresh); setChangeFeedback(undefined); setUpdatedSlot(undefined);
    if (analysis) setAnalysis(analyze(draft.data, analysis.climate, loaded.fresh, analysis.regionalContext));
    setMessage(ui('rotationLab.suggestedSequencesRestored', en));
  };
  const confirmCycle = (scenarioId: 'A' | 'B' | 'C', slotIndex: number, confirmed: boolean) => {
    const nextPlan = { scenarios: plan.scenarios.map((scenario) => scenario.id !== scenarioId ? scenario : { ...scenario, slots: scenario.slots.map((slot, index) => index !== slotIndex ? slot : { ...slot, cycleContextConfirmed: confirmed }) }) };
    setPlan(nextPlan);
    if (analysis) setAnalysis(analyze(draft.data, analysis.climate, nextPlan, analysis.regionalContext, { terrain: analysis.terrain }));
    setMessage(ui('rotationLab.contextUpdatedSaveTheAdjustmentsTo', en));
  };
  const save = () => { saveLabPlan(draft, plan); setMessage(ui('rotationLab.adjustedScenariosSavedInThisBrowser', en)); };

  return <section className="mx-auto max-w-7xl">
    <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-lime-200">{text.yourArea}: {placeLabel}</p><h2 className="text-3xl font-bold leading-tight" id="plan-drawer-title">{text.title}</h2></div><Link className="text-sm underline" href="/farm/historico">{ui('rotationLab.editFarm', en)}</Link></div>
    <p className="mt-3 max-w-3xl text-slate-300">{text.intro}</p>
    <div className="mt-5"><BrazilContextNote context={regionalContext} /></div>
    {analysis?.evidenceManifest ? <div className="mt-4"><EvidenceTriggerButton manifest={analysis.evidenceManifest} onClick={() => { setEvidenceFilter(undefined); setEvidenceOpen(true); }} /></div> : analysisError ? <p className="mt-4 rounded border border-amber-300/50 p-3 text-sm text-amber-100" role="status">{analysisError} {ui('rotationLab.thePlanRemainsEditable', en)}</p> : <p className="mt-4 text-sm text-slate-300" role="status">{ui('rotationLab.loadingClimateRulesAndEvidence', en)}</p>}
    <section className="mt-6 rounded-xl border border-slate-700 p-4" aria-labelledby="lab-deck"><h2 className="font-bold" id="lab-deck">{text.acceptedTitle}</h2>{coverage.length > 1 ? <p className="mt-2 text-xs text-lime-200 sm:hidden">{text.swipe}</p> : null}<div className="mt-3 flex gap-3 overflow-x-auto pb-2">{coverage.map((item) => <div className="flex min-w-44 items-center gap-3 rounded-lg border border-slate-700 bg-slate-900/60 p-3" key={item.crop.id}><CropSprite cropId={item.crop.id} name={item.crop.commonNames[locale]} size={48} /><p className="font-semibold">{item.crop.commonNames[locale]}</p></div>)}</div></section>
    <AlternativesNotice identical={false} profile={draft.data.farmerCrops} />
    <div className="mt-6 grid grid-cols-3 gap-2 lg:hidden" role="tablist" aria-label={ui('rotationLab.chooseScenarioToAdjust', en)}>{plan.scenarios.map((scenario) => <button aria-controls={`scenario-${scenario.id}`} aria-selected={activeScenario === scenario.id} className={activeScenario === scenario.id ? 'rounded-lg bg-lime-300 px-2 py-3 font-bold text-slate-950' : 'rounded-lg border border-slate-600 px-2 py-3 font-bold'} key={scenario.id} role="tab" type="button" onClick={() => setActiveScenario(scenario.id)}>{ui('scenarioStories.scenario', en)} {scenario.id}</button>)}</div>
    <section className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-3" aria-label={ui('rotationLab.threeScenariosToAdjust', en)}>{plan.scenarios.map((scenario) => {
      const configured = scenario.slots.filter((slot) => slot.cropId).length;
      const primary = scenario.slots.find((slot) => slot.cropId);
      const primaryCrop = primary ? p0Crops.find((crop) => crop.id === primary.cropId) : undefined;
      return <article aria-labelledby={`scenario-title-${scenario.id}`} className={`${activeScenario === scenario.id ? 'block' : 'hidden'} rounded-xl border border-slate-700 bg-slate-900 p-4 lg:block`} id={`scenario-${scenario.id}`} key={scenario.id} role="tabpanel"><p className="text-sm font-semibold text-lime-300">{ui('scenarioStories.scenario', en)} {scenario.id}</p><h2 className="mt-1 text-xl font-bold" id={`scenario-title-${scenario.id}`}>{scenarioDisplayTitle({ id: scenario.id, title: scenario.title, baselineAssumed: scenario.title.startsWith('Continuidade') }, locale)}</h2><div className="mt-3"><ScenarioArtwork empty={!primaryCrop} scenario={scenario.id} /></div><div className="mt-4 flex items-center gap-3 rounded-lg bg-slate-800/60 p-3">{primaryCrop ? <CropSprite cropId={primaryCrop.id} name={primaryCrop.commonNames[locale]} size={56} /> : <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-lg border border-dashed border-slate-500">N/D</span>}<div><p className="font-semibold">{primaryCrop?.commonNames[locale] ?? (ui('rotationLab.noCropSelected', en))}</p><p className="mt-1 text-sm text-slate-300">{text.configured(configured)}</p></div></div><details className="mt-4 rounded-lg border border-slate-700 p-3"><summary className="cursor-pointer font-semibold">{text.editSequence}</summary><div className="mt-3 grid gap-3">{scenario.slots.map((slot, index) => { const crop = slot.cropId ? p0Crops.find((item) => item.id === slot.cropId) : undefined; const simulation = cycleSimulationDataset.records.find((item) => item.cropId === slot.cropId); const feedback = changeFeedback?.delta.scenarioId === scenario.id && changeFeedback.delta.slotIndex === index ? changeFeedback : undefined; return <section className={`rounded border border-slate-700 p-3 ${updatedSlot === `${scenario.id}-${index}` ? 'field-slot-updated' : ''}`} key={`${slot.year}-${slot.season}`}><p className="text-xs text-slate-300">{season(slot, en)}</p><div className="mt-2 flex items-center gap-3">{updatedSlot === `${scenario.id}-${index}` ? <PixelAnimation fallback="/assets/interactions/slot-place-static.png" frames={6} sheet="/assets/interactions/slot-place-sheet.png" /> : null}{crop ? <CropSprite cropId={crop.id} name={crop.commonNames[locale]} size={44} /> : null}<div><p className="font-semibold">{crop ? crop.commonNames[locale] : ui('rotationLab.nDNoCropSelected', en)}</p></div></div><button className="mt-3 min-h-10 text-sm underline" type="button" onClick={() => setTarget({ scenario: scenario.id, slot: index })}>{crop ? (ui('rotationLab.changeCrop', en)) : (ui('rotationLab.chooseCrop', en))}</button>{simulation ? <div className="mt-3 space-y-2 rounded border border-amber-300/40 p-2 text-xs"><p>{simulation.context.cultivar ?? 'Cultivar não especificada'} · {simulation.context.region} · {simulation.context.productionSystem}</p><p>{simulation.context.cycleDefinition} · {simulation.startEvent} → {simulation.endEvent ?? 'ocupação perene'}</p><p>{simulation.simulationDaysRange ? `${simulation.simulationDaysRange.min}–${simulation.simulationDaysRange.max} dias` : 'Ocupação de 24 meses'} · {simulation.warning ?? 'Referência contextual exploratória'}</p><a href={simulation.source.url} target="_blank" rel="noreferrer" className="underline">{simulation.source.title} · {simulation.source.locator}</a><label className="flex items-start gap-2"><input type="checkbox" checked={slot.cycleContextConfirmed ?? false} onChange={(event) => confirmCycle(scenario.id, index, event.target.checked)} /><span>{ui('rotationLab.iConfirmThatCultivarRegionSystem', en)}</span></label></div> : null}{feedback ? <LabChangeFeedback cropName={feedback.cropName} delta={feedback.delta} onEvidence={() => { setEvidenceFilter({ scenarioId: scenario.id, slotIndex: index }); setEvidenceOpen(true); }} onUndo={undo} /> : null}</section>; })}</div></details></article>;
    })}</section>
    {message ? <p className="mt-5 flex items-center gap-3 rounded border border-cyan-300/50 bg-cyan-500/10 p-3 text-cyan-100" role="status"><PixelAnimation fallback="/assets/interactions/draft-saved-static.png" frames={4} sheet="/assets/interactions/draft-saved-sheet.png" />{message}</p> : null}
    <div className="mt-8 flex flex-wrap gap-3"><Button type="button" onClick={save}>{text.save}</Button><Button type="button" variant="secondary" onClick={restore}>{ui('rotationLab.restoreSuggestion', en)}</Button><Button type="button" variant="secondary" onClick={() => { save(); onClose(); }}>{text.saveAndReview}</Button></div>
    {target ? <CropSelectionDialog coverage={coverage} locale={locale} onClose={() => setTarget(undefined)} onPick={pick} /> : null}
    {analysis?.evidenceManifest ? <EvidenceCenterDrawer filter={evidenceFilter} manifest={analysis.evidenceManifest} open={evidenceOpen} onClose={() => setEvidenceOpen(false)} /> : null}
  </section>;
}

function CropSelectionDialog({ coverage, locale, onClose, onPick }: { coverage: CropCoverage[]; locale: 'pt-BR' | 'en'; onClose: () => void; onPick: (cropId: LabCropId | null) => void }) {
  const en = locale === 'en';
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-4" role="presentation" onMouseDown={onClose}><section aria-label={ui('rotationLab.chooseCropForThisSeason', en)} aria-modal="true" className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-600 bg-slate-900 p-5" role="dialog" onMouseDown={(event) => event.stopPropagation()}><div className="flex items-center justify-between gap-4"><h2 className="text-xl font-bold">{ui('rotationLab.chooseCrop', en)}</h2><button className="min-h-10 underline" type="button" onClick={onClose}>{ui('rotationLab.close', en)}</button></div><div className="mt-4 grid gap-2 sm:grid-cols-2">{coverage.map((item) => <button className="flex items-center gap-3 rounded border border-slate-700 p-3 text-left hover:border-lime-300 focus-visible:outline focus-visible:outline-lime-300" key={item.crop.id} type="button" onClick={() => onPick(item.crop.id as LabCropId)}><CropSprite cropId={item.crop.id} name={item.crop.commonNames[locale]} size={44} /><b>{item.crop.commonNames[locale]}</b></button>)}</div><button className="mt-4 min-h-10 text-sm underline" type="button" onClick={() => onPick(null)}>{ui('rotationLab.leaveAsND', en)}</button></section></div>;
}
