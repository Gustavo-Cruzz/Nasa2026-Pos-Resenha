'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { RotationLab } from '@/components/lab/rotation-lab';
import { useLocale } from '@/components/locale-provider';

/**
 * "Ajustar plano" as a side drawer over the comparison: a native modal <dialog> (focus stays inside, the page behind
 * is inert, Esc closes, focus returns to the opener). Nested dialogs (crop picker, evidence) close first on Esc.
 */
export function PlanDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { copy } = useLocale();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
      return () => { if (dialog.open) dialog.close(); opener?.focus(); };
    }
    return undefined;
  }, [open]);
  if (!open) return null;
  return <dialog
    aria-labelledby="plan-drawer-title"
    className="plan-drawer m-0 ml-auto h-dvh max-h-dvh w-full max-w-3xl overflow-y-auto border-l border-slate-700 bg-slate-950 p-0 text-slate-100 backdrop:bg-slate-950/70"
    ref={ref}
    onCancel={(event) => { if (ref.current?.querySelector('[role="dialog"]')) { event.preventDefault(); return; } event.preventDefault(); onClose(); }}
  >
    <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/95 px-4 py-3">
      <p className="text-sm font-semibold text-lime-200">{copy.plan.drawerHint}</p>
      <button aria-label={copy.plan.close} className="grid h-11 w-11 place-items-center rounded-lg border border-slate-600 hover:border-lime-300" type="button" onClick={onClose}><X aria-hidden="true" size={20} /></button>
    </div>
    <div className="px-4 pb-8 pt-4 sm:px-6"><RotationLab onClose={onClose} /></div>
  </dialog>;
}
