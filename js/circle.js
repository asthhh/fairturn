// Fair Turn core. No DOM, no network. Seats are numbered 1..n in payout order.
// Every period each member pays in, and one member takes the whole pot, their own payment included.

export const perPeriod = (yearly, period) => (1 + yearly) ** (1 / (period === 'week' ? 52 : 12)) - 1;
const disc = (i, t) => (1 + i) ** -t;
export const annuity = (i, n) => { let s = 0; for (let t = 1; t <= n; t++) s += disc(i, t); return s; };

// Gain (+) or loss (-) of each seat in start-of-circle money. pays[k] is what seat k+1 pays every period.
export function gains(pays, i) {
  const n = pays.length, pot = pays.reduce((a, b) => a + b, 0), A = annuity(i, n);
  return pays.map((c, k) => pot * disc(i, k + 1) - c * A);
}

// Payments that give every seat the same value and leave the pot unchanged.
// Seat k gets pot * v^k and pays c_k * A, so c_k = pot * v^k / A. These add up to the pot because A is the sum of v^k.
export function fairPays(n, pay, i, unit = 1) {
  const pot = n * pay, A = annuity(i, n), exact = Array.from({ length: n }, (_, k) => pot * disc(i, k + 1) / A);
  return roundTo(exact, pot, unit);
}
// Round to whole units without changing the total: the largest remainders go up.
export function roundTo(exact, total, unit) {
  const low = exact.map(x => Math.floor(x / unit + 1e-9)), left = Math.round(total / unit) - low.reduce((a, b) => a + b, 0);
  exact.map((x, k) => [x / unit - low[k], k]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, left).forEach(([, k]) => low[k]++);
  return low.map(x => x * unit);
}

// The payments were set for one rate, but prices rise at another: the largest loss of any seat.
export const worstLoss = (pays, i) => Math.max(0, ...gains(pays, i).map(g => -g));

// Same payments for two circles in a row, the second in reverse order.
export function reversedGains(n, pay, i) {
  const A = annuity(i, 2 * n); return Array.from({ length: n }, (_, k) => n * pay * (disc(i, k + 1) + disc(i, 2 * n - k)) - pay * A);
}

// If a seat takes the pot and then never pays again: what the others are owed, and how many pots come up short.
export const stopAfterPot = (pays, seat) => ({ hole: pays[seat - 1] * (pays.length - seat), pots: pays.length - seat, each: pays[seat - 1] });
// A deposit from everyone, returned at the end, that covers any one member stopping.
export const reserve = (pays, unit = 1) => Math.ceil(Math.max(...pays.map((_, k) => stopAfterPot(pays, k + 1).hole)) / pays.length / unit - 1e-9) * unit;

// Does an offer add up? Money paid out can only come from money paid in.
export function checkOffer({ pay, times = 1, promised, recruits = 0 }) {
  const paid = pay * times, ratio = paid / promised;
  const adds = promised <= paid + 1e-9;
  const newcomers = adds ? 0 : Math.ceil(promised / paid - 1e-9);      // people whose money funds one winner
  const winnersAtMost = adds ? 1 : ratio;                                // share of players who can ever be paid
  const grow = Math.max(recruits, 0), steps = [];
  if (grow >= 2) for (let s = 0, wave = 1, all = 0; s < 40 && all < 8.2e9; s++, wave *= grow) { all += wave; steps.push({ step: s + 1, wave, all }); }
  return { adds, paid, newcomers, winnersAtMost, losers: 1 - winnersAtMost, steps, recruits: grow };
}
export const stepBeyond = (steps, people) => steps.find(s => s.all > people)?.step ?? null;
