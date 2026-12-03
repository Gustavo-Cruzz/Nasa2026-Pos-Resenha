import { redirect } from 'next/navigation';

/** "Ajustar plano" now opens as a drawer over the comparison. */
export default function LabPage() {
  redirect('/results?plano=ajustar');
}
