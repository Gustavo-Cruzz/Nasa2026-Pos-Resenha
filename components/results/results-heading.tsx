'use client';

import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

export function ResultsHeading() {
  const { locale, copy } = useLocale();
  return <><h1 className="page-title font-bold">{ui('resultsHeading.strategyComparison', locale === 'en')}</h1><p className="mt-3 max-w-3xl text-slate-300">{copy.compareSubtitle}</p></>;
}
