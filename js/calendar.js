// A calendar file with one all-day event per payment and a reminder the day before.
const pad = n => String(n).padStart(2, '0'), stamp = ([y, m, d]) => `${y}${pad(m)}${pad(d)}`;
const text = s => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
const next = ([y, m, d]) => { const t = new Date(Date.UTC(y, m - 1, d + 1)); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; };
// Lines may hold 75 bytes, and a letter must not be cut in half.
const fold = line => { const enc = new TextEncoder(), out = []; let s = '', b = 0; for (const c of line) { const n = enc.encode(c).length; if (b + n > 74) { out.push(s); s = ' '; b = 1; } s += c; b += n; } return [...out, s].join('\r\n'); };

/** events: [{ date: [y, m, d], title, note }] */
export function calendar(events, now = new Date()) {
  const made = now.toISOString().replace(/[-:]|\.\d+/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fair Turn//EN', 'CALSCALE:GREGORIAN'];
  events.forEach((e, k) => L.push('BEGIN:VEVENT', `UID:${made}-${k}@fairturn`, `DTSTAMP:${made}`, `DTSTART;VALUE=DATE:${stamp(e.date)}`, `DTEND;VALUE=DATE:${stamp(next(e.date))}`, `SUMMARY:${text(e.title)}`, `DESCRIPTION:${text(e.note)}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${text(e.title)}`, 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT'));
  return [...L, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
/** Payment dates: every 7 days, or the same day each month (the last day when a month is shorter). */
export const payDates = ([y, m, d], n, period) => Array.from({ length: n }, (_, k) => { const t = period === 'week' ? new Date(Date.UTC(y, m - 1, d + 7 * k)) : new Date(Date.UTC(y, m - 1 + k, Math.min(d, new Date(Date.UTC(y, m + k, 0)).getUTCDate()))); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; });
