import type { BrazilRegionalContext } from '@/lib/brazil/types';
import { EvidenceIcon } from '@/components/pixel/evidence-icon';
import { pamNoteState } from '@/lib/brazil/pam-note';
import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

export function BrazilContextNote({ compact = false, context }: { compact?: boolean; context?: BrazilRegionalContext | null }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const message = context?.municipality
    ? context.zarc
      ? ui('brazilContextNote.ibgeCodeZarcRecordsAreAvailable', en, [context.municipality.name, context.municipality.uf, context.municipality.code, context.zarc.safra, Object.keys(context.zarc.crops).length])
      : ui('brazilContextNote.wasIdentifiedInTheIbgeMesh', en, [context.municipality.name, context.municipality.uf])
    : context?.country === null
      ? ui('brazilContextNote.thisCoordinateWasNotAssociatedWith', en)
      : ui('brazilContextNote.inBrazilCoordinatesAreAssociatedWith', en);
  const pam = context?.pam;
  return <aside className={`rounded-lg border border-cyan-300/50 bg-cyan-500/10 text-cyan-100 ${compact ? 'p-3 text-xs' : 'p-4 text-sm'}`} aria-label={ui('brazilContextNote.brazilianSourceScope', en)}><b className="inline-flex items-center gap-2"><EvidenceIcon kind="regional" size={16} />{ui('brazilContextNote.brazilContext', en)}</b><p className="mt-1">{message}</p>{pam ? <details className="mt-2"><summary className="cursor-pointer font-semibold">{ui('brazilContextNote.observedMunicipalProduction', en)} — PAM {pam.year}</summary><ul className="mt-2 list-disc space-y-1 pl-5">{pam.products.map((product) => <li key={product.productCode}>{product.productLabel}: {product.harvestedAreaHa?.toLocaleString((en ? 'en-US' : 'pt-BR')) ?? 'N/D'} {ui('brazilContextNote.harvestedHa', en)}{product.caveat ? ` — ${product.caveat}` : ''}</li>)}</ul><p className="mt-2">{pam.caveat}</p><a className="mt-2 inline-block underline" href={pam.sourceUrl} rel="noreferrer" target="_blank">{ui('brazilContextNote.ibgeSidraSource', en)}</a></details> : pamNoteState(context) === 'none' ? <p className="mt-2">{ui('brazilContextNote.pamNoCoveredPositiveObservationFor', en)}</p> : null}</aside>;
}
