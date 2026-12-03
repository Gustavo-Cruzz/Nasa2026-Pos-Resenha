'use client';

import { useLocale } from '@/components/locale-provider';
import type { DecisionSummary } from '@/lib/engine/decision-summary';

const BADGE = { A: 'bg-slate-200 text-slate-950', B: 'bg-lime-300 text-slate-950', C: 'bg-sky-300 text-slate-950' } as const;

/** Decision-first opening of /results: one row per scenario with what changes, the main care and the open gap. */
export function DecisionSummaryCard({ summary }: { summary: DecisionSummary }) {
  const { copy } = useLocale();
  const text = copy.decision;
  return <section aria-labelledby="decision-summary-title" className="mt-5 rounded-xl border border-slate-700 bg-slate-900/70 p-4 sm:p-5" data-readable>
    <h2 className="text-xl font-bold" id="decision-summary-title">{text.title}</h2>
    <p className="mt-1 text-sm text-slate-300">{text.intro}</p>
    <ol className="mt-4 grid gap-3 lg:grid-cols-3">{summary.lines.map((line) => <li className="rounded-lg border border-slate-700 bg-slate-950/40 p-3" key={line.id}>
      <p className="flex items-center gap-2 font-bold"><span aria-hidden="true" className={`grid h-7 w-7 place-items-center rounded-md text-sm ${BADGE[line.id]}`}>{line.id}</span><span><span className="sr-only">{text.scenario} {line.id}: </span>{line.title}</span></p>
      <dl className="mt-3 grid gap-2 text-sm">
        <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{text.change}</dt><dd className="text-slate-100">{line.change}</dd></div>
        <div><dt className="text-xs font-semibold uppercase tracking-wide text-amber-200">{text.care}</dt><dd className={line.care ? 'text-slate-100' : 'text-slate-400'}>{line.care ?? text.careNotRecorded}</dd></div>
        <div><dt className="text-xs font-semibold uppercase tracking-wide text-sky-200">{text.unknown}</dt><dd className={line.unknown ? 'text-slate-100' : 'text-slate-400'}>{line.unknown ?? text.unknownNotRecorded}</dd></div>
      </dl>
    </li>)}</ol>
  </section>;
}
