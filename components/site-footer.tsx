'use client';

import Link from 'next/link';
import { useLocale } from '@/components/locale-provider';

/** Secondary routes that are useful but outside the main journey: settings, guided demo, field stake and method. */
export function SiteFooter() {
  const { copy } = useLocale();
  const links = [
    { href: '/settings', label: copy.footer.settings },
    { href: '/demo', label: copy.footer.demo },
    { href: '/estaca', label: copy.footer.estaca },
    { href: '/methodology', label: copy.footer.methodology },
  ];
  return <footer className="border-t border-slate-800">
    <nav aria-label={copy.footer.label} className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
      <ul className="flex flex-wrap gap-x-5 gap-y-2">{links.map((link) => <li key={link.href}><Link className="inline-flex min-h-11 items-center text-slate-300 underline-offset-4 hover:text-lime-200 hover:underline" href={link.href}>{link.label}</Link></li>)}</ul>
      <p className="text-xs text-slate-400">{copy.footer.note}</p>
    </nav>
  </footer>;
}
