'use client';

import { Cloud, CloudRain, Droplets, Gauge, Thermometer, Wind } from 'lucide-react';
import { compassPoint } from '@/lib/weather/open-meteo';
import type { LiveState } from '@/components/atlas/use-live-weather';
import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

const num = (value: number | null, digits = 0) => value === null ? 'N/D' : value.toFixed(digits).replace('.', ',');
const clock = (iso: string) => iso.slice(11, 16);

function Pulse() { return <span aria-hidden="true" className="inline-block h-2 w-2 animate-pulse rounded-full bg-cyan-300" />; }

/** Full panel section: the conditions right now at the chosen point. */
export function LiveWeatherPanel({ state }: { state: LiveState }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const decimal = (value: number | null, digits = 0) => en ? (value === null ? 'N/A' : value.toFixed(digits)) : num(value, digits);
  if (state.kind === 'loading') return <p className="mt-5 text-sm text-slate-300" role="status">{ui('liveWeather.loadingLiveConditions', en)}</p>;
  if (state.kind === 'error') return <p className="mt-5 rounded-lg border border-amber-300/40 bg-amber-950/20 p-3 text-sm text-amber-100">{ui('liveWeather.liveWeatherIsUnavailableRightNow', en)}</p>;
  const w = state.weather;
  const tiles = [
    { icon: Thermometer, label: ui('liveWeather.temperature', en), value: `${decimal(w.temperatureC, 1)} °C`, note: w.apparentC === null ? undefined : `${ui('liveWeather.feelsLike', en)} ${decimal(w.apparentC, 1)} °C` },
    { icon: Droplets, label: ui('liveWeather.humidity', en), value: `${decimal(w.humidityPct)} %` },
    { icon: CloudRain, label: ui('liveWeather.rainNow', en), value: `${decimal(w.precipitationMm, 1)} mm` },
    { icon: Wind, label: ui('liveWeather.wind', en), value: `${decimal(w.windKmh)} km/h${w.windDirectionDeg === null ? '' : ` ${compassPoint(w.windDirectionDeg, locale)}`}`, note: w.gustsKmh === null ? undefined : `${ui('liveWeather.gusts', en)} ${decimal(w.gustsKmh)} km/h` },
    { icon: Gauge, label: ui('liveWeather.pressure', en), value: `${decimal(w.pressureHpa)} hPa` },
    { icon: Cloud, label: ui('liveWeather.cloudCover', en), value: `${decimal(w.cloudPct)} %` },
  ];
  return <section aria-label={ui('liveWeather.conditionsRightNow', en)} className="mt-5">
    <p className="flex items-center gap-2 text-sm font-semibold text-cyan-200"><Pulse />{ui('liveWeather.rightNow', en)}<span className="font-normal text-slate-400">· {ui('liveWeather.localTime', en)} {clock(w.time)}</span></p>
    <dl className="mt-2 grid grid-cols-2 gap-2">{tiles.map(({ icon: Icon, label, value, note }) => <div className="rounded-lg border border-cyan-300/25 bg-slate-950/60 p-3" key={label}>
      <dt className="flex items-center gap-1.5 text-xs text-slate-400"><Icon aria-hidden="true" size={13} />{label}</dt>
      <dd className="mt-0.5 text-lg font-bold text-cyan-200">{value}</dd>
      {note ? <dd className="text-[11px] text-slate-400">{note}</dd> : null}
    </div>)}</dl>
    <p className="mt-2 text-[11px] text-slate-400">{ui('liveWeather.weatherModelAnalysisRefreshedEvery15', en)}<a className="underline" href="https://open-meteo.com/" rel="noreferrer" target="_blank">Open-Meteo</a> (CC BY 4.0). {ui('liveWeather.notNasaDataAndNotA', en)}</p>
  </section>;
}

