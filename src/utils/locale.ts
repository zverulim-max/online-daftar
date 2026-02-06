export type Language = 'uz' | 'ru';

const LANG_KEY = 'qarz_lang_v1';
const DEFAULT_LANGUAGE: Language = 'uz';

export function normalizeLanguage(value: unknown): Language {
  if (value === 'ru') return 'ru';
  return 'uz';
}

export function getLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  const raw = localStorage.getItem(LANG_KEY);
  return normalizeLanguage(raw);
}

export function setLanguage(lang: Language) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LANG_KEY, normalizeLanguage(lang));
}

export function toLocale(lang: Language): string {
  return lang === 'ru' ? 'ru-RU' : 'uz-UZ';
}

export function getLocale(): string {
  return toLocale(getLanguage());
}

export function getRelativeDayLabel(key: 'today' | 'yesterday', lang?: Language): string {
  const active = lang ?? getLanguage();
  if (active === 'ru') {
    return key === 'today' ? 'Сегодня' : 'Вчера';
  }
  return key === 'today' ? 'Bugun' : 'Kecha';
}
