import { cropById, crops, type Crop } from '@/lib/catalog';
import type { Coordinates } from '@/lib/schema';
import type { BrazilRegionalContext } from '@/lib/brazil/types';
import type { Locale } from '@/lib/i18n';
import { ui } from '@/lib/ui-text';

export type EvidenceStatus = 'supported' | 'partial' | 'insufficient_evidence' | 'unavailable';
export type EvidenceIndicator = { id: 'temperature' | 'cycle' | 'soil_ph' | 'purpose'; label: string; value: string | null; status: EvidenceStatus; sourceRefs: string[]; explanation: string };
export type CropCoverage = { crop: Crop; status: EvidenceStatus; indicators: EvidenceIndicator[]; warnings: string[]; missingEvidence: string[] };
const P0 = ['soybean', 'maize', 'sorghum', 'sunflower', 'cowpea', 'common_bean', 'upland_rice', 'ruziziensis'] as const;

function range(value: { min: number; max: number } | null, unit: string): string | null { return value ? `${value.min}–${value.max} ${unit}` : null; }

/** Evaluates source applicability, not crop performance or local suitability. */
export function evidenceCoverageAssessment(location: Coordinates | null, cropId: string, regionalContext?: BrazilRegionalContext | null, locale: Locale = 'en'): CropCoverage {
  const en = locale === 'en';
  const crop = cropById.get(cropId as Crop['id']);
  if (!crop) throw new Error(`Unknown crop: ${cropId}`);
  const priorityP0 = (P0 as readonly string[]).includes(crop.id);
  const contextualZarc = Boolean(location && regionalContext?.zarc?.crops[crop.id]);
  const status: EvidenceStatus = contextualZarc ? 'partial' : 'insufficient_evidence';
  const reference = crop.sourceRefs;
  const indicators: EvidenceIndicator[] = [
    { id: 'temperature', label: ui('timelineBands.documentedThermalRange', en), value: range(crop.viableTempC, '°C') ?? range(crop.idealTempC, '°C'), status: crop.viableTempC || crop.idealTempC ? 'partial' : 'insufficient_evidence', sourceRefs: reference, explanation: crop.viableTempC || crop.idealTempC ? (ui('evidenceCoverage.documentedParameterOutsideAnyAutomaticLo', en)) : (ui('evidenceCoverage.nANoVerifiableThermalRange', en)) },
    { id: 'cycle', label: ui('evidenceCoverage.documentedDuration', en), value: range(crop.cycleDaysRange, ui('plantingPanels.days', en)), status: crop.cycleDaysRange ? 'partial' : 'insufficient_evidence', sourceRefs: reference, explanation: crop.cycleDaysRange ? (ui('evidenceCoverage.cycleSourceAvailableItDoesNot', en)) : (ui('evidenceCoverage.nANoVerifiableDurationIs', en)) },
    { id: 'soil_ph', label: ui('evidenceCoverage.phContext', en), value: range(crop.soilPhRange, 'pH'), status: crop.soilPhRange ? 'partial' : 'insufficient_evidence', sourceRefs: reference, explanation: crop.soilPhRange ? (ui('evidenceCoverage.documentedRangeRequiresACompatibleSoil', en)) : (ui('evidenceCoverage.nANoVerifiablePhRange', en)) },
    { id: 'purpose', label: ui('evidenceCoverage.catalogedPurposes', en), value: crop.purposes.join(', '), status: 'partial', sourceRefs: reference, explanation: ui('evidenceCoverage.aCatalogedPurposeDoesNotEqual', en) },
  ];
  const missingEvidence = [...new Set(indicators.filter((indicator) => indicator.status === 'insufficient_evidence').map((indicator) => indicator.id))];
  const place = regionalContext?.municipality ? `${regionalContext.municipality.name} (${regionalContext.municipality.uf})` : null;
  return { crop, status, indicators, warnings: [contextualZarc ? (ui('evidenceCoverage.zarcAvailableForRawCodesPreserved', en, [regionalContext?.zarc?.safra, place])) : place ? (ui('evidenceCoverage.municipalityIdentifiedThereIsNoApplicabl', en, [place, priorityP0 ? 'P0 ' : ''])) : (ui('evidenceCoverage.brazilianSourcesExistInTheCatalog', en))], missingEvidence };
}

export function p0CropCoverage(location: Coordinates | null, regionalContext?: BrazilRegionalContext | null, locale: Locale = 'en'): CropCoverage[] { return P0.map((cropId) => evidenceCoverageAssessment(location, cropId, regionalContext, locale)); }
export const P0_CROP_IDS = P0;
export const p0Crops = crops.filter((crop) => (P0 as readonly string[]).includes(crop.id));
