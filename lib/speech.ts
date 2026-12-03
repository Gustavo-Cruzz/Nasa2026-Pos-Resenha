import { ui } from '@/lib/ui-text';

export type SpeechLocale = 'pt-BR' | 'en';
export interface RecognitionResultEvent extends Event { results: { [index: number]: { [index: number]: { transcript: string } } } }
export interface RecognitionErrorEvent extends Event { error: string }
export interface RecognitionInstance { lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number; start(): void; stop(): void; abort(): void; onresult: ((event: RecognitionResultEvent) => void) | null; onerror: ((event: RecognitionErrorEvent) => void) | null; onend: (() => void) | null }
export type RecognitionConstructor = new () => RecognitionInstance;
declare global { interface Window { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor } }
export const speechLanguage = (locale: SpeechLocale): 'pt-BR' | 'en-US' => (locale === 'en' ? 'en-US' : 'pt-BR');
export const recognitionConstructor = (scope: Pick<Window, 'SpeechRecognition' | 'webkitSpeechRecognition'> = window) => scope.SpeechRecognition ?? scope.webkitSpeechRecognition;
export function recognitionError(error: string, locale: SpeechLocale): string { const en = locale === 'en'; if (error === 'not-allowed' || error === 'service-not-allowed') return ui('speech.microphoneAccessWasDeniedAllowIt', en); if (error === 'no-speech') return ui('speech.iDidNotHearAnythingTry', en); if (error === 'audio-capture') return ui('speech.noMicrophoneIsAvailable', en); if (error === 'network') return ui('speech.voiceRecognitionNeedsAnInternetConnectio', en); return ui('speech.iCouldNotUnderstandTryAgain', en); }
/** Short utterances make pause, stop and mobile synthesis more reliable. */
export function splitForSpeech(text: string, maxLength = 240): string[] { const normalized = text.replace(/\s+/g, ' ').trim(); if (!normalized) return []; const sentences = normalized.match(/[^.!?]+[.!?]?/g)?.map((item) => item.trim()).filter(Boolean) ?? [normalized]; const chunks: string[] = []; for (const sentence of sentences) { if (sentence.length <= maxLength) { chunks.push(sentence); continue; } const words = sentence.split(' '); let current = ''; for (const word of words) { if (current && `${current} ${word}`.length > maxLength) { chunks.push(current); current = word; } else current = current ? `${current} ${word}` : word; } if (current) chunks.push(current); } return chunks; }
