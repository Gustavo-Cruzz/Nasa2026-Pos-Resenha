'use client';

import Link from 'next/link';
import { JoaoFigure } from '@/components/joao/joao-figure';
import { useLocale } from '@/components/locale-provider';
import type { AnalysisResult } from '@/lib/engine/types';
import { historyLine, prioritiesLine, systemsLine } from '@/lib/rotation-timeline/text';
import { ui } from '@/lib/ui-text';

export function SummaryHeader({ data }: { data: AnalysisResult }) {
  const { locale } = useLocale(); const en = locale === 'en';
  const systems = systemsLine(data, locale); const priorities = prioritiesLine(data, locale);
  return <header className="mt-6">
    <div className="flex max-w-3xl items-start gap-3"><JoaoFigure className="h-[96px] w-[64px] shrink-0" mood="happy" /><div className="relative min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-lime-300/30 bg-slate-900 p-3.5"><span aria-hidden="true" className="absolute -left-1.5 top-5 h-3 w-3 rotate-45 border-b border-l border-lime-300/30 bg-slate-900" /><p className="text-sm font-semibold text-lime-200">{ui('analysisResults.advancedComparison', en)}</p><h2 className="mt-1 text-2xl font-bold sm:text-3xl">{ui('summaryHeader.rotationOverTheNext2Years', en)}</h2><p className="mt-2 text-sm text-slate-100">{ui('summaryHeader.hereIsHowISeeIt', en)}</p></div></div>
    <p className="mt-2 text-[13px] text-slate-300">
      <b className="text-slate-100">{ui('summaryHeader.youGrew', en)}:</b> {historyLine(data, locale)} · <b className="text-slate-100">{ui('summaryHeader.declaredSystems', en)}:</b> {systems.length ? systems.join('; ') : (ui('summaryHeader.none', en))} · <b className="text-slate-100">{ui('decisionCards.yourPriorities', en)}:</b> {priorities.length ? priorities.join(', ') : 'N/D'} · <Link className="font-semibold text-cyan-200 underline" href="/farm/historico">{ui('summaryHeader.editFarmData', en)}</Link>
    </p>
  </header>;
}
