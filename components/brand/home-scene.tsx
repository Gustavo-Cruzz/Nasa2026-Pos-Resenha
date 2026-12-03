'use client';

import Image from 'next/image';
import { useLocale } from '@/components/locale-provider';
import { ui } from '@/lib/ui-text';

/** Home illustration: a farmer with a tablet under a yellow ipê, Cerrado plateaus, crop rows and a satellite sending data. Decorative; never derived from climate or location. */
export function HomeScene() {
  const { locale } = useLocale();
  const en = locale === 'en';
  return <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-slate-700 bg-slate-800">
    <Image alt={ui('homeScene.pixelArtIllustrationAFarmerWith', en)} className="object-cover [image-rendering:pixelated]" fill priority sizes="(min-width: 768px) 50vw, 100vw" src="/assets/brand/home-cerrado.webp" />
  </div>;
}
