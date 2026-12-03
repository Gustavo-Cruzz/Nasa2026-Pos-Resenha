'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HomeScene } from '@/components/brand/home-scene';
import { DemoBrazilButton } from '@/components/demo-brazil-button';
import { useLocale } from '@/components/locale-provider';

export default function HomePage() {
  const { copy } = useLocale();
  const [first, second] = copy.heroTitle.split('. ').map((part, index, all) => (index < all.length - 1 ? `${part}.` : part));
  return <><section className="grid gap-10 py-6 md:grid-cols-2 md:items-center md:py-16">
    <div>
      <h1 className="home-title text-[2.25rem] font-bold leading-[1.08] tracking-tight text-cream sm:text-5xl lg:text-[3.5rem]"><span className="block">{first}</span><span className="block">{second}</span></h1>
      <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">{copy.tagline}</p>
      <div className="mt-8 flex flex-wrap items-center gap-3"><Button asChild><Link href="/farm">{copy.analyzeFarm}<ArrowRight aria-hidden="true" className="ml-2" size={18} /></Link></Button><DemoBrazilButton label={copy.demo.homeLink} variant="secondary" /></div>
    </div>
    <HomeScene />
  </section>
  <section aria-labelledby="estaca-teaser-title" className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-700 bg-slate-900/60 p-5 sm:flex-row sm:items-center sm:justify-between">
    <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-wide text-lime-200">{copy.estacaTeaser.eyebrow}</p><h2 className="mt-1 text-xl font-bold" id="estaca-teaser-title">{copy.estacaTeaser.title}</h2><p className="mt-1 text-sm text-slate-300">{copy.estacaTeaser.text}</p></div>
    <Button asChild className="shrink-0" variant="secondary"><Link href="/estaca">{copy.estacaTeaser.link}<ArrowRight aria-hidden="true" className="ml-2" size={16} /></Link></Button>
  </section></>;
}
