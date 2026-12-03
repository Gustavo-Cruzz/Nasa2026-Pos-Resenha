'use client';

import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

export function ExploreHeading() {
  const { locale } = useLocale();
  const en = locale === 'en';
  return <><h1 className="page-title font-bold">{ui('exploreHeading.exploreARegion', en)}</h1><p className="mt-3 mb-6 max-w-3xl text-slate-300">{ui('exploreHeading.exploreAnyPlaceNasaHistoricalClimate', en)}</p></>;
}
