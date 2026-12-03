'use client';

import { useState, type ReactNode } from 'react';
import { useLocale } from '@/components/locale-provider';
import type { Level } from '@/components/methodology/content';
import { CrosswalkSection } from '@/components/methodology/crosswalk-section';
import { LevelSwitch } from '@/components/methodology/level-switch';
import { LimitsSection } from '@/components/methodology/limits-section';
import type { PilotExample } from '@/components/methodology/pilot-example';
import { PipelineDiagram } from '@/components/methodology/pipeline-diagram';
import { SlopeExplainer } from '@/components/methodology/slope-explainer';
import { SourceCards } from '@/components/methodology/source-cards';
import { WaterBalanceChart } from '@/components/methodology/water-balance-chart';
import { ui } from '@/lib/ui-text';

function Section({ id, kicker, title, lead, children }: { id: string; kicker: string; title: string; lead: string; children: ReactNode }) {
  return <section aria-labelledby={id} className="mt-14 min-w-0 [overflow-wrap:anywhere]">
    <p className="font-mono text-sm font-bold text-lime-300">{kicker}</p>
    <h2 className="mt-1 text-2xl font-bold" id={id}>{title}</h2>
    <p className="mt-2 max-w-3xl text-slate-300">{lead}</p>
    {children}
  </section>;
}

export function MethodologyView({ example }: { example: PilotExample | null }) {
  const { locale, copy } = useLocale();
  const en = locale === 'en';
  const [level, setLevel] = useState<Level>('simple');
  const tech = level === 'technical';
  return <section className="mx-auto min-w-0 max-w-6xl [overflow-wrap:anywhere]">
    <h1 className="page-title font-bold">{copy.methodTitle}</h1>
    <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">{ui('methodologyView.whatGoesInHowItIs', en)}</p>
    <LevelSwitch en={en} level={level} onChange={setLevel} />

    <Section id="m-pipeline" kicker="01" lead={tech
      ? (ui('methodologyView.liveNasaPowerDailyPointOr', en))
      : (ui('methodologyView.satellitesAndOfficialDataGoIn', en))}
      title={ui('methodologyView.fromSatelliteToResult', en)}>
      <PipelineDiagram en={en} level={level} />
    </Section>

    <Section id="m-water" kicker="02" lead={ui('methodologyView.doesRainCoverWhatTheAir', en)} title={ui('methodologyView.rainEt0TheWaterBalance', en)}>
      <WaterBalanceChart en={en} example={example} level={level} />
    </Section>

    <Section id="m-slope" kicker="03" lead={ui('methodologyView.slopeComesFromNasaSrtmElevation', en)} title={ui('methodologyView.reliefAndErosion', en)}>
      <SlopeExplainer en={en} level={level} />
    </Section>

    <Section id="m-sources" kicker="04" lead={ui('methodologyView.eachSourceWhatItGivesWhy', en)} title={ui('methodologyView.whereTheDataComesFrom', en)}>
      <SourceCards en={en} level={level} />
    </Section>

    <Section id="m-crosswalk" kicker="05" lead={ui('methodologyView.everyResourceSuggestedByTheNasa', en)} title={ui('methodologyView.challengeResourcesFieldshift', en)}>
      <CrosswalkSection en={en} level={level} />
    </Section>

    <LimitsSection en={en} level={level} />
    <p className="mt-8 text-sm text-slate-400">{copy.sources} {ui('methodologyView.challengeResourceMapDocsDataCrosswalk', en)}</p>
  </section>;
}
