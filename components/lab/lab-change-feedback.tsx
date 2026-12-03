import type { LabChangeDelta } from '@/lib/lab/diff';
import { EvidenceIcon } from '@/components/pixel/evidence-icon';
import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

const stateLabel: Record<string, string> = { compatible: 'compatível', attention: 'atenção', unknown: 'desconhecido', yes: 'presente', no: 'não catalogado', observed: 'observado' };
const missingLabel: Record<string, string> = { crop: 'cultura da safra', temperature: 'faixa térmica', cycle: 'duração documentada', soil_ph: 'contexto de pH', previous_crop_family: 'família da cultura anterior' };

export function LabChangeFeedback({ delta, cropName, onEvidence, onUndo }: { delta: LabChangeDelta; cropName: string; onEvidence: () => void; onUndo: () => void }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const states = { compatible: ui('exportSummary.compatible', en), attention: ui('resultsBlocks.attention', en), unknown: ui('resultsBlocks.unknown', en), yes: ui('labChangeFeedback.present', en), no: ui('labChangeFeedback.notCataloged', en), observed: ui('labChangeFeedback.observed', en) };
  const missing = { crop: ui('labChangeFeedback.seasonCrop', en), temperature: ui('labChangeFeedback.thermalRange', en), cycle: ui('labChangeFeedback.documentedDuration', en), soil_ph: ui('labChangeFeedback.phContext', en), previous_crop_family: ui('labChangeFeedback.previousCropFamily', en) };
  const changed = delta.changes.filter((change) => change.direction !== 'unchanged').slice(0, 3);
  return <aside className="mt-3 rounded-lg border border-cyan-300/50 bg-cyan-500/10 p-3 text-sm text-cyan-50" aria-label={ui('labChangeFeedback.slotChangeEffect', en)} aria-live="polite" role="status">
    <p className="font-bold">{ui('labChangeFeedback.applied', en, [cropName])}</p>
    {changed.length ? <><p className="mt-2 text-xs font-semibold uppercase text-cyan-200">{ui('labChangeFeedback.changed', en)}</p><ul className="mt-1 space-y-1">{changed.map((change) => <li key={change.indicator}>✓ {change.label}: {states[change.before as keyof typeof states]} → {states[change.after as keyof typeof states]}</li>)}</ul></> : <p className="mt-2">{ui('labChangeFeedback.cropChangedAvailableIndicatorsRemainedTh', en)}</p>}
    {delta.evidenceStillMissing.length ? <><p className="mt-2 text-xs font-semibold uppercase text-amber-200">{ui('labChangeFeedback.stillUnknown', en)}</p><p className="mt-1 text-amber-50">? {delta.evidenceStillMissing.slice(0, 3).map((item) => missing[item as keyof typeof missing] ?? item).join(' · ')}</p></> : null}
    <div className="mt-3 flex flex-wrap gap-3"><button className="inline-flex min-h-10 items-center gap-2 font-semibold underline" type="button" onClick={onEvidence}><EvidenceIcon kind="source" size={16} />{ui('labChangeFeedback.viewEvidence', en)}</button><button className="min-h-10 font-semibold underline" type="button" onClick={onUndo}>{ui('locationExplorer.undo', en)}</button></div>
  </aside>;
}
