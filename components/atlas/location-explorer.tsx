'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, Pentagon, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { atlasPointSchema, ATLAS_EXAMPLES, climateApiResponseSchema, type AtlasPoint, type AtlasPolygon, type ClimateApiResponse, type MapLayers } from '@/lib/atlas';
import type { PlaceMatch } from '@/lib/brazil/places';
import { Button } from '@/components/ui/button';
import { WorldMap } from '@/components/atlas/world-map';
import { MapOverlay } from '@/components/atlas/map-overlay';
import { useLiveWeather } from '@/components/atlas/use-live-weather';
import { PlaceSearch } from '@/components/atlas/place-search';
import { MonthlyChart, type MonthPoint } from '@/components/atlas/monthly-chart';
import { PlantingPanels } from '@/components/atlas/planting-panels';
import { ExploreExtrasProvider } from '@/components/atlas/explore-extras';
import { JoaoComment, JoaoLinesProvider } from '@/components/atlas/joao-panel';
import { LiveWeatherPanel } from '@/components/atlas/live-weather';
import { BoundarySummary } from '@/components/boundary/boundary-summary';
import { GeoJsonImport } from '@/components/boundary/geojson-import';
import { analyzeBoundary } from '@/lib/engine/boundary-context';
import type * as Leaflet from 'leaflet';
import { FarmWeatherFx, parseSim } from '@/components/atlas/farm-weather-fx';
import { PixelClimateHud } from '@/components/atlas/pixel-climate-hud';
import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

export type Climate = Extract<ClimateApiResponse, { status: 'ok' }>;
type ClimateState = { kind: 'idle' } | { kind: 'loading' } | { kind: 'ready'; data: Climate } | { kind: 'error'; message: string };
const MONTHS = { 'pt-BR': ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] } as const;
const oneDecimal = (value: number, en: boolean) => value.toLocaleString((en ? 'en-US' : 'pt-BR'), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/** Opening view: a farming hub in western Bahia, so the page is never empty. */
const BAHIA: AtlasPoint = { label: 'Luís Eduardo Magalhães (BA)', latitude: -12.1979, longitude: -46.0192 };
const coordinateLabel = (point: AtlasPoint) => `${point.latitude.toFixed(4)}, ${point.longitude.toFixed(4)}`;

export function LocationExplorer() {
  const { locale } = useLocale();
  const en = locale === 'en';
  // Hidden demo switch: /explore?simular=vento|chuva|calor|nuvens|calmo forces a farm weather effect regardless of the real weather.
  const simParam = useSearchParams().get('simular');
  const fxSim = parseSim(simParam);
  const [point, setPoint] = useState<AtlasPoint | null>(BAHIA);
  const [latitude, setLatitude] = useState(String(BAHIA.latitude));
  const [longitude, setLongitude] = useState(String(BAHIA.longitude));
  const [state, setState] = useState<ClimateState>({ kind: 'loading' });
  const [polygon, setPolygon] = useState<AtlasPolygon>([]);
  const [drawingPolygon, setDrawingPolygon] = useState(false);
  const polygonBeforeDrawing = useRef<AtlasPolygon>([]);
  const startDrawing = () => { polygonBeforeDrawing.current = polygon; setPolygon([]); setDrawingPolygon(true); };
  const finishDrawing = () => { if (polygon.length < 3) setPolygon(polygonBeforeDrawing.current); setDrawingPolygon(false); };
  const cancelDrawing = () => { setPolygon(polygonBeforeDrawing.current); setDrawingPolygon(false); };
  const [layers, setLayers] = useState<MapLayers>({ smap: false, rain: false, modis: false });
  const [leafletMap, setLeafletMap] = useState<Leaflet.Map | null>(null);
  const requestId = useRef(0);
  const live = useLiveWeather(point);
  const sideRef = useRef<HTMLDivElement>(null);
  const scrollToSide = useRef(false);

  const settle = useCallback((next: AtlasPoint) => {
    const id = ++requestId.current;
    return requestClimate(next, en).then((data) => { if (id === requestId.current) setState({ kind: 'ready', data }); }, (error: unknown) => { if (id === requestId.current) setState({ kind: 'error', message: error instanceof Error ? error.message : ui('locationExplorer.couldNotLoadNasaPowerData', en) }); });
  }, [en]);
  const fetchClimate = useCallback((next: AtlasPoint) => { setState({ kind: 'loading' }); return settle(next); }, [settle]);
  // Opening view: Bahia is already selected (state starts as "loading") and its climate loads right away.
  useEffect(() => { void settle(BAHIA); }, [settle]);
  // On narrow screens the side column sits below the map: after a city search, bring it into view once its data has loaded.
  useEffect(() => {
    if (state.kind !== 'ready' || !scrollToSide.current) return;
    scrollToSide.current = false;
    if (!window.matchMedia('(max-width: 1023px)').matches) return;
    sideRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }, [state]);

  const setSelectedPoint = useCallback((next: AtlasPoint) => {
    setPoint(next); setLatitude(String(next.latitude)); setLongitude(String(next.longitude)); void fetchClimate(next);
    // A point picked on the map has no name yet: ask which municipality contains it.
    if (!next.label) void fetch(`/api/places?lat=${next.latitude}&lon=${next.longitude}`).then((response) => response.json() as Promise<{ status: string; municipality?: { name: string; uf: string } | null }>).then((body) => {
      const found = body.status === 'ok' ? body.municipality : null;
      if (found) setPoint((current) => current && current.latitude === next.latitude && current.longitude === next.longitude ? { ...current, label: `${found.name} (${found.uf})` } : current);
    }).catch(() => { /* the point simply keeps showing coordinates */ });
  }, [fetchClimate]);
  const pickPlace = (place: PlaceMatch) => { scrollToSide.current = true; setSelectedPoint({ latitude: place.latitude, longitude: place.longitude, label: `${place.name} (${place.uf})` }); };
  const importBoundary = (boundary: AtlasPolygon) => { setPolygon(boundary); setDrawingPolygon(false); const center = analyzeBoundary(boundary).centroid; if (center) setSelectedPoint({ latitude: Number(center.latitude.toFixed(6)), longitude: Number(center.longitude.toFixed(6)) }); };
  const submitCoordinates = () => { const parsed = atlasPointSchema.safeParse({ latitude: Number(latitude), longitude: Number(longitude) }); if (!parsed.success) { setState({ kind: 'error', message: ui('locationExplorer.enterLatitudeBetween90And90', en) }); return; } setSelectedPoint(parsed.data); };
  return <section className="grid gap-4">
    <PlaceSearch onPick={pickPlace} />
    <div className="atlas-layout-d">
      <div className="relative">
        <WorldMap point={point} polygon={polygon} drawingPolygon={drawingPolygon} layers={layers} onPointChange={setSelectedPoint} onPolygonChange={setPolygon} onDrawFinish={finishDrawing} onMapReady={setLeafletMap} pointZoom={typeof window !== 'undefined' && window.innerWidth < 640 ? 14 : 15} />
        {point ? <MapOverlay coordinates={coordinateLabel(point)} layers={layers} name={point.label ?? (ui('locationExplorer.pointOnTheMap', en))} onToggle={(layer) => setLayers((current) => ({ ...current, [layer]: !current[layer] }))} /> : null}
        <FarmWeatherFx drawing={drawingPolygon} en={en} live={live} map={leafletMap} onDraw={startDrawing} point={point} polygon={polygon} sim={fxSim} />{drawingPolygon ? <DrawToolbar count={polygon.length} en={en} onCancel={cancelDrawing} onFinish={finishDrawing} onUndo={() => setPolygon((current) => current.slice(0, -1))} /> : <PixelClimateHud en={en} onRetry={() => { if (point) void fetchClimate(point); }} state={state} />}
      </div>
      <div className="atlas-side-col" ref={sideRef}>
        <div className="atlas-side-body">
      <ExploreExtrasProvider point={point}>
        <aside aria-live="polite" className="atlas-panel" id="explore-data-panel">
          {!point ? <p className="text-slate-300">{ui('locationExplorer.searchACityOrTapThe', en)}</p> : <>
            <h2 className="text-2xl font-bold leading-tight">{point.label ?? (ui('locationExplorer.pointOnTheMap', en))}</h2>
            <p className="mt-1 font-mono text-xs text-slate-400">{coordinateLabel(point)}</p>
            {state.kind === 'loading' ? <PanelSkeleton label={ui('locationExplorer.loadingNasaClimateHistory', en)} /> : null}
            {state.kind === 'error' ? <div className="mt-5 rounded-lg border border-amber-300/50 bg-amber-950/30 p-3"><p className="flex gap-2 text-amber-100"><AlertCircle aria-hidden="true" className="mt-0.5 shrink-0" size={18} />{state.message}</p><Button className="mt-3" type="button" variant="secondary" onClick={() => void fetchClimate(point)}><RefreshCw aria-hidden="true" size={16} />{ui('locationExplorer.tryAgain', en)}</Button></div> : null}
            {state.kind === 'ready' ? <JoaoLinesProvider climate={state.data} point={point}>
              <ClimateView data={state.data} en={en} />
              <PlantingPanels data={state.data} en={en} />
            </JoaoLinesProvider> : null}
            <LiveWeatherPanel state={live} />
            <p className="mt-6 text-sm text-slate-300">{ui('locationExplorer.wantToFollowYourOwnFarm', en)}{' '}<Link className="font-semibold text-lime-300 underline underline-offset-2 hover:text-lime-200" href="/farm">{ui('locationExplorer.registerItInMyFarm', en)}</Link></p>
          </>}
        </aside>
      </ExploreExtrasProvider>
        </div>
      </div>

    </div>
    <details className="rounded-xl border border-slate-700 bg-slate-900/60 p-4">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><SlidersHorizontal aria-hidden="true" size={16} />{ui('locationExplorer.moreOptions', en)}</summary>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><label className="text-sm">Latitude<input aria-label="Latitude" className="mt-1 block w-full rounded-lg border border-slate-600 bg-slate-950 p-2.5" inputMode="decimal" value={latitude} onChange={(event) => setLatitude(event.target.value)} /></label><label className="text-sm">Longitude<input aria-label="Longitude" className="mt-1 block w-full rounded-lg border border-slate-600 bg-slate-950 p-2.5" inputMode="decimal" value={longitude} onChange={(event) => setLongitude(event.target.value)} /></label><Button className="self-end" type="button" onClick={submitCoordinates}>{ui('locationExplorer.goToPoint', en)}</Button></div>
      <div aria-label={ui('locationExplorer.locationExamples', en)} className="mt-3 flex flex-wrap gap-2">{ATLAS_EXAMPLES.map((example) => <Button key={example.label} type="button" variant="secondary" onClick={() => setSelectedPoint(example)}>{example.label}</Button>)}</div>
      <div className="mt-4 flex flex-wrap gap-2"><Button aria-pressed={drawingPolygon} type="button" variant="secondary" onClick={() => (drawingPolygon ? finishDrawing() : startDrawing())}><Pentagon aria-hidden="true" size={16} />{drawingPolygon ? (ui('locationExplorer.finishArea', en)) : (ui('locationExplorer.drawExploratoryArea', en))}</Button>{polygon.length ? <Button type="button" variant="secondary" onClick={() => { setPolygon([]); setDrawingPolygon(false); }}>{ui('locationExplorer.clearArea', en)}</Button> : null}<GeoJsonImport onImport={importBoundary} /></div>
      {drawingPolygon ? <p className="mt-3 text-sm text-lime-100" role="status">{ui('locationExplorer.clickTheMapToAddVertices', en, [polygon.length])}</p> : null}
      {polygon.length >= 3 ? <div className="mt-3"><BoundarySummary boundary={polygon} compact /><p className="mt-2 text-xs text-slate-400">{ui('locationExplorer.exploratoryBoundaryDrawnOrImportedIt', en)}</p></div> : null}
    </details>
    <p className="text-xs text-slate-400">{ui('locationExplorer.historicalNasaPowerClimateNotA', en)} <Link className="underline" href="/methodology">{ui('locationExplorer.howItWorks', en)}</Link></p>
  </section>;
}

/** Placeholder blocks with the shape of the results, so the panel does not jump when the data arrives. */
export function PanelSkeleton({ label }: { label: string }) {
  const block = 'rounded-lg bg-slate-800/70 motion-reduce:animate-none animate-pulse';
  return <div aria-live="polite" className="mt-5" role="status"><p className="text-sm text-slate-300">{label}</p><div aria-hidden="true" className="mt-3 grid gap-2"><div className="grid grid-cols-2 gap-2"><div className={`${block} h-16`} /><div className={`${block} h-16`} /></div><div className={`${block} h-44`} /><div className="grid grid-cols-2 gap-2"><div className={`${block} h-12`} /><div className={`${block} h-12`} /></div></div></div>;
}

export function ClimateView({ data, en }: { data: Climate; en: boolean }) {
  const names = MONTHS[(en ? 'en' : 'pt-BR')];
  const currentMonth = new Date().getMonth() + 1;
  const rain = new Map(data.climateSummary.historicalPrecipitationByMonth.map((item) => [item.month, item.medianTotalMm]));
  const points: MonthPoint[] = Array.from({ length: 12 }, (_, index) => { const month = index + 1; const item = data.climateSummary.monthly.find((entry) => entry.month === month); const prev = data.climateSummary.lastYear?.months.find((entry) => entry.month === month); return { month, rainMm: rain.get(month) ?? null, tempC: item?.tmeanMedianC ?? null, prevRainMm: prev?.rainTotalMm ?? null, prevTempC: prev?.tmeanMedianC ?? null }; });
  const previousYear = data.climateSummary.lastYear?.year;
  const history = `${data.provenance.period.start.slice(0, 4)}–${data.provenance.period.end.slice(0, 4)}`;
  const now = points[currentMonth - 1];
  const wet = points.filter((p) => p.rainMm !== null).sort((a, b) => (b.rainMm ?? 0) - (a.rainMm ?? 0));
  const hot = points.filter((p) => p.tempC !== null).sort((a, b) => (b.tempC ?? 0) - (a.tempC ?? 0));
  const fact = (label: string, value: string) => <div className="rounded-lg bg-slate-950/60 p-3"><dt className="text-xs text-slate-400">{label}</dt><dd className="mt-0.5 font-semibold">{value}</dd></div>;
  return <div className="mt-5">
    <p className="text-sm font-semibold text-lime-200">{ui('locationExplorer.typicalIn', en, [names[currentMonth - 1]])}</p>
    <dl className="mt-2 grid grid-cols-2 gap-2">
      <div className="rounded-lg border border-cyan-300/30 bg-slate-950/60 p-3"><dt className="text-xs text-slate-400">{ui('liveWeather.temperature', en)}</dt><dd className="mt-0.5 text-2xl font-bold text-cyan-200">{now.tempC === null ? 'N/D' : `${oneDecimal(now.tempC, en)} °C`}</dd></div>
      <div className="rounded-lg border border-cyan-300/30 bg-slate-950/60 p-3"><dt className="text-xs text-slate-400">{ui('locationExplorer.rainInTheMonth', en)}</dt><dd className="mt-0.5 text-2xl font-bold text-cyan-200">{now.rainMm === null ? 'N/D' : `${Math.round(now.rainMm)} mm`}</dd></div>
    </dl>
    <div className="mt-5"><MonthlyChart currentMonth={currentMonth} history={ui('locationExplorer.median', en, [history])} points={points} previousYear={previousYear} /></div>
    {wet.length >= 2 || hot.length >= 2 ? <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
      {wet.length >= 2 ? fact(ui('locationExplorer.rainiestMonth', en), `${names[wet[0].month - 1]} · ${Math.round(wet[0].rainMm ?? 0)} mm`) : null}
      {wet.length >= 2 ? fact(ui('locationExplorer.driestMonth', en), `${names[wet[wet.length - 1].month - 1]} · ${Math.round(wet[wet.length - 1].rainMm ?? 0)} mm`) : null}
      {hot.length >= 2 ? fact(ui('locationExplorer.warmestMonth', en), `${names[hot[0].month - 1]} · ${oneDecimal(hot[0].tempC ?? 0, en)} °C`) : null}
      {hot.length >= 2 ? fact(ui('locationExplorer.coolestMonth', en), `${names[hot[hot.length - 1].month - 1]} · ${oneDecimal(hot[hot.length - 1].tempC ?? 0, en)} °C`) : null}
    </dl> : null}
    <div className="mt-4 flex flex-col"><JoaoComment id="typical-month" /></div>
    <p className="mt-4 text-xs text-slate-400">NASA POWER · {data.provenance.period.start.slice(0, 4)}–{data.provenance.period.end.slice(0, 4)} · {ui('locationExplorer.medianOfTheHistoricalYears', en)}. <a className="underline" href={data.provenance.sourceUrl} rel="noreferrer" target="_blank">{ui('locationExplorer.source', en)}</a></p>
  </div>;
}


export async function requestClimate(next: AtlasPoint, en: boolean): Promise<Climate> {
  const today = new Date();
  const query = `lat=${encodeURIComponent(next.latitude)}&lon=${encodeURIComponent(next.longitude)}&month=${today.getMonth() + 1}&day=${today.getDate()}`;
  const response = await fetch(`/api/climate?${query}`);
  const parsed = climateApiResponseSchema.safeParse(await response.json());
  if (!parsed.success) throw new Error(ui('locationExplorer.invalidClimateResponse', en));
  if (parsed.data.status === 'error') throw new Error(parsed.data.message);
  return parsed.data;
}

export function DrawToolbar({ count, en, onUndo, onFinish, onCancel }: { count: number; en: boolean; onUndo: () => void; onFinish: () => void; onCancel: () => void }) {
  const ready = count >= 3;
  const button = 'border-2 px-3 py-1.5 font-mono text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40';
  return <div className="absolute left-3 right-14 bottom-8 z-[1000] mx-auto flex w-fit flex-wrap items-center justify-center gap-2 border-2 border-lime-300 bg-slate-950/90 p-2 shadow-[4px_4px_0_0_rgba(0,0,0,0.6)]" role="toolbar" aria-label={ui('locationExplorer.areaDrawing', en)}>
    <p className="px-1 font-mono text-xs text-lime-100" role="status">{ready ? (ui('locationExplorer.verticesClickTheFirstOneOr', en, [count])) : (ui('locationExplorer.clickTheMapToAddVertices2', en, [count]))}</p>
    <button className={`${button} border-slate-500 text-slate-100`} disabled={count === 0} type="button" onClick={onUndo}>{ui('locationExplorer.undo', en)}</button>
    <button className={`${button} border-lime-300 bg-lime-300 text-slate-950`} disabled={!ready} type="button" onClick={onFinish}>{ui('locationExplorer.finish', en)}</button>
    <button className={`${button} border-slate-500 text-slate-100`} type="button" onClick={onCancel}>{ui('locationExplorer.cancel', en)}</button>
  </div>;
}
