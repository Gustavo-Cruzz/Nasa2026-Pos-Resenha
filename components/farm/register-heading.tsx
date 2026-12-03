'use client';

import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

export function RegisterHeading() {
  const { locale } = useLocale();
  return <h1 className="page-title mb-4 font-bold">{ui('registerHeading.talkWithJoaoAboutYourFarm', locale === 'en')}</h1>;
}
