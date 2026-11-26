const dateFmt = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata',
});

/** "29 Nov" (in IST) for a unix-ms time. */
export const dateLabel = (ms) => (Number.isFinite(ms) ? dateFmt.format(new Date(ms)) : '...');

/** "2d 5h" / "5h 12m" / "12m" */
export function countdownLabel(ms) {
  const mins = Math.max(1, Math.ceil(ms / 60000));
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d) return `${d}d ${h}h`;
  return h ? `${h}h ${m}m` : `${m}m`;
}
