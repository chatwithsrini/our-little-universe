export interface Lifetime {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/** Parses "YYYY-MM-DD" or "YYYY-MM-DDTHH:mm" as a local date-time. */
export function parseLocalDate(value: string): Date {
  const [datePart, timePart = '00:00'] = value.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh = 0, mm = 0, ss = 0] = timePart.split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, hh, mm, ss);
}

/** Whole calendar months between two dates (time of day respected). */
function wholeMonthsBetween(from: Date, to: Date): number {
  let months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
  const anchor = new Date(from);
  anchor.setMonth(from.getMonth() + months);
  // setMonth overflows short months (e.g. Jan 31 + 1 month); clamp to month end
  if (anchor.getDate() !== from.getDate()) anchor.setDate(0);
  if (anchor.getTime() > to.getTime()) months -= 1;
  return Math.max(0, months);
}

export function computeLifetime(birth: Date, now: Date): Lifetime {
  const ms = Math.max(0, now.getTime() - birth.getTime());
  const months = wholeMonthsBetween(birth, now);
  return {
    years: Math.floor(months / 12),
    months,
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor(ms / 3_600_000),
    minutes: Math.floor(ms / 60_000),
    seconds: Math.floor(ms / 1000),
  };
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Her birthday in the given year, e.g. "1998-11-29" + 2026 → "Sun · 29 Nov 2026". */
export function formatBirthdayDate(dateOfBirth: string, year: number): string {
  const dob = parseLocalDate(dateOfBirth);
  const day = new Date(year, dob.getMonth(), dob.getDate());
  return `${DAYS[day.getDay()]} · ${day.getDate()} ${MONTHS[day.getMonth()].slice(0, 3)} ${year}`;
}

/** "2027-05" + "2027-06" → "May / June 2027" */
export function formatArrivalWindow(start: string, end: string): string {
  const [sy, sm] = start.split('-').map(Number);
  const [ey, em] = end.split('-').map(Number);
  const startName = MONTHS[(sm || 1) - 1];
  const endName = MONTHS[(em || 1) - 1];
  if (sy === ey && sm === em) return `${startName} ${sy}`;
  if (sy === ey) return `${startName} / ${endName} ${sy}`;
  return `${startName} ${sy} / ${endName} ${ey}`;
}
