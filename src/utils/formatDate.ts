import { getLocale, getRelativeDayLabel } from './locale';

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const today = new Date();

  // Reset time for comparison
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  if (d.getTime() === t.getTime()) {
    return getRelativeDayLabel('today');
  }

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const y = new Date(
    yesterday.getFullYear(),
    yesterday.getMonth(),
    yesterday.getDate()
  );

  if (d.getTime() === y.getTime()) {
    return getRelativeDayLabel('yesterday');
  }

  return new Intl.DateTimeFormat(getLocale(), {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(date);
}
