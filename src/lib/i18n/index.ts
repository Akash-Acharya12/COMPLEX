import { AppLanguage } from '@/types/svastha';
import { TranslationDictionary } from './types';
import { en } from './en';
import { kn } from './kn';
import { hi } from './hi';

export const DICTIONARIES: Record<AppLanguage, TranslationDictionary> = {
  en,
  kn,
  hi,
};

export const SUPPORTED_LANGUAGES: Array<{
  code: AppLanguage;
  nativeName: string;
  englishName: string;
  speechLocale: string;
}> = [
  { code: 'en', nativeName: 'English', englishName: 'English', speechLocale: 'en-IN' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', speechLocale: 'kn-IN' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', speechLocale: 'hi-IN' },
];

export function getDictionary(lang: AppLanguage): TranslationDictionary {
  return DICTIONARIES[lang] ?? en;
}

export function interpolate(
  template: string,
  vars: Record<string, string | number>
): string {
  let out = template;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}
