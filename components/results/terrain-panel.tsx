'use client';

import { useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import type { AnalysisResult } from '@/lib/engine/types';
import { HOTSPOT_MIN_SLOPE_PCT, RELIEF_CLASSES, reliefLabel, type ReliefClassId, type TerrainContext } from '@/lib/terrain/terrain';
import { erosivityLabel } from '@/lib/climate/erosivity';
import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

const classColor: Record<ReliefClassId, string> = { flat: '#2f6f4f', gently_undulating: '#7bb661', moderately_undulating: '#e6d36a', undulating: '#e8a24a', strongly_undulating: '#d9663a', mountainous: '#9b2d2d' };
const SIZE = 260;

export function TerrainPanel({ data }: { data: AnalysisResult }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const terrain = data.terrain;
  const erosivity = data.climate.erosivity;
  const num = (value: number, digits = 1) => value.toLocaleString((en ? 'en-US' : 'pt-BR'), { maximumFractionDigits: digits });
  return <section aria-labelledby="terrain-heading" className="mt-6 rounded-xl border border-cyan-300/50 bg-slate-900 p-5">
    <h2 className="text-xl font-bold" id="terrain-heading">{ui('terrainPanel.reliefAndErosionContext', en)}</h2>
    <p className="mt-1 text-xs text-slate-300">{ui('terrainPanel.slopeFromNasaSrtmAndRainfall', en)}</p>
    {terrain?.status === 'available' ? <TerrainBody en={en} num={num} polygon={data.input.fieldBoundary} terrain={terrain} locale={locale} /> : <p className="mt-4 rounded-lg border border-slate-600 p-3 text-sm"><b>{ui('terrainPanel.reliefSrtm', en)}:</b> N/D — {ui('terrainPanel.thePublicElevationServiceDidNot', en)}</p>}
    <div className="mt-4 rounded-lg border border-slate-600 bg-slate-950/50 p-3 text-sm">
      <b>{ui('terrainPanel.rainfallErosivityArnoldusModifiedFournie', en)}:</b>{' '}
      {erosivity?.mfi !== null && erosivity?.mfi !== undefined && erosivity.classId ? <>{num(erosivity.mfi)} — {erosivityLabel(erosivity.classId, locale)} <span className="text-slate-400">({erosivity.validYears}/{erosivity.expectedYears} {ui('terrainPanel.completeYears', en)}; MFI = Σp²/P)</span></> : 'N/D'}
      <p className="mt-1 text-xs text-slate-300">{ui('terrainPanel.classes60VeryLow6090', en)}</p>
    </div>
    <p className="mt-4 rounded-lg border border-amber-300/50 bg-amber-950/30 p-3 text-sm"><b>{ui('terrainPanel.soilLossRusleND', en)}</b> {ui('terrainPanel.itNeedsSoilErodibilityKCover', en)}</p>
  </section>;
}

function TerrainBody({ terrain, polygon, en, num, locale }: { terrain: TerrainContext; polygon: AnalysisResult['input']['fieldBoundary']; en: boolean; num: (value: number, digits?: number) => string; locale: 'pt-BR' | 'en' }) {
  const shares = terrain.classShares.filter((item) => item.sharePct > 0);
  return <div className="mt-4">
    <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
      <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{ui('terrainPanel.elevation', en)}</dt><dd className="font-bold">{terrain.elevationM ? (terrain.elevationM.min === terrain.elevationM.max ? `${terrain.elevationM.min} m` : `${terrain.elevationM.min}–${terrain.elevationM.max} m`) : 'N/D'}</dd></div>
      <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{ui('terrainPanel.slopeMeanMax', en)}</dt><dd className="font-bold">{terrain.slopePct ? `${num(terrain.slopePct.mean)}% / ${num(terrain.slopePct.max)}%` : 'N/D'}</dd></div>
      <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{ui('terrainPanel.reliefHotspots', en, [HOTSPOT_MIN_SLOPE_PCT])}</dt><dd className="font-bold">{terrain.hotspots.count} {ui('terrainPanel.cells', en)} · {num(terrain.hotspots.sharePct)}%</dd></div>
      <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{ui('terrainPanel.sampleGrid', en)}</dt><dd className="font-bold">{terrain.gridSpacingM} m · {terrain.sampledCells} {terrain.sampledCells === 1 ? (ui('terrainPanel.cell', en)) : (ui('terrainPanel.cells', en))}</dd></div>
    </dl>
    <div className="mt-4 grid gap-4 md:grid-cols-[auto_1fr] md:items-start">
      {terrain.mode === 'polygon' && polygon ? <HotspotMap en={en} polygon={polygon} terrain={terrain} /> : <p className="max-w-xs rounded-lg border border-slate-600 p-3 text-xs text-slate-300">{ui('terrainPanel.noBoundarySlopeIsTheLocal', en)}</p>}
      <div>
        <h3 className="text-sm font-bold">{ui('terrainPanel.reliefClassesEmbrapa', en)}</h3>
        <ul className="mt-2 grid gap-1 text-sm">{RELIEF_CLASSES.map((item) => { const share = shares.find((entry) => entry.classId === item.id)?.sharePct ?? 0; return <li className="grid grid-cols-[1fr_auto] items-center gap-2" key={item.id}><span className="flex items-center gap-2"><span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm" style={{ background: classColor[item.id] }} />{reliefLabel(item.id, locale)} <span className="text-xs text-slate-400">({item.minPct}{item.maxPct === null ? '%+' : `–${item.maxPct}%`})</span></span><b>{num(share)}%</b></li>; })}</ul>
        <p className="mt-2 text-xs text-slate-400">{ui('terrainPanel.shareOfTheSampledCellsSrtm', en)}{terrain.coarse ? (ui('terrainPanel.thisBoundaryIsLargeSoThe', en)) : ''}</p>
      </div>
    </div>
    <p className="mt-3 text-xs text-slate-400"><a className="inline-flex items-center gap-1 underline" href={terrain.source.url} rel="noreferrer" target="_blank">{terrain.source.dataset}<ExternalLink aria-hidden="true" size={12} /></a> · NASA JPL (2013), doi:10.5067/MEASURES/SRTM/SRTMGL1.003</p>
  </div>;
}

function HotspotMap({ terrain, polygon, en }: { terrain: TerrainContext; polygon: NonNullable<AnalysisResult['input']['fieldBoundary']>; en: boolean }) {
  const geometry = useMemo(() => {
    const lngs = [...polygon.map(([lng]) => lng), ...terrain.cells.map((cell) => cell.lng)]; const lats = [...polygon.map(([, lat]) => lat), ...terrain.cells.map((cell) => cell.lat)];
    const midLat = (Math.min(...lats) + Math.max(...lats)) / 2; const k = Math.cos(midLat * Math.PI / 180);
    const cellLng = terrain.gridSpacingM / (111_320 * k); const cellLat = terrain.gridSpacingM / 111_320;
    const minX = (Math.min(...lngs) - cellLng / 2) * k; const maxX = (Math.max(...lngs) + cellLng / 2) * k; const minY = Math.min(...lats) - cellLat / 2; const maxY = Math.max(...lats) + cellLat / 2;
    const scale = SIZE / Math.max(maxX - minX, maxY - minY);
    const px = (lng: number) => (lng * k - minX) * scale; const py = (lat: number) => SIZE - (lat - minY) * scale;
    return { px, py, cell: terrain.gridSpacingM / 111_320 * scale, height: (maxY - minY) * scale, width: (maxX - minX) * scale };
  }, [polygon, terrain]);
  const outline = polygon.map(([lng, lat]) => `${geometry.px(lng)},${geometry.py(lat)}`).join(' ');
  return <figure className="m-0"><svg aria-label={ui('terrainPanel.reliefHotspotMapOfSampledCells', en, [terrain.hotspots.count, terrain.sampledCells, HOTSPOT_MIN_SLOPE_PCT])} className="max-w-full rounded-lg border border-slate-600 bg-slate-950" role="img" viewBox={`0 0 ${Math.max(geometry.width, 40)} ${Math.max(geometry.height, 40)}`} width={Math.min(SIZE, Math.max(geometry.width, 40))}>
    {terrain.cells.map((cell) => <rect fill={classColor[cell.classId]} height={geometry.cell} key={`${cell.row}-${cell.col}`} stroke={cell.hotspot ? '#ffffff' : 'none'} strokeDasharray={cell.hotspot ? '3 2' : undefined} strokeWidth={cell.hotspot ? 1.5 : 0} width={geometry.cell} x={geometry.px(cell.lng) - geometry.cell / 2} y={geometry.py(cell.lat) - geometry.cell / 2}><title>{`${cell.slopePct}%`}</title></rect>)}
    <polygon fill="none" points={outline} stroke="#7fd1e8" strokeWidth="2" />
  </svg><figcaption className="mt-1 text-xs text-slate-400">{ui('terrainPanel.dashedWhiteOutlineReliefHotspotSlope', en)}</figcaption></figure>;
}
