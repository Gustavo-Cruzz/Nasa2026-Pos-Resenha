import type { AnalysisResult } from '@/lib/engine/types';
import { buildScenarioCards, type CardLocale } from '@/lib/engine/decision-cards';
import { cropDisplayName, scenarioDisplayTitle } from '@/lib/presentation';

/**
 * Three-line reading of each scenario for the top of /results: what changes against A, the main point of care and
 * what is still unknown. Derived only from the engine output (slot deltas, trade-off summary, missing data);
 * an empty engine list is reported as "not recorded", never as "no risk".
 */
export type DecisionSummaryLine = { id: 'A' | 'B' | 'C'; title: string; change: string; care: string | null; unknown: string | null };
export type DecisionSummary = { lines: DecisionSummaryLine[]; identicalAlternatives: boolean };

const SEASON = { 'pt-BR': { A: 'safra', B: 'safrinha' }, en: { A: 'main season', B: 'off-season' } } as const;

export function buildDecisionSummary(data: AnalysisResult, locale: CardLocale): DecisionSummary {
  const en = locale === 'en';
  const cards = buildScenarioCards(data, locale);
  const name = (id: string | null, fallback: string | null) => id ? cropDisplayName(id, fallback, locale) : (en ? 'empty' : 'vazio');
  const lines = cards.map((card): DecisionSummaryLine => {
    const strategy = data.strategies.find((item) => item.id === card.id)!;
    let change: string;
    const filled = card.sequence.some((slot) => slot.cropId);
    if (!filled) change = en ? 'No crop defined for this path yet (N/D).' : 'Nenhuma cultura definida neste caminho ainda (N/D).';
    else if (card.id === 'A') change = en ? 'Keeps your declared plan as the reference.' : 'Mantém o seu plano declarado como referência.';
    else if (!card.delta.length) change = en ? 'Same crops as A in every season.' : 'Mesmas culturas de A em todas as safras.';
    else change = card.delta.slice(0, 2).map((item) => `${en ? `Year ${item.year}` : `Ano ${item.year}`} · ${SEASON[locale][item.season]}: ${name(item.fromId, item.fromName)} → ${name(item.toId, item.toName)}`).join('; ') + (card.delta.length > 2 ? (en ? ` (+${card.delta.length - 2} more)` : ` (+${card.delta.length - 2})`) : '');
    const care = card.risks[0] ?? (card.honesty.validate.length ? `${en ? 'Check' : 'Conferir'}: ${card.honesty.validate.slice(0, 2).join(', ')}` : null);
    const unknown = card.gaps[0] ?? card.honesty.missing[0] ?? null;
    return { id: card.id, title: scenarioDisplayTitle(strategy, locale), change, care, unknown };
  });
  const alternatives = cards.filter((card) => card.id !== 'A');
  // Equal only when there is something to compare: empty plans are N/D, not "the same as A".
  const comparable = alternatives.length > 0 && cards.every((card) => card.sequence.some((slot) => slot.cropId));
  return { lines, identicalAlternatives: comparable && alternatives.every((card) => card.delta.length === 0) };
}
