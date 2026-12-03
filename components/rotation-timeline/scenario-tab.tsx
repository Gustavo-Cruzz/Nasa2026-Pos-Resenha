'use client';

import Link from 'next/link';
import { CropSprite } from '@/components/crops/crop-sprite';
import type { Locale } from '@/lib/i18n';
import { AXIS_LABELS, orderAxes } from '@/lib/engine/tradeoffs';
import type { AnalysisResult } from '@/lib/engine/types';
import { alignmentDisplay, cropDisplayName, missingLabel, scenarioDisplayTitle } from '@/lib/presentation';
import { type LaneModel } from '@/lib/rotation-timeline/model';
import { MONTH_SHORT } from '@/lib/rotation-timeline/text';
import { Term } from '@/components/rotation-timeline/glossary-term';
import { ui } from '@/lib/ui-text';

const BADGE = { A: 'bg-[#FBF8F0]', B: 'bg-[#8DC8CF]', C: 'bg-[#B6DC63]' } as const;

export function ScenarioTab({ data, lane, locale }: { data: AnalysisResult; lane: LaneModel | null; locale: Locale }) {
  const en = locale === 'en';
  if (!lane) return <p className="text-sm text-slate-300">{ui('scenarioTab.clickACropBarInThe', en)}</p>;
  const rotation = lane.rotation; const tradeoffs = rotation.tradeoffs; const summary = tradeoffs?.summary;
  const gains = summary ? (en ? summary.gainsEn : summary.gains) : []; const losses = summary ? (en ? summary.lossesEn : summary.losses) : []; const unknowns = summary ? (en ? summary.unknownsEn : summary.unknowns) : [];
  const missing = [...new Set([...rotation.missingData, ...(rotation.bareSoil?.missing ?? [])])].map((id) => missingLabel(id, locale));
  const zarcUnknown = [...new Set(lane.zarc.filter((cell) => cell?.sowing && cell.status === 'unknown').map((cell) => en ? cell!.noteEn : cell!.note))];
  const axes = orderAxes(data.input.priorities);
  const slotLabel = (slot: { year: number; season: 'A' | 'B' }) => `${ui('scenarioStories.year', en)} ${slot.year} · ${slot.season === 'A' ? (ui('scenarioTab.mainCrop', en)) : 'safrinha'}`;
  const column = (title: string, tone: string, items: string[], empty: string) => <div className={`my-1.5 rounded-r-lg border-l-[3px] bg-slate-900/80 px-2.5 py-1.5 text-[13px] ${tone}`}><h5 className="m-0 text-xs font-bold uppercase tracking-wide">{title}</h5>{items.length ? <ul className="m-0 list-disc pl-4">{items.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="m-0 text-slate-300">{empty}</p>}</div>;
  return <article aria-label={`${ui('scenarioStories.scenario', en)} ${lane.id}`}>
    <header className="flex items-center gap-2"><span className={`grid h-7 w-7 flex-none place-items-center rounded-lg text-sm font-extrabold text-[#142018] ${BADGE[lane.id]}`}>{lane.id}</span><h3 className="m-0 text-base font-bold leading-tight">{scenarioDisplayTitle(rotation, locale)}</h3></header>
    {rotation.baselineAssumed ? <p className="mt-2 rounded-lg border border-[#E7BF62] bg-[#3a3015] px-2.5 py-1.5 text-xs text-[#F1D58A]">{ui('scenarioTab.assumedContinuityConfirmOrEditThis', en)}</p> : null}
    <section className="mt-3" aria-label={ui('scenarioTab.cropsBySlot', en)}>
      <h4 className="mb-1 text-sm font-bold">{ui('scenarioTab.sequenceOver24Months', en)}</h4>
      <ul className="m-0 list-none p-0 text-[13px]">
        {(rotation.slots ?? []).map((slot, index) => { const segment = lane.segments.find((item) => item.slotIndex === index); return <li className="flex flex-wrap items-center gap-x-2 py-0.5" key={index}><span className="text-slate-400">{slotLabel(slot)}</span>{slot.cropId ? <span className="inline-flex items-center gap-1 font-bold"><CropSprite cropId={slot.cropId} name="" size={16} />{cropDisplayName(slot.cropId, slot.cropName, locale)}</span> : <span>N/D</span>}{segment ? <span className="text-xs text-slate-300">{MONTH_SHORT[locale][segment.months[0]! - 1]}–{MONTH_SHORT[locale][segment.months.at(-1)! - 1]} · {segment.simulationWarning ? `simulação exploratória: ${segment.simulationWarning}` : segment.simulationWarning ? segment.simulationWarning : segment.source === 'documented_cycle' ? (ui('scenarioTab.documentedCycleUpToD', en, [segment.cycleDays])) : (ui('scenarioTab.assumedWindowLengthCycleNotDocumented', en))}</span> : <span className="text-xs text-amber-200">{ui('scenarioTab.nDNoWindow', en)}</span>}</li>; })}
        {!rotation.slots?.length ? <li className="text-amber-200">N/D</li> : null}
      </ul>
    </section>
    <section className="mt-2" aria-label={ui('scenarioTab.gainsLossesAndUnknowns', en)}>
      {lane.id === 'A' || !summary ? <p className="m-0 rounded-lg border border-slate-600 px-2.5 py-1.5 text-[13px] text-slate-300">{lane.id === 'A' ? (ui('scenarioTab.referenceScenarioBAndCAre', en)) : (ui('scenarioTab.nDNoTradeOffComparison', en))}</p> : <>
        {column(ui('scenarioTab.gains', en), 'border-cyan-300 [&_h5]:text-cyan-200', gains, ui('scenarioComparisonTable.noDocumentedGain', en))}
        {column(ui('scenarioTab.loses', en), 'border-[#E7BF62] [&_h5]:text-[#E7BF62]', losses, ui('scenarioComparisonTable.noDocumentedLoss', en))}
        {column(ui('scenarioStories.weDoNotKnow', en), 'border-slate-400 [&_h5]:text-slate-200', unknowns, ui('scenarioTab.nothingFlagged', en))}
        <details className="mt-1 rounded-lg border border-slate-700 px-2.5 py-1"><summary className="cursor-pointer text-[13px] font-bold">{ui('scenarioTab.sixAxesAgainstA', en)}</summary><ul className="m-0 mt-1 list-none p-0 text-xs text-slate-300">{axes.map((axis) => { const cell = tradeoffs?.cells.find((item) => item.axis === axis); return <li className="py-0.5" key={axis}><b>{AXIS_LABELS[axis][(en ? 'en' : 'pt')]}:</b> {cell ? (en ? cell.summaryEn : cell.summary) : 'N/D'}</li>; })}</ul></details>
      </>}
    </section>
    {rotation.bareSoil ? <p className="mt-2 text-xs text-slate-300"><b><Term k="bare">{ui('scenarioTab.bareSoil', en)}</Term>:</b> {en ? rotation.bareSoil.detailEn : rotation.bareSoil.detail}</p> : null}
    {zarcUnknown.length ? <div className="mt-2 rounded-lg border border-amber-300/40 p-2 text-xs"><b>ZARC · N/D</b><ul className="mt-1 list-disc pl-4">{zarcUnknown.map((reason) => <li key={reason}>{reason}</li>)}</ul><p className="mt-1 text-lime-200">{ui('scenarioTab.checkMunicipalityCropYearCropAnd', en)}</p></div> : null}
    <section className="mt-2" aria-label={ui('scenarioTab.toValidate', en)}>
      <h4 className="mb-1 text-sm font-bold">{ui('decisionCards.whatToValidate', en)}</h4>
      {missing.length ? <ul className="m-0 list-disc pl-5 text-[13px]">{missing.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="m-0 text-[13px] text-slate-300">{ui('resultsDetails.noCriticalCatalogedGap', en)}</p>}
    </section>
    <section className="mt-2" aria-label={ui('scenarioComparisonTable.alignmentWithYourPriorities', en)}>
      <h4 className="mb-1 text-sm font-bold">{ui('decisionCards.yourPriorities', en)}</h4>
      {rotation.priorityAlignment?.length ? <ul className="m-0 list-none p-0 text-[13px]">{rotation.priorityAlignment.map((alignment) => { const view = alignmentDisplay(alignment, locale); return <li className="py-0.5" key={alignment.priority}><b>{view.icon} {view.priority}: {view.level}.</b> <span className="text-slate-300">{view.reason}</span></li>; })}</ul> : <p className="m-0 text-[13px] text-slate-300">N/D</p>}
    </section>
    <div className="mt-3 flex flex-wrap gap-2"><Link className="inline-flex min-h-10 items-center rounded-lg bg-lime-300 px-3 text-sm font-semibold text-slate-950 hover:bg-lime-200" href="/results?mode=advanced&plano=ajustar">{ui('rotationLab.changeCrop', en)}</Link>{rotation.baseline ? <Link className="inline-flex min-h-10 items-center rounded-lg border border-slate-600 px-3 text-sm font-semibold hover:border-lime-300" href="/farm/historico?edit=baseline">{ui('decisionCards.editBaseline', en)}</Link> : null}</div>
  </article>;
}
