'use client';

import { useMemo } from 'react';
import { analyzeBoundary } from '@/lib/engine/boundary-context';
import type { FieldBoundary, WaterPoint } from '@/lib/schema';
import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

export const waterKindLabel = (kind: WaterPoint['kind'], en: boolean) => ({ well: ui('boundarySummary.well', en), river: ui('boundarySummary.river', en), reservoir: ui('boundarySummary.reservoirPond', en), other: ui('boundarySummary.other', en) }[kind]);

/** Same spatial facts everywhere the boundary appears (Atlas, Farm, Results); no ownership or field claim. */
export function BoundarySummary({ boundary, waterPoint, compact = false }: { boundary: FieldBoundary; waterPoint?: WaterPoint; compact?: boolean }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const analysis = useMemo(() => analyzeBoundary(boundary), [boundary]);
  if (analysis.status !== 'spatial_context') return null;
  const smap = analysis.smapHistorical;
  const relation = smap.spatialInterpretation === 'coarser_than_boundary'
    ? ui('boundarySummary.smallerThanOneNominal9Km', en)
    : ui('boundarySummary.maySpanSeveralNominal9Km', en);
  return <section aria-label={ui('boundarySummary.boundarySummary', en)} className="rounded-lg border border-cyan-300/40 bg-cyan-500/10 p-4 text-sm">
    <dl className={`grid gap-3 ${compact ? 'sm:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
      <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{ui('boundarySummary.approxArea', en)}</dt><dd className="font-bold">{analysis.areaHa ?? 'N/D'} ha</dd></div>
      <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{ui('boundarySummary.centroid', en)}</dt><dd className="font-mono font-bold">{analysis.centroid ? `${analysis.centroid.latitude.toFixed(5)}, ${analysis.centroid.longitude.toFixed(5)}` : 'N/D'}</dd></div>
      <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{ui('boundarySummary.vertices', en)}</dt><dd className="font-bold">{analysis.vertexCount}</dd></div>
      <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">SMAP L4 · 9 km</dt><dd className="font-bold">{ui('boundarySummary.historicalSeriesND', en)}</dd></div>
    </dl>
    <p className="mt-3 text-slate-200">{relation}</p>
    <p className="mt-2 text-xs text-slate-300">{ui('boundarySummary.nDRequiresEarthdataPreprocessingA', en)}</p>
    {waterPoint ? <p className="mt-2 text-xs text-slate-300"><b>{ui('boundarySummary.waterPointDeclaredByTheProducer', en)}:</b> {waterKindLabel(waterPoint.kind, en)}{waterPoint.label ? ` — ${waterPoint.label}` : ''}. {ui('boundarySummary.declaredContextOnlyNoFlowAutonomy', en)}</p> : null}
    {compact ? null : <p className="mt-2 text-xs text-slate-400">{ui('boundarySummary.thePolygonIsSpatialContextIt', en)}</p>}
  </section>;
}
