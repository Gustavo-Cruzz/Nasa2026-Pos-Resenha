'use client';

import type { SoilObservation } from '@/lib/schema';
import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

export const soilKindLabel = (kind: SoilObservation['kinds'][number], en: boolean) => ({ waterlogging: ui('soilObservationNote.standingWaterWaterlogging', en), compaction: ui('soilObservationNote.hardOrCompactedSoil', en), erosion: ui('soilObservationNote.erosionGulliesWashedSoil', en), dry_cracked: ui('soilObservationNote.veryDryOrCrackedSoil', en), salt_crust: ui('soilObservationNote.whitishOrSaltyCrust', en), discoloration: ui('soilObservationNote.stainsOrOddColor', en), other: ui('soilObservationNote.other', en) }[kind]);

/** What the producer reported about the soil, repeated back as declared; no diagnosis and no calculation uses it. */
export function SoilObservationNote({ observation }: { observation: SoilObservation }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  return <aside aria-label={ui('soilObservationNote.soilObservationByTheProducer', en)} className="mt-5 rounded-xl border border-amber-300/50 bg-amber-950/30 p-4 text-sm">
    <p className="font-bold">{ui('soilObservationNote.youReportedSomethingUnusualInThe', en)}</p>
    <p className="mt-1">{observation.kinds.map((kind) => soilKindLabel(kind, en)).join(' · ')}{observation.note ? ` — “${observation.note}”` : ''}</p>
    <p className="mt-2 text-xs text-slate-300">{ui('soilObservationNote.recordedAsYouToldItThe', en)}</p>
  </aside>;
}
