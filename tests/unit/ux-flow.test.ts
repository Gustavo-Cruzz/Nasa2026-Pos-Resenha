import { describe, expect, it } from 'vitest';
import { alternativesDiversity } from '@/lib/farmer-profile';
import { stripScenarioPrefix, scenarioDisplayTitle } from '@/lib/presentation';
import { BRAZIL_DEMO_INPUT, isBrazilDemoInput } from '@/lib/demo/brazil-demo';
import { analysisInputSchema } from '@/lib/schema';

const profile = (availableCropIds: string[], exploreCropIds: string[] = []) => ({ categoryIds: [], workedCropIds: availableCropIds, availableCropIds, exploreCropIds, blockedCropIds: [], customCrops: [] });

describe('alternatives diversity', () => {
  it('flags a profile with a single accepted crop as limited', () => {
    expect(alternativesDiversity(profile(['soybean'])).limited).toBe(true);
  });
  it('accepts two families as enough room for alternatives', () => {
    const result = alternativesDiversity(profile(['soybean'], ['maize']));
    expect(result.limited).toBe(false);
    expect(result.families.length).toBe(2);
  });
  it('keeps the exploratory catalog when no profile is declared', () => {
    expect(alternativesDiversity(undefined).limited).toBe(false);
  });
});

describe('scenario titles', () => {
  it('drops the engine "Cenário X —" prefix so headings do not repeat the letter', () => {
    expect(stripScenarioPrefix('Cenário A — Meu plano')).toBe('Meu plano');
    expect(stripScenarioPrefix('Plano atual (detectado no histórico)')).toBe('Plano atual (detectado no histórico)');
    expect(scenarioDisplayTitle({ id: 'B', title: 'Cenário B — Foco na recuperação do solo', baselineAssumed: false }, 'pt-BR')).toBe('Foco na recuperação do solo');
  });
});

describe('Brazil demonstration input', () => {
  it('is a valid analysis input', () => {
    expect(analysisInputSchema.safeParse(BRAZIL_DEMO_INPUT).success).toBe(true);
  });
  it('recognises only the unmodified demonstration', () => {
    expect(isBrazilDemoInput(BRAZIL_DEMO_INPUT)).toBe(true);
    expect(isBrazilDemoInput({ ...BRAZIL_DEMO_INPUT, history: BRAZIL_DEMO_INPUT.history.slice(1) })).toBe(false);
    expect(isBrazilDemoInput({ ...BRAZIL_DEMO_INPUT, location: { latitude: -15, longitude: -47 } })).toBe(false);
  });
});

import { buildDecisionSummary } from '@/lib/engine/decision-summary';
import type { AnalysisResult, Rotation } from '@/lib/engine/types';

const slot = (id: 'A' | 'B' | 'C', i: number, cropId: string | null) => ({ scenarioId: id, slotIndex: i, year: i < 2 ? 1 : 2, season: i % 2 ? 'B' : 'A', cropId, cropName: cropId, previousCropId: null, indicators: [], sourceRefs: [], missingEvidence: [] });
const rot = (id: 'A' | 'B' | 'C', title: string, crops: Array<string | null>, extra: Partial<Rotation> = {}) => ({ id, title, baseline: id === 'A', baselineAssumed: false, slots: crops.map((c, i) => slot(id, i, c)), missingData: [], ...extra }) as unknown as Rotation;
const tradeoffs = (losses: string[], unknowns: string[]) => ({ summary: { gains: [], losses, unknowns, gainsEn: [], lossesEn: losses, unknownsEn: unknowns }, cells: [] }) as never;

describe('decision summary', () => {
  it('describes what changes against A, the main care and the open gap', () => {
    const data = { strategies: [
      rot('A', 'Cenário A — Meu plano', ['soybean', 'maize', 'soybean', 'maize']),
      rot('B', 'Cenário B — Foco na recuperação do solo', ['soybean', 'ruziziensis', 'soybean', 'maize'], { tradeoffs: tradeoffs(['perda'], ['lacuna']) }),
      rot('C', 'Contexto hídrico', ['soybean', 'maize', 'soybean', 'maize']),
    ] } as unknown as AnalysisResult;
    const summary = buildDecisionSummary(data, 'pt-BR');
    const [a, b, c] = summary.lines;
    expect(a.title).toBe('Meu plano');
    expect(a.change).toMatch(/referência/);
    expect(b.change).toBe('Ano 1 · safrinha: milho → braquiária-ruziziensis');
    expect(b.care).toBe('perda');
    expect(b.unknown).toBe('lacuna');
    expect(c.change).toMatch(/Mesmas culturas de A/);
    expect(c.care).toBeNull();
    expect(summary.identicalAlternatives).toBe(false);
  });
  it('flags alternatives identical to A', () => {
    const crops = ['soybean', 'soybean', 'soybean', 'soybean'];
    const data = { strategies: [rot('A', 'A', crops), rot('B', 'B', crops), rot('C', 'C', crops)] } as unknown as AnalysisResult;
    expect(buildDecisionSummary(data, 'en').identicalAlternatives).toBe(true);
  });
  it('treats empty plans as N/D instead of identical', () => {
    const empty = [null, null, null, null];
    const data = { strategies: [rot('A', 'A', empty), rot('B', 'B', empty), rot('C', 'C', empty)] } as unknown as AnalysisResult;
    const summary = buildDecisionSummary(data, 'pt-BR');
    expect(summary.identicalAlternatives).toBe(false);
    expect(summary.lines[1].change).toMatch(/N\/D/);
  });
});
