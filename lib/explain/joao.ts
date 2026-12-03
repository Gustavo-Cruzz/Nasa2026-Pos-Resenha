import type { DrySpellSummary, RainySeason, RootZoneMonth } from '@/lib/climate/seasonality';
import type { EnsoState } from '@/lib/climate/enso';
import { moodForTone, type JoaoMood } from '@/lib/explain/joao-mood';
import { ui } from '@/lib/ui-text';

/**
 * João explains a place in plain words. Everything here is a pure function of the numbers the Explore panel already shows:
 * no model, no network, nothing invented. Each sentence compares a value with the place's own history, says where it comes
 * from, and never tells anyone what to plant or do. Missing data becomes an honest "I don't have this" line, never a guess.
 */

type Locale = 'pt-BR' | 'en';

/** A remote reading that may still be loading, may have failed, or may be ready. Loading says nothing; failure says so honestly. */
export type Remote<T> = { state: 'loading' } | { state: 'unavailable' } | { state: 'ready'; value: T };

export type JoaoData = {
  /** Place name as shown on the page, or null for a bare map point. */
  placeName: string | null;
  /** Current calendar month, 1–12 (injected so the output is testable). */
  month: number;
  climate: {
    monthly: Array<{ month: number; tmeanMedianC: number | null; tminMedianC?: number | null; tmaxMedianC?: number | null }>;
    rainMedianMmByMonth: Array<{ month: number; medianTotalMm: number | null }>;
    /** undefined = not computed; null = computed and no month has a positive water balance. */
    rainySeason?: RainySeason | null;
    drySpells?: DrySpellSummary | null;
    rootZoneByMonth?: RootZoneMonth[];
    lastYear?: number;
  };
  forecast: Remote<Array<{ date: string; precipitationMm: number | null }>>;
  enso: Remote<EnsoState>;
  /** Municipal harvested area. `outside_brazil` means no municipality was matched: João says nothing about crops. */
  crops: Remote<{ municipality: string | null; year: string | null; products: Array<{ label: string; harvestedAreaHa: number | null }> | null }>;
};

/** `good` is a favourable reading against the place's own normal, `attention` one worth noticing, `unknown` a missing one. It never means a field is doing well or badly. */
export type JoaoTone = 'good' | 'info' | 'attention' | 'unknown';
export type JoaoSectionId = 'rain' | 'soil' | 'heat' | 'world';
export type JoaoLine = { id: string; tone: JoaoTone; /** João's mood for this line: from the tone, unless the line asks for a specific one. */ mood: JoaoMood; text: string; /** How the number was worked out, shown smaller. */ hint?: string };
/** A line as the rules build it; the mood is filled in at the end. */
type RawLine = Omit<JoaoLine, 'mood'> & { mood?: JoaoMood };
export type JoaoSection = { id: JoaoSectionId; title: string; lines: JoaoLine[] };
export type JoaoExplanation = { intro: string; summary: string[]; sections: JoaoSection[]; footer: string };

/** "Near the normal" means within this share of the typical value (forecast) or this much on the 0–1 wetness scale. */
export const NEAR_NORMAL_SHARE = 0.25;
export const NEAR_NORMAL_WETNESS = 0.05;
/** Below this typical weekly rain (mm) a percentage comparison is meaningless, so the dry season is described in absolute terms. */
export const DRY_WEEK_MM = 5;

const MONTHS = {
  'pt-BR': ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
} as const;

const FOOTER = {
  'pt-BR': 'Isso é um retrato do clima do lugar, não uma recomendação para a sua lavoura. Para decidir o que fazer, converse com um técnico da sua região.',
  en: 'This is a picture of the place’s climate, not a recommendation for your farm. To decide what to do, talk to a technician in your region.',
} as const;

const pick = (locale: Locale, pt: string, en: string) => (locale === 'en' ? en : pt);
const num = (value: number, digits: number, locale: Locale) => value.toLocaleString((locale === 'en' ? 'en-US' : 'pt-BR'), { minimumFractionDigits: digits, maximumFractionDigits: digits });
const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();
const monthName = (month: number, locale: Locale) => MONTHS[locale][month - 1];
const list = (items: string[], locale: Locale) => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${ui('farmScene.and', locale === 'en')} ${items[items.length - 1]}`;
const stripUnit = (label: string) => label.replace(/\s*\(.*\)$/, '').toLowerCase();

type Comparison = 'above' | 'below' | 'near';

function compareShare(value: number, normal: number): Comparison {
  if (value > normal * (1 + NEAR_NORMAL_SHARE)) return 'above';
  if (value < normal * (1 - NEAR_NORMAL_SHARE)) return 'below';
  return 'near';
}

/** What the next 7 days would normally bring: each day gets its month's median total spread over that month's days. Null if any month is unknown. */
function normalWeekMm(days: Array<{ date: string }>, rainMedianByMonth: JoaoData['climate']['rainMedianMmByMonth']): number | null {
  let total = 0;
  for (const day of days) {
    const year = Number(day.date.slice(0, 4)); const month = Number(day.date.slice(5, 7));
    const median = rainMedianByMonth.find((item) => item.month === month)?.medianTotalMm;
    if (median === null || median === undefined) return null;
    total += median / daysInMonth(year, month);
  }
  return total;
}

type ForecastFacts = { totalMm: number; normalMm: number | null; kind: 'dry_both' | 'wetter_than_dry_normal' | 'compared' | 'alone'; comparison?: Comparison };

function forecastFacts(data: JoaoData): ForecastFacts | 'unavailable' | 'loading' {
  if (data.forecast.state !== 'ready') return data.forecast.state;
  const week = data.forecast.value.slice(0, 7);
  if (week.length < 7 || week.some((day) => day.precipitationMm === null)) return 'unavailable';
  const totalMm = week.reduce((sum, day) => sum + (day.precipitationMm as number), 0);
  const normalMm = normalWeekMm(week, data.climate.rainMedianMmByMonth);
  if (normalMm === null) return { totalMm, normalMm, kind: 'alone' };
  if (normalMm < DRY_WEEK_MM) return totalMm < DRY_WEEK_MM ? { totalMm, normalMm, kind: 'dry_both' } : { totalMm, normalMm, kind: 'wetter_than_dry_normal' };
  return { totalMm, normalMm, kind: 'compared', comparison: compareShare(totalMm, normalMm) };
}

const COMPARISON_PHRASE = {
  'pt-BR': { above: 'mais do que o normal', below: 'menos do que o normal', near: 'perto do normal' },
  en: { above: 'more than usual', below: 'less than usual', near: 'close to usual' },
} as const;

function rainLines(data: JoaoData, locale: Locale): RawLine[] {
  const lines: RawLine[] = [];
  const monthRain = data.climate.rainMedianMmByMonth.find((item) => item.month === data.month)?.medianTotalMm ?? null;
  const monthTemp = data.climate.monthly.find((item) => item.month === data.month)?.tmeanMedianC ?? null;
  if (monthRain !== null && monthTemp !== null) {
    const name = monthName(data.month, locale);
    lines.push({ id: 'typical-month', tone: 'info', text: ui('joao.inItUsuallyRainsAboutMm', locale === 'en', [name, num(monthRain, 0, locale), num(monthTemp, 1, locale)]), hint: ui('joao.itIsTheMiddleValueOf', locale === 'en') });
  }
  const facts = forecastFacts(data);
  const forecastHint = ui('joao.1MmOfRainIs1', locale === 'en');
  if (facts === 'unavailable') lines.push({ id: 'forecast', tone: 'unknown', text: ui('joao.iCouldNotFetchTheRain', locale === 'en') });
  else if (facts !== 'loading') {
    const total = num(facts.totalMm, 0, locale);
    const normal = facts.normalMm === null ? '' : num(facts.normalMm, 0, locale);
    const text = facts.kind === 'dry_both' ? ui('joao.theForecastForTheNext7', locale === 'en')
      : facts.kind === 'wetter_than_dry_normal' ? ui('joao.theForecastForTheNext72', locale === 'en', [total, normal])
        : facts.kind === 'compared' ? ui('joao.theForecastForTheNext73', locale === 'en', [total, COMPARISON_PHRASE.en[facts.comparison as Comparison], normal, COMPARISON_PHRASE['pt-BR'][facts.comparison as Comparison]])
          : ui('joao.theForecastForTheNext74', locale === 'en', [total]);
    // In the rainy season, more rain than normal is a favourable reading and less is worth noticing; outside it the week is only informative.
    const inSeason = data.climate.rainySeason?.months.includes(data.month) === true;
    const tone: JoaoTone = facts.kind === 'compared' && inSeason ? (facts.comparison === 'above' ? 'good' : facts.comparison === 'below' ? 'attention' : 'info') : 'info';
    lines.push({ id: 'forecast', tone, text, hint: forecastHint });
  }
  const { rainySeason } = data.climate;
  if (rainySeason !== undefined) {
    const hint = ui('joao.iCallItTheRainySeason', locale === 'en');
    if (rainySeason === null) lines.push({ id: 'rainy-season', tone: 'info', text: ui('joao.hereTheWaterThatEvaporatesIs', locale === 'en'), hint });
    else if (rainySeason.lengthMonths === 12) lines.push({ id: 'rainy-season', tone: 'info', text: ui('joao.hereItRainsMoreThanEvaporates', locale === 'en'), hint });
    else {
      const start = monthName(rainySeason.startMonth, locale); const end = monthName(rainySeason.endMonth, locale);
      const inside = rainySeason.months.includes(data.month);
      const wait = (rainySeason.startMonth - data.month + 12) % 12;
      const where = inside ? ui('joao.weAreInItNow', locale === 'en') : ui('joao.itIsStillAboutAway', locale === 'en', [wait, wait === 1 ? 'month' : 'months', wait === 1 ? 'mês' : 'meses']);
      lines.push({ id: 'rainy-season', tone: 'info', text: ui('joao.theRainiestTimeUsuallyRunsFrom', locale === 'en', [start, end, where]), hint });
    }
  }
  return lines;
}

type RootFacts = { year: number | null; median: number | null; last: number | null; comparison?: Comparison };
function rootFacts(data: JoaoData): RootFacts | null {
  const entry = data.climate.rootZoneByMonth?.find((item) => item.month === data.month);
  if (!entry || entry.medianWetness === null) return null;
  const last = entry.lastYearWetness;
  const year = data.climate.lastYear ?? null;
  if (last === null || year === null) return { year, median: entry.medianWetness, last: null };
  const diff = last - entry.medianWetness;
  return { year, median: entry.medianWetness, last, comparison: diff > NEAR_NORMAL_WETNESS ? 'above' : diff < -NEAR_NORMAL_WETNESS ? 'below' : 'near' };
}

function soilLines(data: JoaoData, locale: Locale): RawLine[] {
  const lines: RawLine[] = [];
  const root = rootFacts(data);
  const scale = ui('joao.theScaleRunsFrom0Dry', locale === 'en');
  if (data.climate.rootZoneByMonth === undefined || !root) lines.push({ id: 'root-zone', tone: 'unknown', text: ui('joao.iDoNotHaveTheRoot', locale === 'en') });
  else if (root.last === null || root.year === null) lines.push({ id: 'root-zone', tone: 'info', text: ui('joao.inThisMonthOfTheYear', locale === 'en', [num(root.median as number, 2, locale)]), hint: scale });
  else {
    const phrase = { above: ui('joao.wetterThanUsual', locale === 'en'), below: ui('joao.drierThanUsual', locale === 'en'), near: ui('joao.closeToUsual', locale === 'en') }[root.comparison as Comparison];
    lines.push({ id: 'root-zone', tone: root.comparison === 'below' ? 'attention' : root.comparison === 'above' ? 'good' : 'info', text: ui('joao.inThisMonthInTheRoot', locale === 'en', [root.year, phrase, num(root.last, 2, locale), num(root.median as number, 2, locale)]), hint: scale });
  }
  const spells = data.climate.drySpells;
  if (spells && spells.seasonsAnalyzed > 0 && spells.medianLongestRunDays !== null) {
    const days = spells.definition.consecutiveDays;
    const text = ui('joao.evenInTheRainySeasonSeveral', locale === 'en', [spells.seasonsWithSpell, spells.seasonsAnalyzed, days, num(spells.medianLongestRunDays, spells.medianLongestRunDays % 1 === 0 ? 0 : 1, locale)]);
    lines.push({ id: 'dry-spells', tone: spells.seasonsWithSpell * 2 >= spells.seasonsAnalyzed ? 'attention' : spells.seasonsWithSpell * 4 <= spells.seasonsAnalyzed ? 'good' : 'info', text, hint: ui('joao.aDryDayIsOneWith', locale === 'en', [spells.definition.precipitationBelowMm]) });
  }
  return lines;
}

function heatLines(data: JoaoData, locale: Locale): RawLine[] {
  const now = data.climate.monthly.find((item) => item.month === data.month);
  const low = now?.tminMedianC ?? null; const high = now?.tmaxMedianC ?? null;
  if (low === null || high === null) return [{ id: 'heat', tone: 'unknown', text: ui('joao.iDoNotHaveTheMinimum', locale === 'en') }];
  const highs = data.climate.monthly.flatMap((item) => item.tmaxMedianC === null || item.tmaxMedianC === undefined ? [] : [item.tmaxMedianC]);
  const rank = highs.length === 12 ? (high === Math.max(...highs) ? 'hottest' : high === Math.min(...highs) ? 'coolest' : null) : null;
  const extra = rank === 'hottest' ? ui('joao.itIsTheHottestMonthOf', locale === 'en') : rank === 'coolest' ? ui('joao.itIsTheCoolestMonthOf', locale === 'en') : '';
  return [{ id: 'heat', tone: 'info', text: ui('joao.thisMonthNightsAreUsuallyAround', locale === 'en', [num(low, 1, locale), num(high, 1, locale), extra]), hint: ui('joao.airTemperature2MetresAboveThe', locale === 'en') }];
}

const ENSO_NAME = {
  'pt-BR': { el_nino: 'El Niño', la_nina: 'La Niña' },
  en: { el_nino: 'El Niño', la_nina: 'La Niña' },
} as const;
const STRENGTH = { 'pt-BR': { weak: 'fraco', moderate: 'moderado', strong: 'forte', very_strong: 'muito forte' }, en: { weak: 'weak', moderate: 'moderate', strong: 'strong', very_strong: 'very strong' } } as const;

function worldLines(data: JoaoData, locale: Locale): RawLine[] {
  const lines: RawLine[] = [];
  if (data.enso.state === 'unavailable') lines.push({ id: 'enso', tone: 'unknown', text: ui('joao.iCouldNotCheckElNino', locale === 'en') });
  else if (data.enso.state === 'ready') {
    const { phase, strength } = data.enso.value;
    const now = phase === 'neutral' ? ui('joao.thePacificIsNeutralNowNo', locale === 'en')
      : ui('joao.thePacificIsInNow', locale === 'en', [strength ? `${STRENGTH.en[strength]} ` : '', ENSO_NAME.en[phase], ENSO_NAME['pt-BR'][phase], strength ? ` ${STRENGTH['pt-BR'][strength]}` : '']);
    lines.push({ id: 'enso', tone: 'info', mood: 'unsure', text: `${now} ${ui('joao.thisChangesTheRainInSome', locale === 'en')}`, hint: ui('joao.noaaSRoniIndexAGlobal', locale === 'en') });
  }
  if (data.crops.state === 'unavailable') lines.push({ id: 'crops', tone: 'unknown', text: ui('joao.iCouldNotFetchTheCrops', locale === 'en') });
  else if (data.crops.state === 'ready' && data.crops.value.municipality) {
    const { municipality, year, products } = data.crops.value;
    const ranked = [...(products ?? [])].filter((item) => item.harvestedAreaHa !== null && item.harvestedAreaHa > 0).sort((a, b) => (b.harvestedAreaHa ?? 0) - (a.harvestedAreaHa ?? 0)).slice(0, 3).map((item) => stripUnit(item.label));
    const hint = ui('joao.harvestedAreaAccordingToIbgeOnly', locale === 'en', [year ? ` (${year})` : '']);
    if (!ranked.length) lines.push({ id: 'crops', tone: 'unknown', text: ui('joao.iFoundNoRecordOfThese', locale === 'en', [municipality]), hint });
    else lines.push({ id: 'crops', tone: 'info', text: ui('joao.inThisShowsWhatIsAlready', locale === 'en', [municipality, ranked.length === 1 ? 'the grain crop with the most harvested area is' : 'the grain crops with the most harvested area are', list(ranked, locale), ranked.length === 1 ? 'a cultura de grão com mais área colhida é' : 'as culturas de grão com mais área colhida são']), hint });
  }
  return lines;
}

/** Two or three short sentences: the rainy season, the week ahead, and the one soil fact most worth knowing. */
function summarize(data: JoaoData, locale: Locale): string[] {
  const out: string[] = [];
  const { rainySeason } = data.climate;
  if (rainySeason === null) out.push(ui('joao.hereTheWaterThatEvaporatesIs2', locale === 'en'));
  else if (rainySeason?.lengthMonths === 12) out.push(ui('joao.hereItRainsALotAll', locale === 'en'));
  else if (rainySeason) out.push(ui('joao.theRainiestTimeUsuallyRunsFrom2', locale === 'en', [monthName(rainySeason.startMonth, locale), monthName(rainySeason.endMonth, locale), rainySeason.months.includes(data.month) ? ' We are in it now.' : '', rainySeason.months.includes(data.month) ? ' Estamos nela agora.' : '']));
  const facts = forecastFacts(data);
  if (facts !== 'unavailable' && facts !== 'loading') {
    if (facts.kind === 'dry_both') out.push(ui('joao.thisWeekTheForecastIsAlmost', locale === 'en'));
    else if (facts.kind === 'compared') out.push(ui('joao.thisWeekTheForecastIsAbout', locale === 'en', [num(facts.totalMm, 0, locale), COMPARISON_PHRASE.en[facts.comparison as Comparison], COMPARISON_PHRASE['pt-BR'][facts.comparison as Comparison]]));
    else out.push(ui('joao.thisWeekTheForecastIsAbout2', locale === 'en', [num(facts.totalMm, 0, locale)]));
  }
  const root = rootFacts(data);
  const spells = data.climate.drySpells;
  if (root?.comparison === 'below' && root.year !== null) out.push(ui('joao.thisMonthInTheRootZone', locale === 'en', [root.year]));
  else if (spells && spells.seasonsAnalyzed > 0 && spells.seasonsWithSpell * 2 >= spells.seasonsAnalyzed) out.push(ui('joao.evenInTheRainySeasonIt', locale === 'en'));
  return out.slice(0, 3);
}

/** Builds João's explanation of a place. Sections with nothing to say (for example while data loads) are left out. */
export function explainPlace(data: JoaoData, locale: Locale = 'en'): JoaoExplanation {
  const sections: JoaoSection[] = (([
    { id: 'rain', title: ui('joao.theRain', locale === 'en'), lines: rainLines(data, locale) },
    { id: 'soil', title: ui('joao.theSoil', locale === 'en'), lines: soilLines(data, locale) },
    { id: 'heat', title: ui('joao.theHeat', locale === 'en'), lines: heatLines(data, locale) },
    { id: 'world', title: ui('joao.theWorldAndYourTown', locale === 'en'), lines: worldLines(data, locale) },
  ] as Array<Omit<JoaoSection, 'lines'> & { lines: RawLine[] }>).map((section) => ({ ...section, lines: section.lines.map((line): JoaoLine => ({ ...line, mood: line.mood ?? moodForTone(line.tone) })) })) as JoaoSection[]).filter((section) => section.lines.length > 0);
  const intro = data.placeName
    ? ui('joao.hiIAmJoaoILooked', locale === 'en', [data.placeName])
    : ui('joao.hiIAmJoaoILooked2', locale === 'en');
  return { intro, summary: summarize(data, locale), sections, footer: FOOTER[locale] };
}
