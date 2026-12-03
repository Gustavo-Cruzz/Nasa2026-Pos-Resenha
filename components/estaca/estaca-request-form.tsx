'use client';

import { useState, type FormEvent } from 'react';
import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

const REQUEST_ENDPOINT = process.env.NEXT_PUBLIC_ESTACA_REQUEST_ENDPOINT ?? '';

export function EstacaRequestForm() {
  const { locale } = useLocale();
  const en = locale === 'en';
  const [state, setState] = useState('');
  const [busy, setBusy] = useState(false);
  const idle = REQUEST_ENDPOINT ? '' : (ui('estacaRequestForm.demoTheFormSimulatesSendingWithout', en));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!REQUEST_ENDPOINT) { setState(ui('estacaRequestForm.simulatedRequestNoDataWasSent', en)); form.reset(); return; }
    setBusy(true);
    setState(ui('estacaRequestForm.sending', en));
    try {
      const payload = Object.fromEntries(new FormData(form));
      const result = await fetch(REQUEST_ENDPOINT, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!result.ok) throw new Error('fail');
      form.reset();
      setState(ui('estacaRequestForm.requestSent', en));
    } catch { setState(ui('estacaRequestForm.couldNotSendPleaseTryAgain', en)); } finally { setBusy(false); }
  }

  const input = 'mt-1 w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-cream';
  return <form onSubmit={submit} className="grid gap-3 rounded-xl border border-slate-700 bg-slate-900/70 p-5">
    <h3 className="text-lg font-bold text-cream">{ui('estacaRequestForm.requestADevice', en)}</h3>
    <label className="grid text-sm text-slate-300">{ui('estacaRequestForm.name', en)}<input name="name" autoComplete="name" required maxLength={120} className={input} /></label>
    <label className="grid text-sm text-slate-300">{ui('estacaRequestForm.email', en)}<input type="email" name="email" autoComplete="email" required maxLength={160} className={input} /></label>
    <label className="grid text-sm text-slate-300">{ui('estacaRequestForm.propertyOrMunicipality', en)}<input name="farm" required maxLength={160} className={input} /></label>
    <button type="submit" disabled={busy} className="inline-flex items-center justify-center gap-3 rounded-lg bg-lime-300 px-4 py-3 font-bold text-slate-950 hover:bg-lime-200 disabled:opacity-60">{ui('estacaRequestForm.registerRequest', en)} <span aria-hidden="true">→</span></button>
    <p role="status" className="min-h-[1.3em] text-xs text-slate-400">{state || idle}</p>
  </form>;
}
