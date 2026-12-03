'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { loadDraft, saveDraft } from '@/lib/storage';
import { BRAZIL_DEMO_INPUT, BRAZIL_DEMO_LABEL, isBrazilDemoInput } from '@/lib/demo/brazil-demo';
import { useLocale } from '@/components/locale-provider';

/** Opens the comparison with the Rio Verde example; asks before replacing a producer's own draft in this browser. */
export function startBrazilDemo(confirmReplace: (message: string) => boolean, message: string): boolean {
  const existing = loadDraft();
  if (existing && !isBrazilDemoInput(existing.data) && !confirmReplace(message)) return false;
  saveDraft(BRAZIL_DEMO_INPUT);
  try { window.localStorage.setItem('field-shift:atlas-point', JSON.stringify({ ...BRAZIL_DEMO_INPUT.location, label: BRAZIL_DEMO_LABEL })); } catch { /* storage unavailable */ }
  return true;
}

export function DemoBrazilButton({ variant = 'primary', label }: { variant?: 'primary' | 'secondary'; label?: string }) {
  const router = useRouter();
  const { copy } = useLocale();
  const start = () => { if (startBrazilDemo((text) => window.confirm(text), copy.demo.replaceConfirm)) router.push('/results?demo=brasil'); };
  return <Button type="button" variant={variant} onClick={start}>{label ?? copy.demoBrazil}</Button>;
}
