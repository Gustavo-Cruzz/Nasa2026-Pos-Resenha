'use client';

import { RotationSummaryCard } from '@/components/results/rotation-summary-card';
import { ScenarioStories } from '@/components/future-stories/scenario-stories';
import { JoaoFigure } from '@/components/joao/joao-figure';
import { useLocale } from '@/components/locale-provider';
import { buildFarmScenarioViews } from '@/lib/future-farm/adapter';
import { FARM_SCENE_DISCLAIMER } from '@/lib/future-farm/types';
import type { AnalysisResult } from '@/lib/engine/types';
import type { LabPlan } from '@/lib/lab';
import type { CroppingSystem } from '@/lib/intercrops';
import { ui } from '@/lib/ui-text';

type Props = { data: AnalysisResult; plan?: LabPlan; croppingSystems?: CroppingSystem[]; onAdvanced: () => void };

/** A farmer-facing reading of the existing result. It does not evaluate or rank strategies. */
export function SimpleComparison({ data, plan, croppingSystems, onAdvanced }: Props) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const scenarios = buildFarmScenarioViews({ analysis: data, currentPlan: plan, croppingSystems }, locale);
  return <section className="mt-6" aria-labelledby="simple-comparison-heading">
    <header className="flex max-w-3xl items-start gap-3"><JoaoFigure className="h-[96px] w-[64px] shrink-0" mood="happy" /><div className="relative min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-lime-300/30 bg-slate-900 p-3.5"><span aria-hidden="true" className="absolute -left-1.5 top-5 h-3 w-3 rotate-45 border-b border-l border-lime-300/30 bg-slate-900" /><p className="text-sm font-semibold text-lime-200">{ui('analysisResults.simpleComparison', en)}</p><h2 className="mt-1 text-2xl font-bold sm:text-3xl" id="simple-comparison-heading">{ui('simpleComparison.exploreYourPossibilities', en)}</h2><p className="mt-2 text-slate-100">{ui('simpleComparison.threeWaysToPlantYourField', en)}</p></div></header>
    <ScenarioStories demo={false} locale={locale} scenarios={scenarios} simple />
    <section className="mt-6 rounded-xl border border-slate-700 bg-slate-900/70 p-5"><h2 className="text-xl font-bold">{ui('simpleComparison.compareBeforeDeciding', en)}</h2><p className="mt-2 text-sm text-slate-300">{ui('simpleComparison.aKeepsYourDeclaredPlanB', en)}</p></section>
    <RotationSummaryCard data={data} onAdvanced={onAdvanced} />
    <p className="mt-8 border-t border-slate-800 pt-4 text-xs text-slate-400" data-testid="farm-scene-disclaimer-footer">{FARM_SCENE_DISCLAIMER[locale]}</p>
  </section>;
}
