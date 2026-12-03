'use client';

import { useEffect, useState } from 'react';

const SAME = 1e-4;
const formatCoordinates = (latitude: number, longitude: number) => `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`;

/** Saved label of the chat/explorer point when it matches these coordinates. */
function storedLabel(latitude: number, longitude: number): string | undefined {
  try {
    const point = JSON.parse(window.localStorage.getItem('field-shift:atlas-point') ?? 'null') as { latitude?: number; longitude?: number; label?: string } | null;
    if (point?.label && Math.abs((point.latitude ?? NaN) - latitude) < SAME && Math.abs((point.longitude ?? NaN) - longitude) < SAME) return point.label;
  } catch { /* storage unavailable */ }
  return undefined;
}

/** Human place name for a point: the saved label, else the IBGE municipality by reverse lookup, else the coordinates. */
export function usePlaceLabel(latitude: number, longitude: number): string {
  const [resolved, setResolved] = useState<{ key: string; label: string }>();
  const key = `${latitude},${longitude}`;
  useEffect(() => {
    const saved = storedLabel(latitude, longitude);
    if (saved) { void Promise.resolve().then(() => setResolved({ key, label: saved })); return; }
    const controller = new AbortController();
    fetch(`/api/places?lat=${latitude}&lon=${longitude}`, { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json() as { status?: string; municipality?: { name: string; uf: string } | null };
        if (body.status === 'ok' && body.municipality) setResolved({ key, label: `${body.municipality.name} (${body.municipality.uf})` });
      })
      .catch(() => { /* keeps the coordinates */ });
    return () => controller.abort();
  }, [key, latitude, longitude]);
  return resolved?.key === key ? resolved.label : formatCoordinates(latitude, longitude);
}
