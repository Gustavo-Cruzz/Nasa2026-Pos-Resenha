'use client';

import { Ban } from 'lucide-react';
import type { Level } from '@/components/methodology/content';
import { ui } from '@/lib/ui-text';

/** What the app does not do and the evidence levels, stated exactly as the code behaves. */
export function LimitsSection({ level, en }: { level: Level; en: boolean }) {
  const nots = [ui('limitsSection.noCropYieldOrSeasonalClimate', en), ui('limitsSection.noDrySpellProbabilityTheModel', en), ui('limitsSection.noCropWaterDemandEtcIrrigation', en), ui('limitsSection.noSoilLossNumberRusleThe', en), ui('limitsSection.noNumericScoreOrOverallCrop', en), ui('limitsSection.missingDataIsNeverOkIt', en)];
  const levels: Array<[string, string, string]> = [[ui('evidenceCenter.climateExploration', en), ui('limitsSection.nasaClimatePlusDocumentedCropRules', en), 'climate_exploration'], [ui('evidenceCenter.regionalContext', en), ui('limitsSection.alsoAMatchingMunicipalZarcRecord', en), 'regionally_contextualized'], [ui('limitsSection.localValidation', en), ui('limitsSection.reservedForTraceableFieldValidationNot', en), 'locally_validated']];
  return <div className="mt-12 grid gap-4 md:grid-cols-2">
    <section aria-labelledby="not-do" className="rounded-xl border border-amber-300/40 bg-amber-950/20 p-5">
      <h2 className="flex items-center gap-2 text-xl font-bold text-amber-100" id="not-do"><Ban aria-hidden="true" size={20} />{ui('limitsSection.whatWeDoNotDo', en)}</h2>
      <ul className="mt-3 grid gap-2 text-sm text-amber-50">{nots.map((item) => <li key={item}>• {item}</li>)}</ul>
    </section>
    <section aria-labelledby="evidence-levels" className="rounded-xl border border-slate-700 bg-slate-900/70 p-5">
      <h2 className="text-xl font-bold" id="evidence-levels">{ui('limitsSection.evidenceLevels', en)}</h2>
      <ol className="mt-3 grid gap-3 text-sm">{levels.map(([term, text, code], index) => <li className="flex gap-3" key={code}>
        <span aria-hidden="true" className="mt-0.5 flex gap-0.5">{[0, 1, 2].map((bar) => <span className={`h-4 w-1.5 rounded-sm ${bar <= index ? 'bg-lime-300' : 'bg-slate-700'}`} key={bar} />)}</span>
        <span><b className="text-lime-200">{term}</b>{level === 'technical' ? <code className="ml-2 text-xs text-slate-400">{code}</code> : null}<span className="block text-slate-300">{text}</span></span>
      </li>)}</ol>
    </section>
  </div>;
}
