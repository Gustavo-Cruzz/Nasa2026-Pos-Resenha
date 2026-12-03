'use client';

import Link from 'next/link';
import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/components/locale-provider';
import { alternativesDiversity } from '@/lib/farmer-profile';
import { cropDisplayName } from '@/lib/presentation';
import type { FarmerCropProfile } from '@/lib/schema';

/**
 * Explains why B and C cannot (or did not) differ from A and points to the only input that can change that:
 * the crops the producer accepts. It never fills the gap with crops the producer did not accept.
 */
export function AlternativesNotice({ profile, identical }: { profile?: FarmerCropProfile; identical: boolean }) {
  const { copy, locale } = useLocale();
  const diversity = alternativesDiversity(profile);
  if (!diversity.limited && !identical) return null;
  const crops = diversity.cropIds.map((id) => cropDisplayName(id, null, locale)).join(', ') || '—';
  return <aside aria-labelledby="alternatives-notice-title" className="mt-5 flex gap-3 rounded-xl border border-amber-300/60 bg-amber-950/20 p-4" role="note">
    <TriangleAlert aria-hidden="true" className="mt-0.5 shrink-0 text-amber-200" size={20} />
    <div className="min-w-0">
      <h2 className="font-bold text-amber-100" id="alternatives-notice-title">{diversity.limited ? copy.alternatives.limitedTitle : copy.alternatives.identicalTitle}</h2>
      <p className="mt-1 text-sm text-slate-200">{diversity.limited ? copy.alternatives.limitedBody(crops) : copy.alternatives.identicalBody}</p>
      <Button asChild className="mt-3" variant="secondary"><Link href="/farm/historico#minhas-culturas">{copy.alternatives.action}</Link></Button>
    </div>
  </aside>;
}
