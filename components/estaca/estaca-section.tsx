'use client';

import dynamic from 'next/dynamic';
import { useLocale } from '@/components/locale-provider';
import { JoaoNote } from '@/components/joao/joao-note';
import { EstacaDevices } from '@/components/estaca/estaca-devices';
import { EstacaRequestForm } from '@/components/estaca/estaca-request-form';
import { ui } from '@/lib/ui-text';

const EstacaViewer = dynamic(() => import('@/components/estaca/estaca-viewer'), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="h-[420px] rounded-2xl border border-[#879c80] bg-[#e1ead7]" />,
});

const goto = (id: string) => (event: React.MouseEvent) => {
  const el = document.getElementById(id);
  if (!el) return;
  event.preventDefault();
  el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};

const Eyebrow = ({ children }: { children: string }) => <p className="text-xs font-bold tracking-[0.16em] text-lime-300"><span aria-hidden="true" className="mr-2 inline-block h-[7px] w-[7px] rounded-full bg-lime-300" />{children}</p>;

export function EstacaSection() {
  const { locale } = useLocale();
  const en = locale === 'en';
  const features = [['◒', ui('mapOverlay.soilMoisture', en), ui('estacaSection.theCapacitiveProbeTracksMoistureVariatio', en)], ['♨', ui('estacaSection.airTemperature', en), ui('estacaSection.theKy013SensorSitsIn', en)], ['◈', ui('estacaSection.rainDetection', en), ui('estacaSection.theFc37DetectsWetnessOn', en)]];
  return <div id="estaca">
    <JoaoNote
      happening={ui('estacaSection.thisStakeIsAPrototypeThat', en)}
      limit={ui('estacaSection.itIsAPrototypeAndThe', en)}
    />
    <section className="grid gap-10 py-10 md:grid-cols-2 md:items-center md:gap-14" aria-labelledby="estaca-title">
      <div>
        <Eyebrow>{ui('estacaSection.fieldMonitoring', en)}</Eyebrow>
        <h1 id="estaca-title" className="mt-4 text-3xl font-bold leading-tight tracking-tight text-cream sm:text-4xl lg:text-5xl">{ui('estacaSection.seeWhatHappensOnYourFarm', en)}</h1>
        <p className="mt-5 max-w-lg text-lg leading-8 text-slate-300">{ui('estacaSection.aStakeThatBringsTogetherSoil', en)}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href="#dispositivos" onClick={goto('dispositivos')} className="inline-flex items-center gap-3 rounded-lg bg-lime-300 px-4 py-3 font-bold text-slate-950 hover:bg-lime-200">{ui('estacaSection.seeDevices', en)} <span aria-hidden="true">↗</span></a>
          <a href="#solicitar" onClick={goto('solicitar')} className="text-sm text-cream hover:text-lime-300">{ui('estacaSection.requestAStake', en)} <span aria-hidden="true">→</span></a>
        </div>
      </div>
      <EstacaViewer />
    </section>
    <section aria-labelledby="estaca-features" className="border-t border-slate-800 py-12">
      <Eyebrow>{ui('estacaSection.whatTheStakeMeasures', en)}</Eyebrow>
      <h2 id="estaca-features" className="mt-4 text-3xl font-bold tracking-tight text-cream sm:text-4xl">{ui('estacaSection.threeReadingsOnePointInThe', en)}</h2>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">{features.map(([glyph, title, text]) => <article key={title} className="rounded-xl border border-slate-700 bg-slate-900/70 p-5"><span aria-hidden="true" className="text-2xl text-lime-300">{glyph}</span><h3 className="mt-2 text-lg font-bold text-cream">{title}</h3><p className="mt-1 text-slate-300">{text}</p></article>)}</div>
    </section>
    <EstacaDevices />
    <section id="solicitar" aria-labelledby="estaca-request" className="grid scroll-mt-24 gap-8 border-t border-slate-800 py-12 md:grid-cols-2 md:items-center">
      <div>
        <Eyebrow>{ui('estacaSection.takeItToTheField', en)}</Eyebrow>
        <h2 id="estaca-request" className="mt-4 text-3xl font-bold leading-tight tracking-tight text-cream sm:text-4xl">{ui('estacaSection.installAStakeOnYourProperty', en)}</h2>
        <p className="mt-4 text-slate-300">{ui('estacaSection.shareYourContactAndWhereYou', en)}</p>
      </div>
      <EstacaRequestForm />
    </section>
  </div>;
}
