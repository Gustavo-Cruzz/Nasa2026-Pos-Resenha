'use client';

import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

export function SkipLink() {
  const { locale } = useLocale();
  return <a className="skip-link" href="#main-content">{ui('skipLink.skipToContent', locale === 'en')}</a>;
}
