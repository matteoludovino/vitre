/** Calendar days as the API sends them ("2026-11-12"), computed at noon UTC so no DST edge moves a day. */
const at = (isoDate: string) => Date.parse(`${isoDate}T12:00:00Z`);
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const DAY = 86_400_000;

/** The same number of days right before [from, to]: 1–30 Nov → 2–31 Oct. */
export function previousPeriod(from: string, to: string): { from: string; to: string } {
  const days = Math.round((at(to) - at(from)) / DAY) + 1;
  return { from: iso(at(from) - days * DAY), to: iso(at(from) - DAY) };
}

/** Relative change, or null when there is nothing to compare with (a previous value of zero). */
export function change(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return (current - previous) / Math.abs(previous);
}

/** +12,8% / −4,3% / 0,0%, with a real minus sign. */
export function signedPercent(ratio: number): string {
  const text = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Math.abs(ratio * 100));
  if (text === '0,0') return '0,0%';
  return `${ratio > 0 ? '+' : '−'}${text}%`;
}
