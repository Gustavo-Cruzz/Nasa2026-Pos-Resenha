import { analysisInputSchema, soilObservationKinds, type AnalysisInput, type SoilObservation } from '@/lib/schema';
import { cropDisplayName } from '@/lib/presentation';
import { detectCommand, findCrop, isDone, isSkip, normalize, parseLocation, parseSoilAnswer, parseYesNo, SOIL_CHIP_LABELS, type PlaceResult } from '@/lib/chat/parse';
import type { PlaceMatch } from '@/lib/brazil/places';
import { categoryById, cropCategories, cropCategoryIds } from '@/lib/chat/crop-categories';
import { cropById } from '@/lib/catalog';
import { ui } from '@/lib/ui-text';

type Locale = 'pt-BR' | 'en';
/** The chat gathers the minimum context for the analysis presented on the results page. */
export type Step = 'location' | 'categories' | 'categoryCrops' | 'nextPlanting' | 'current' | 'previous' | 'soil' | 'confirm';
/** `soil`: undefined = not asked yet, null = nothing unusual, otherwise the problems reported so far; `soilDone` closes the "anything else?" loop. */
export type ChatDraft = { location?: PlaceResult; categoryIds?: string[]; workedCropIds?: string[]; categoryIndex?: number; nextPlanting?: string; current?: string; previous?: string | null; soil?: SoilObservation | null; soilDone?: boolean };
export type ChatState = { step: Step; draft: ChatDraft };
/** `multi`: the chips can be ticked several at a time; `finishLabel` is the button shown while none is ticked (with some ticked it confirms them). */
export type CropPicker = { kind: 'categories' | 'crops' | 'next'; ids: string[]; categoryId?: string; skippable?: boolean };
export type Reply = { text: string; chips?: string[]; multi?: { finishLabel: string }; picker?: CropPicker };
export type Effect = { type: 'lookup'; query: string } | { type: 'go'; to?: 'farm' } | { type: 'restart' };
export type Turn = { state: ChatState; replies: Reply[]; effects: Effect[] };
/** Progress stages shown to the farmer; every chat step maps to exactly one of them. */
export const PROGRESS_STAGES = ['location', 'crops', 'nextPlanting', 'history', 'soil'] as const;
export type ProgressStage = (typeof PROGRESS_STAGES)[number];
export const TOTAL_STEPS = PROGRESS_STAGES.length;

export const initialState = (): ChatState => ({ step: 'location', draft: {} });

const pick = (locale: Locale, pt: string, en: string) => (locale === 'en' ? en : pt);
const crop = (id: string | undefined | null, locale: Locale) => cropDisplayName(id, null, locale);
/** Every crop the app knows, named in the chat language, so each suggestion is a valid answer. */
const CHIP_ORDER = ['soybean', 'maize', 'sorghum', 'sunflower', 'cowpea', 'common_bean', 'upland_rice', 'ruziziensis'] as const;
export const cropChips = (locale: Locale) => CHIP_ORDER.map((id) => crop(id, locale));
const reply = (text: string, chips?: string[], multi?: Reply['multi']): Reply => ({ text, ...(chips ? { chips } : {}), ...(multi ? { multi } : {}) });

const SOIL_LABEL = { 'pt-BR': { waterlogging: 'água empoçada', compaction: 'solo duro ou compactado', erosion: 'erosão', dry_cracked: 'solo muito seco ou rachado', salt_crust: 'crosta esbranquiçada', discoloration: 'manchas ou cor estranha', other: 'outro' }, en: { waterlogging: 'standing water', compaction: 'hard or compacted soil', erosion: 'erosion', dry_cracked: 'very dry or cracked soil', salt_crust: 'whitish crust', discoloration: 'stains or odd color', other: 'other' } } as const;
type ChipKind = Exclude<(typeof soilObservationKinds)[number], 'other'>;
const CHIP_KINDS: ChipKind[] = ['waterlogging', 'compaction', 'erosion', 'dry_cracked', 'salt_crust', 'discoloration'];
const soilChipLabel = (kind: ChipKind, locale: Locale) => SOIL_CHIP_LABELS[kind][locale];
/** Tickable chips: every kind at first, afterwards only the kinds not reported yet. The finish label is "nothing unusual" / "that's all". */
const soilChips = (locale: Locale, reported: SoilObservation | null | undefined): { chips: string[]; multi: NonNullable<Reply['multi']> } => ({
  chips: CHIP_KINDS.filter((kind) => !reported?.kinds.includes(kind)).map((kind) => soilChipLabel(kind, locale)),
  multi: { finishLabel: reported ? ui('flow.thatSAll', locale === 'en') : ui('flow.nothingUnusual', locale === 'en') },
});

/** Adds a new answer to the problems already reported: kinds are united, notes joined and cut at 200 characters. */
export function mergeSoil(current: SoilObservation | null | undefined, added: SoilObservation): SoilObservation {
  if (!current) return added;
  const kinds = soilObservationKinds.filter((kind) => current.kinds.includes(kind) || added.kinds.includes(kind));
  const notes = [current.note, added.note].filter((note): note is string => Boolean(note));
  const note = [...new Set(notes)].join('; ').slice(0, 200);
  return { kinds, ...(note ? { note } : {}) };
}

function nextStep(draft: ChatDraft): Step {
  if (!draft.location) return 'location';
  if (!draft.categoryIds?.length) return 'categories';
  if ((draft.categoryIndex ?? 0) < draft.categoryIds.length) return 'categoryCrops';
  if (!draft.nextPlanting) return 'nextPlanting';
  if (!draft.current) return 'current';
  if (draft.previous === undefined) return 'previous';
  if (draft.soil === undefined || (draft.soil && !draft.soilDone)) return 'soil';
  return 'confirm';
}

const STAGE_OF_STEP: Record<Step, ProgressStage> = { location: 'location', categories: 'crops', categoryCrops: 'crops', nextPlanting: 'nextPlanting', current: 'history', previous: 'history', soil: 'soil', confirm: 'soil' };
/** 1-based progress stage of a chat step, never above TOTAL_STEPS. */
export function stepNumber(step: Step): number { return PROGRESS_STAGES.indexOf(STAGE_OF_STEP[step]) + 1; }

export function greeting(locale: Locale): Reply[] {
  return [reply(ui('flow.hiIAmJoaoIWant', locale === 'en')), ...prompt('location', {}, locale)];
}

/** Chat opened from the explorer with the place already chosen: the city question is skipped. */
export function startWithLocation(place: PlaceResult, locale: Locale): Turn {
  const draft: ChatDraft = { location: place };
  const where = place.label ?? `${place.latitude}, ${place.longitude}`;
  return { state: { step: nextStep(draft), draft }, replies: [greeting(locale)[0], reply(ui('flow.noted', locale === 'en', [where])), ...prompt(nextStep(draft), draft, locale)], effects: [] };
}

/** Crops shown as icons for the current/previous steps: the ones the farmer already named, else the common list. */
function pickerCropIds(draft: ChatDraft): string[] { return draft.workedCropIds?.length ? draft.workedCropIds : [...CHIP_ORDER]; }

export function prompt(step: Step, draft: ChatDraft, locale: Locale): Reply[] {
  switch (step) {
    case 'location': return [reply(ui('flow.whichCityIsYourFarmIn', locale === 'en'))];
    case 'categories': return [{ text: ui('flow.whichCropGroupsDoYouWork', locale === 'en'), picker: { kind: 'categories', ids: cropCategories.map((item) => item.id) } }];
    case 'categoryCrops': {
      const category = categoryById.get(draft.categoryIds?.[draft.categoryIndex ?? 0] ?? '');
      if (!category) return prompt(nextStep({ ...draft, categoryIndex: draft.categoryIds?.length }), draft, locale);
      return [{ text: ui('flow.youSelectedWhichOfTheseCrops', locale === 'en', [category.name.en, category.icon, category.name['pt-BR']]), picker: { kind: 'crops', ids: category.cropIds, categoryId: category.id } }];
    }
    case 'nextPlanting': return [{ text: ui('flow.greatIKnowMoreAboutThe', locale === 'en'), picker: { kind: 'next', ids: draft.workedCropIds ?? [] } }];
    case 'current': return [{ ...reply(ui('flow.whatAreYouGrowingNow', locale === 'en'), cropChips(locale)), picker: { kind: 'next', ids: pickerCropIds(draft) } }];
    case 'previous': return [{ ...reply(ui('flow.andWhatDidYouGrowBefore', locale === 'en'), [...cropChips(locale), ui('chatDemo.skip', locale === 'en')]), picker: { kind: 'next', ids: pickerCropIds(draft), skippable: true } }];
    case 'soil': {
      const { chips, multi } = soilChips(locale, draft.soil);
      return draft.soil
        ? [reply(ui('flow.notedAnythingElseInTheSoil', locale === 'en', [soilList(draft.soil, locale)]), chips, multi)]
        : [reply(ui('flow.haveYouNoticedAnythingUnusualIn', locale === 'en'), chips, multi)];
    }
    case 'confirm': return [reply(`${summarize(draft, locale)}\n\n${decisionSummary(draft, locale)}\n\n${ui('flow.allGoodSeeTheFarmOn', locale === 'en')}`,[ui('flow.seeMyFarmOnTheMap', locale === 'en'), ui('flow.seeMyAnalysis', locale === 'en'), ui('flow.changeSomething', locale === 'en')])];
  }
}

function soilList(soil: SoilObservation, locale: Locale): string {
  return soil.kinds.map((kind) => SOIL_LABEL[locale][kind]).join(', ') + (soil.note && soil.kinds.includes('other') ? ` (“${soil.note}”)` : '');
}

export function summarize(draft: ChatDraft, locale: Locale): string {
  const soil = draft.soil ? soilList(draft.soil, locale) : ui('flow.nothingUnusual2', locale === 'en');
  return [
    ui('flow.yourFarm', locale === 'en'),
    `• ${ui('flow.location', locale === 'en')}: ${draft.location ? (draft.location.label ?? `${draft.location.latitude}, ${draft.location.longitude}`) : 'N/D'}`,
    `• ${ui('flow.cropsYouWorkWith', locale === 'en')}: ${(draft.workedCropIds ?? []).map((id) => crop(id, locale)).join(', ') || 'N/D'}`,
    `• ${ui('cropConversationPicker.nextPlanting', locale === 'en')}: ${draft.nextPlanting ? crop(draft.nextPlanting, locale) : 'N/D'}`,
    `• ${ui('flow.currentCrop', locale === 'en')}: ${draft.current ? crop(draft.current, locale) : 'N/D'}`,
    `• ${ui('flow.previousCrop', locale === 'en')}: ${draft.previous ? crop(draft.previous, locale) : ui('flow.notInformed', locale === 'en')}`,
    `• ${ui('farmTimeline.soil', locale === 'en')}: ${soil}`,
  ].join('\n');
}

/** The scenario the chat points to. The chat does not run the engine, so this is a pointer, not a result. */
export type DecisionScenario = 'A' | 'B' | 'C';
/** Priority from what the farmer said: soil problems reported -> B (soil health); the same crop as before -> C (diversification); otherwise A (current plan). */
export function pointScenario(draft: ChatDraft): { scenario: DecisionScenario; priority: 'soil' | 'diversification' | 'plan' } {
  if (draft.soil) return { scenario: 'B', priority: 'soil' };
  if (draft.previous && draft.previous === draft.current) return { scenario: 'C', priority: 'diversification' };
  return { scenario: 'A', priority: 'plan' };
}

/** Short closing message of the chat: which scenario to compare on the results page, and why. No numbers: the analysis holds them. */
export function decisionSummary(draft: ChatDraft, locale: Locale): string {
  const { scenario, priority } = pointScenario(draft);
  const focus = priority === 'soil'
    ? ui('flow.toProtectTheSoilWithoutLosing', locale === 'en')
    : priority === 'diversification'
      ? ui('flow.toDiversifyAndStopRepeatingThe', locale === 'en')
      : ui('flow.fromWhatYouToldMeYour', locale === 'en', [scenario]);
  return `${focus}\n\n${ui('flow.onTheNextScreenIWill', locale === 'en')}`;
}

/**
 * Draft to the validated analysis input. Only the ORDER of the two crops is known, so they are stored as whole-year events in
 * consecutive years ending in `year`; the analysis uses the order (last crop, its family), never the dates. Priorities are equal.
 * The climate window is the current calendar month (`month`); the results page lets the reader explore any other month.
 */
export function buildAnalysisInput(draft: ChatDraft, year = new Date().getFullYear(), month = new Date().getMonth() + 1): AnalysisInput | undefined {
  if (!draft.location || !draft.current) return undefined;
  // Older saved conversations predate the explicit plan question; retain their
  // declared current crop as a migration fallback rather than discarding them.
  const nextPlanting = draft.nextPlanting ?? draft.current;
  const events = [...(draft.previous ? [{ cropId: draft.previous, startYearMonth: `${year - 1}-01`, endYearMonth: `${year - 1}-12` }] : []), { cropId: draft.current, startYearMonth: `${year}-01`, endYearMonth: `${year}-12` }];
  const parsed = analysisInputSchema.safeParse({ location: { latitude: draft.location.latitude, longitude: draft.location.longitude }, ...(draft.soil ? { soilObservation: draft.soil } : {}), farmerCrops: { categoryIds: draft.categoryIds ?? [], workedCropIds: draft.workedCropIds ?? [], availableCropIds: draft.workedCropIds ?? [], exploreCropIds: [], blockedCropIds: [], customCrops: [] }, plantingMonth: month, history: events, futureBaseline: { cropId: nextPlanting, confirmed: true }, priorities: { water: 1, soil: 1, operations: 1 }, irrigation: 'unknown' });
  return parsed.success ? parsed.data : undefined;
}

/** UI selections stay as IDs and advance through selected groups in the exact order chosen. */
export function chooseCategories(state: ChatState, ids: string[], locale: Locale): Turn {
  if (state.step !== 'categories') return { state, replies: [], effects: [] };
  const categoryIds = cropCategoryIds(ids);
  if (!categoryIds.length) return { state, replies: [reply(ui('flow.chooseAtLeastOneGroupTo', locale === 'en'))], effects: [] };
  return goTo({ ...state.draft, categoryIds, workedCropIds: [], categoryIndex: 0, nextPlanting: undefined }, locale, reply(ui('flow.text', locale === 'en', [categoryIds.length, categoryIds.length === 1 ? 'group selected.' : 'groups selected.', categoryIds.length === 1 ? 'categoria selecionada.' : 'categorias selecionadas.'])));
}

export function chooseCategoryCrops(state: ChatState, ids: string[], locale: Locale): Turn {
  if (state.step !== 'categoryCrops') return { state, replies: [], effects: [] };
  const category = categoryById.get(state.draft.categoryIds?.[state.draft.categoryIndex ?? 0] ?? '');
  if (!category) return { state, replies: [], effects: [] };
  const chosen = [...new Set(ids)].filter((id) => category.cropIds.includes(id));
  const existing = state.draft.workedCropIds ?? [];
  const workedCropIds = [...existing.filter((id) => !category.cropIds.includes(id)), ...chosen];
  const next = { ...state.draft, workedCropIds, categoryIndex: (state.draft.categoryIndex ?? 0) + 1 };
  return goTo(next, locale, reply(chosen.length ? ui('flow.cropNoted', locale === 'en', [chosen.length, chosen.length === 1 ? '' : 's']) : ui('flow.noCropFromThisGroupNoted', locale === 'en')));
}

export function chooseNextPlanting(state: ChatState, cropId: string, locale: Locale): Turn {
  if (state.step !== 'nextPlanting' || !cropById.has(cropId)) return { state, replies: [reply(ui('flow.chooseAValidCatalogCrop', locale === 'en'))], effects: [] };
  const workedCropIds = state.draft.workedCropIds?.includes(cropId) ? state.draft.workedCropIds : [...(state.draft.workedCropIds ?? []), cropId];
  return goTo({ ...state.draft, workedCropIds, nextPlanting: cropId }, locale, reply(ui('flow.nextPlantingNoted', locale === 'en', [crop(cropId, locale)])));
}

/** Icon-picker answer for the 'current' and 'previous' steps (`null` = skip the previous crop). */
export function chooseCropForStep(state: ChatState, cropId: string | null, locale: Locale): Turn {
  if (state.step === 'previous' && cropId === null) return goTo({ ...state.draft, previous: null }, locale, reply(ui('flow.fineIWillGoWithoutIt', locale === 'en')));
  if ((state.step !== 'current' && state.step !== 'previous') || !cropId || !cropById.has(cropId)) return { state, replies: [reply(ui('flow.chooseAValidCatalogCrop', locale === 'en'))], effects: [] };
  return goTo({ ...state.draft, [state.step]: cropId }, locale, reply(ui('flow.noted', locale === 'en', [crop(cropId, locale)])));
}

export function helpText(locale: Locale): string {
  return ui('flow.iAskAboutYourLocationCrops', locale === 'en');
}

const CHANGE_TARGETS: Array<[RegExp, Step]> = [[/\b(local|location|cidade|city|lugar)\b/, 'location'], [/\b(anterior|previous|before)\b/, 'previous'], [/\b(solo|soil|observacao|observation)\b/, 'soil'], [/\b(atual|current|agora|now|cultura|crop)\b/, 'current']];
function changeTarget(text: string): Step | undefined {
  const t = normalize(text);
  if (!/\b(mudar|trocar|alterar|corrigir|editar|change|edit|fix|update)\b/.test(t)) return undefined;
  return CHANGE_TARGETS.find(([pattern]) => pattern.test(t))?.[1];
}

function goTo(draft: ChatDraft, locale: Locale, lead?: Reply): Turn {
  const step = nextStep(draft);
  return { state: { step, draft }, replies: [...(lead ? [lead] : []), ...prompt(step, draft, locale)], effects: [] };
}

/** One conversational turn: reads the text for the current step and returns the next state, the bot's replies and UI effects. */
export function advance(state: ChatState, rawText: string, locale: Locale): Turn {
  const text = rawText.trim();
  const keep = (replies: Reply[], effects: Effect[] = []): Turn => ({ state, replies, effects });
  if (!text) return keep([]);
  const command = detectCommand(text);
  if (command === 'restart') return { state: initialState(), replies: [reply(ui('flow.letUsStartOver', locale === 'en')), ...prompt('location', {}, locale)], effects: [{ type: 'restart' }] };
  if (command === 'help') return keep([reply(helpText(locale))]);

  if (state.step === 'confirm') {
    if (/\b(mapa|map)\b/.test(normalize(text))) return { state, replies: [reply(ui('flow.doneOpeningYourFarmOnThe', locale === 'en'))], effects: [{ type: 'go', to: 'farm' }] };
    const target = changeTarget(text);
    if (target) { const draft = target === 'soil' ? { ...state.draft, soil: undefined, soilDone: false } : state.draft; return { state: { step: target, draft }, replies: prompt(target, draft, locale), effects: [] }; }
    if (parseYesNo(text) === 'yes') return { state, replies: [reply(ui('flow.doneOpeningYourAnalysis', locale === 'en'))], effects: [{ type: 'go' }] };
    if (/\b(mudar|change|algo|something|nao|no)\b/.test(normalize(text))) return keep([reply(ui('flow.whatDoYouWantToChange', locale === 'en'), [ui('flow.changeTheCity', locale === 'en'), ui('flow.changeTheCurrentCrop', locale === 'en'), ui('flow.changeThePreviousCrop', locale === 'en'), ui('flow.changeTheSoil', locale === 'en')])]);
    const ok = [ui('flow.seeMyFarmOnTheMap', locale === 'en'), ui('flow.seeMyAnalysis', locale === 'en'), ui('flow.changeSomething', locale === 'en')];
    if (/\b(plantar|adicionar|incluir|quero|want|plant|add)\b/.test(normalize(text))) return keep([reply(ui('flow.forNowIUseWhatYou', locale === 'en'), ok)]);
    return keep([reply(ui('flow.iDidNotUnderstandTapSee', locale === 'en'), ok)]);
  }

  switch (state.step) {
    case 'location': {
      const known = parseLocation(text);
      if (known) return goTo({ ...state.draft, location: known }, locale, reply(ui('flow.noted', locale === 'en', [known.label ?? `${known.latitude}, ${known.longitude}`])));
      if (/^[\d\s.,;+\-−–°nsewNSEW]+$/.test(text)) return keep([reply(ui('flow.thoseCoordinatesDoNotLookValid', locale === 'en'))]);
      return keep([], [{ type: 'lookup', query: text }]);
    }
    case 'current': {
      const id = findCrop(text);
      if (!id) return keep([reply(ui('flow.iDidNotRecognizeThatCrop', locale === 'en'), cropChips(locale))]);
      return goTo({ ...state.draft, current: id }, locale, reply(ui('flow.noted', locale === 'en', [crop(id, locale)])));
    }
    case 'previous': {
      const id = findCrop(text);
      if (id) return goTo({ ...state.draft, previous: id }, locale, reply(ui('flow.noted', locale === 'en', [crop(id, locale)])));
      if (isSkip(text)) return goTo({ ...state.draft, previous: null }, locale, reply(ui('flow.fineIWillGoWithoutIt', locale === 'en')));
      return keep([reply(ui('flow.iDidNotRecognizeThatCrop2', locale === 'en'), [...cropChips(locale), ui('chatDemo.skip', locale === 'en')])]);
    }
    case 'soil': {
      if (state.draft.soil && isDone(text)) return goTo({ ...state.draft, soilDone: true }, locale);
      const answer = parseSoilAnswer(text);
      if (!answer) return keep([]);
      if (answer.kind === 'none') return state.draft.soil ? goTo({ ...state.draft, soilDone: true }, locale) : goTo({ ...state.draft, soil: null }, locale, reply(ui('flow.goodNothingUnusualInTheSoil', locale === 'en')));
      return goTo({ ...state.draft, soil: mergeSoil(state.draft.soil, answer.observation), soilDone: false }, locale);
    }
  }
  return keep([]);
}

/** Several soil problems ticked at once: they are merged with what was reported before and the soil question is closed. */
export function chooseSoil(state: ChatState, labels: string[], locale: Locale): Turn {
  if (state.step !== 'soil') return { state, replies: [], effects: [] };
  let soil = state.draft.soil ?? undefined;
  for (const label of labels) { const answer = parseSoilAnswer(label); if (answer?.kind === 'observed') soil = mergeSoil(soil, answer.observation); }
  if (!soil) return advance(state, ui('flow.nothingUnusual', locale === 'en'), locale);
  return goTo({ ...state.draft, soil, soilDone: true }, locale);
}

/** Result of the city lookup (done by the app through /api/places). */
export function provideLocation(state: ChatState, matches: PlaceMatch[], query: string, locale: Locale): Turn {
  if (state.step !== 'location') return { state, replies: [], effects: [] };
  const label = (item: PlaceMatch) => `${item.name} (${item.uf})`;
  if (matches.length === 0) return { state, replies: [reply(ui('flow.iCouldNotFindCheckThe', locale === 'en', [query]))], effects: [] };
  if (matches.length > 1) return { state, replies: [reply(ui('flow.iFoundMoreThanOneWhich', locale === 'en'), matches.map(label))], effects: [] };
  const [place] = matches;
  return goTo({ ...state.draft, location: { latitude: place.latitude, longitude: place.longitude, label: label(place) } }, locale, reply(ui('flow.noted', locale === 'en', [label(place)])));
}

export function lookupFailed(state: ChatState, locale: Locale): Turn {
  return { state, replies: [reply(ui('flow.iCouldNotLookItUp', locale === 'en'))], effects: [] };
}

/** A place picked on the explorer map (search, click or example) offered to the chat. */
export type MapPlace = { latitude: number; longitude: number; label?: string };
export const mapPlaceName = (place: MapPlace) => place.label ?? `${place.latitude.toFixed(4)}, ${place.longitude.toFixed(4)}`;
export const mapChoices = (locale: Locale) => ({ yes: ui('flow.yesItIsHere', locale === 'en'), no: ui('flow.noIWillTypeTheCity', locale === 'en'), change: ui('flow.yesChangeTheLocation', locale === 'en'), keep: ui('flow.noKeepIt', locale === 'en') });

/** João's single message when a map place arrives while the chat still waits for the city. */
export function suggestMapPlace(place: MapPlace, locale: Locale): Reply {
  const { yes, no } = mapChoices(locale);
  return reply(ui('flow.iSawYouMarkedOnThe', locale === 'en', [mapPlaceName(place)]), [yes, no]);
}

/** After the location step: one small note, no reset; the buttons are shown apart from the current question's chips. */
export function suggestMapChange(place: MapPlace, locale: Locale): Reply {
  return reply(ui('flow.doYouWantToChangeThe', locale === 'en', [mapPlaceName(place)]));
}

/** Uses the map place as the farm location, exactly like an answer typed in the chat, and moves on to the next open question. */
export function acceptMapPlace(state: ChatState, place: MapPlace, locale: Locale): Turn {
  const location: PlaceResult = { latitude: place.latitude, longitude: place.longitude, ...(place.label ? { label: place.label } : {}) };
  return goTo({ ...state.draft, location }, locale, reply(ui('flow.noted', locale === 'en', [mapPlaceName(place)])));
}

/** Geolocation consent: João's first question when the place is not known yet. */
export const geoChoices = (locale: Locale) => ({ yes: ui('flow.yesGoAhead', locale === 'en'), no: ui('flow.noIPreferToType', locale === 'en') });

export function geoGreeting(locale: Locale): Reply[] {
  const { yes, no } = geoChoices(locale);
  return [greeting(locale)[0], reply(ui('flow.mayIUseYourDeviceLocation', locale === 'en'), [yes, no])];
}

/** João's message once the device location arrived (the app draws the mini map under it). */
export function geoFound(place: MapPlace, locale: Locale): Reply {
  const { yes, no } = mapChoices(locale);
  return reply(ui('flow.iFoundYouHereIsThis', locale === 'en', [mapPlaceName(place)]), [yes, no]);
}

export type GeoFailure = 'unsupported' | 'denied' | 'unavailable' | 'timeout';
/** Friendly fallback when the location could not be read or the user declined: the normal city question follows. */
export function geoFallback(kind: GeoFailure | 'declined', locale: Locale): Reply[] {
  const lead = kind === 'declined'
    ? ui('flow.fineLetUsDoItThe', locale === 'en')
    : kind === 'denied'
      ? ui('flow.noLocationPermissionThatIsFine', locale === 'en')
      : kind === 'timeout'
        ? ui('flow.iCouldNotGetTheLocation', locale === 'en')
        : ui('flow.iCouldNotReadTheDevice', locale === 'en');
  return [reply(lead), ...prompt('location', {}, locale)];
}
