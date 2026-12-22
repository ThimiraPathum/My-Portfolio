/** Reads the calendar day as written, so a date never shifts with the visitor's time zone. */
function calendarDay(value: string | null | undefined): Date | null {
  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(value ?? '');
  if (!match || match[1] === '0000') return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3] ?? 1));
}

export function monthYear(value: string | null | undefined): string {
  return calendarDay(value)?.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) ?? '';
}

export function period(start: string | null, end: string | null, current: boolean): string {
  return [monthYear(start), current ? 'Present' : monthYear(end)].filter(Boolean).join(' – ');
}

export function fullDate(value: string, month: 'long' | 'short' = 'long'): string {
  return new Date(value).toLocaleDateString('en-US', { month, day: 'numeric', year: 'numeric' });
}
