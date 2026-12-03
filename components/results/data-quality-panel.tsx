import type { DataClassification, DataQualityRecord } from '@/lib/engine/types';
import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

const pt: Record<DataClassification, string> = { measured: 'medido', observed: 'observado', estimated: 'estimado', derived: 'derivado', scenario: 'cenário', unknown: 'desconhecido' };

export function DataQualityPanel({ records }: { records?: DataQualityRecord[] }) {
  const { locale } = useLocale(); const en = locale === 'en'; const labels: Record<DataClassification, string> = { measured: ui('dataQualityPanel.measured', en), observed: ui('labChangeFeedback.observed', en), estimated: ui('dataQualityPanel.estimated', en), derived: ui('dataQualityPanel.derived', en), scenario: ui('season.scenario', en), unknown: ui('resultsBlocks.unknown', en) };
  if (!records?.length) return null;
  return <section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-5" aria-labelledby="data-quality-heading"><h2 className="text-xl font-bold" id="data-quality-heading">{ui('dataQualityPanel.dataStatusAndDerivations', en)}</h2><p className="mt-2 text-sm text-slate-300">{ui('dataQualityPanel.eachLayerStatesWhetherItIs', en)}</p><div className="mt-4 grid gap-3 md:grid-cols-2">{records.map((record) => <article className="rounded-lg border border-slate-700 p-3" key={record.id}><p className="font-semibold">{record.label} <span className="text-xs text-lime-200">· {labels[record.classification]}</span></p>{record.formula ? <p className="mt-1 text-xs text-slate-300"><b>{ui('dataQualityPanel.method', en)}:</b> {record.formula}</p> : null}{record.unit ? <p className="mt-1 text-xs text-slate-300"><b>{ui('dataQualityPanel.unit', en)}:</b> {record.unit}</p> : null}<p className="mt-1 text-xs text-slate-300"><b>{ui('dataQualityPanel.inputs', en)}:</b> {record.inputs.length ? record.inputs.join(', ') : 'N/D'}</p>{record.uncertainty ? <p className="mt-1 text-xs text-slate-300"><b>{ui('dataQualityPanel.uncertainty', en)}:</b> {record.uncertainty}</p> : null}<p className="mt-1 text-xs text-amber-100">{record.limitations.join(' ')}</p></article>)}</div></section>;
}
