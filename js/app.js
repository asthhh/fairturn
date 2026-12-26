import * as C from './circle.js';
import { calendar, payDates } from './calendar.js';
import { WORDS } from './words.js';
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NAMES = { en: ['Aigerim', 'Daniyar', 'Saule', 'Timur', 'Madina', 'Arman', 'Zhanna', 'Ruslan', 'Aliya', 'Marat'], ru: ['Айгерим', 'Данияр', 'Сауле', 'Тимур', 'Мадина', 'Арман', 'Жанна', 'Руслан', 'Алия', 'Марат'], kk: ['Айгерім', 'Данияр', 'Сәуле', 'Тимур', 'Мәдина', 'Арман', 'Жанна', 'Руслан', 'Әлия', 'Марат'] };
let ui = 'en', people = [...NAMES.en], sel = 9, tab = 'circle', st = null; const W = () => WORDS[ui];
const num = v => { const n = Number(String(v).replace(/[\s\u00a0\u202f]/g, '').replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
const group = n => String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ui === 'en' ? ',' : '\u00a0');
const small = () => num($('pay').value) < 500;   // dollars and euros need cents, tenge do not
const money = n => { const a = Math.abs(n), dec = small() && Math.abs(a - Math.round(a)) > .004; const s = dec ? (a.toFixed(2).split('.').map((p, i) => i ? p : group(p)).join(ui === 'en' ? '.' : ',')) : group(a); const c = $('cur').value; return ui === 'en' && '$€₹'.includes(c) ? c + s : `${s}\u00a0${c}`; };
const signed = n => Math.abs(n) < (small() ? .005 : .5) ? '0' : (n > 0 ? '+' : '−') + money(n);
const mode = () => document.querySelector('[name=mode]:checked').value;
const unit = p => p >= 20000 ? 100 : p >= 2000 ? 10 : p >= 500 ? 1 : .01;

function solve() {
  const pay = num($('pay').value), n = people.length, r = $('rate').value === 'own' ? num($('own').value) : +$('rate').value;
  if (!(pay > 0) || !(r >= 0 && r <= 1000)) throw new Error('bad');
  const period = $('period').value, i = C.perPeriod(r / 100, period), m = mode(), u = unit(pay);
  let pays = Array(n).fill(pay);
  if (m === 'fair') { const f = u === .01 ? 100 : 1; pays = C.fairPays(n, pay * f, i, u * f).map(x => x / f); }
  return { pay, n, r, i, m, u, period, pays, pot: n * pay, g: m === 'two' ? C.reversedGains(n, pay, i) : C.gains(pays, i) };
}
function draw() {
  const w = W(); $('ownBox').hidden = $('rate').value !== 'own';
  try { st = solve(); $('err').textContent = ''; } catch (e) { if (e.message !== 'bad') throw e; $('err').textContent = w.bad; return; }
  sel = Math.min(sel, st.n - 1); const { n, g, pays, pot, period, m } = st, tol = m === 'fair' ? n * st.u : st.u, lvl = x => Math.abs(x) <= tol;
  // the table
  const cx = 260, cy = 232, R = n > 14 ? 188 : 170, rr = n > 20 ? 13 : n > 14 ? 17 : 24; let s = `<circle cx="${cx}" cy="${cy}" r="${R - rr - 20}" fill="var(--cloth)"/><circle cx="${cx}" cy="${cy}" r="${R - rr - 30}" fill="none" stroke="var(--gold)" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>`;
  s += `<text x="${cx}" y="${cy - 12}" text-anchor="middle" fill="#fff" font-size="18" font-weight="500">${esc(w.potIs)}</text><text x="${cx}" y="${cy + 20}" text-anchor="middle" fill="#fff" font-size="${pot >= 1e7 ? 22 : 28}" font-weight="750">${money(pot)}</text>`;
  people.forEach((p, k) => {
    const a = -Math.PI / 2 + 2 * Math.PI * k / n, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), c = Math.cos(a), side = Math.abs(c) < .25 ? 'middle' : c > 0 ? 'start' : 'end', lx = x + (side === 'middle' ? 0 : c > 0 ? rr + 7 : -rr - 7), up = side === 'middle' ? (Math.sin(a) < 0 ? -rr - 24 : rr + 18) : -1, show = n <= 14;
    s += `<g class="seat${k === sel ? ' sel' : ''}${k <= sel ? ' done' : ''}" tabindex="0" role="button" data-k="${k}" aria-pressed="${k === sel}" aria-label="${esc(`${w.turn(k + 1, period)}, ${p}, ${lvl(g[k]) ? '0' : signed(g[k])}`)}"><circle class="ring" cx="${x}" cy="${y}" r="${rr}"/><text class="num" x="${x}" y="${y + 6.5}" ${rr < 20 ? 'style="font-size:13px"' : ''}>${k + 1}</text>` +
      (show ? `<text x="${lx}" y="${y + up}" text-anchor="${side}">${esc(p.length > 10 ? p.slice(0, 9) + '…' : p)}</text><text class="amt ${lvl(g[k]) ? '' : g[k] > 0 ? 'pos' : 'neg'}" x="${lx}" y="${y + up + 17}" text-anchor="${side}">${m === 'fair' ? money(pays[k]) : lvl(g[k]) ? '0' : signed(g[k])}</text>` : '') + '</g>';
  });
  const had = document.activeElement?.dataset?.k; $('table').innerHTML = s; $('table').setAttribute('aria-label', w.worth); if (had !== undefined) $('table').querySelector(`[data-k="${had}"]`)?.focus();
  // the sentence
  const p = people[sel], when = w.turn(sel + 1, period), v = g[sel], total = pays[sel] * n;
  const first = m === 'fair' ? w.fairSays(p, when, money(pays[sel]), money(pot)) : w.seatSays(p, when, money(total));
  $('say').innerHTML = `<p>${esc(first)}</p><p><strong class="${lvl(v) ? '' : v > 0 ? 'pos' : 'neg'}">${esc(lvl(v) ? w.level : v > 0 ? w.better(money(v)) : w.worse(money(v)))}</strong></p>`;
  const d = Math.max(...g) - Math.min(...g); $('gap').textContent = d <= 2 * tol ? w.gapNone : m === 'two' ? w.gapTwo(money(d)) : w.gap(money(d));
  // what if the rate was guessed wrong?
  const r2 = Math.round(st.r * 2), i2 = C.perPeriod(r2 / 100, period); $('wrong').hidden = m !== 'fair' || !(st.r > 0); if (!$('wrong').hidden) $('wrong').textContent = w.wrong(r2, money(C.worstLoss(pays, i2)), money(C.worstLoss(Array(n).fill(st.pay), i2)));
  // the list
  const big = Math.max(...C.gains(Array(n).fill(st.pay), st.i).map(Math.abs)) || 1;
  $('turns').innerHTML = `<thead><tr><th>${w.hTurn}</th><th>${w.hName}</th><th class="r">${w.hPays}</th><th></th><th class="r">${w.hWorth}</th><th class="r">${w.hOwes}</th></tr></thead><tbody>` + people.map((q, k) => { const x = Math.min(50, 50 * Math.abs(g[k]) / big), z = lvl(g[k]); return `<tr class="${k === sel ? 'sel' : ''}"><td>${k + 1}</td><td>${esc(q)}</td><td class="r">${money(pays[k])}</td><td style="width:28%"><span class="bar"><i class="${g[k] > 0 ? 'w' : 'l'}" style="width:${z ? 0 : x}%;${g[k] > 0 ? '' : `left:${50 - (z ? 0 : x)}%`}"></i></span></td><td class="r ${z ? '' : g[k] > 0 ? 'pos' : 'neg'}">${z ? '0' : signed(g[k])}</td><td class="r">${money(C.stopAfterPot(pays, k + 1).hole)}</td></tr>`; }).join('') + '</tbody>';
  const h = C.stopAfterPot(pays, sel + 1); $('riskSay').textContent = h.pots ? w.riskSays(p, money(h.hole), h.pots, money(h.each)) : w.riskNone(p); st.deposit = C.reserve(pays, st.u); $('deposit').textContent = w.reserveSays(money(st.deposit), n);
}
function list() {
  const w = W(); $('people').innerHTML = people.map((p, k) => `<li><b>${k + 1}</b><input value="${esc(p)}" data-n="${k}" maxlength="24" aria-label="${esc(w.nameOf(k + 1))}"><button type="button" data-up="${k}" ${k ? '' : 'disabled'} aria-label="${esc(w.up(p))}">↑</button><button type="button" data-del="${k}" ${people.length > 2 ? '' : 'disabled'} aria-label="${esc(w.remove(p))}">×</button></li>`).join(''); $('add').disabled = people.length >= 30;
}
function check() {
  const w = W(), pay = num($('oPay').value), times = Math.max(1, Math.round(num($('oTimes').value) || 1)), get = num($('oGet').value), bring = Math.max(0, Math.round(num($('oBring').value) || 0));
  if (!(pay > 0) || !(get > 0)) { $('verdict').innerHTML = `<p class="err">${w.bad}</p>`; return; }
  const r = C.checkOffer({ pay, times, promised: get, recruits: bring }), win = Math.floor(r.winnersAtMost * 100 + 1e-9), kz = C.stepBeyond(r.steps, 20e6);
  let h = `<h3 class="${r.adds && !bring ? 'pos' : 'neg'}">${r.adds ? w.vYes : w.vNo}</h3>`;
  if (!r.adds) h += `<div class="crowd" aria-hidden="true">${Array.from({ length: 100 }, (_, k) => `<i class="${k < win ? 'ok' : ''}"></i>`).join('')}</div><p>${w.vNoWhy(r.newcomers, win === 0 ? '1' : win, 100 - Math.max(win, 1))}</p>`;
  else h += `<p>${bring ? w.vRecruit : w.vYesWhy}</p>`;
  if (kz) { h += `<p>${w.waves(bring, kz)}</p><div class="scroll steps"><table><thead><tr><th>${w.step}</th><th class="r">${w.people}</th><th></th></tr></thead><tbody>` + [[1000, w.wTown], [1e5, w.wCity], [20e6, w.wKz], [8.2e9, w.wEarth]].map(([q, name]) => { const x = r.steps.find(z => z.all > q); return x ? `<tr><td>${x.step}</td><td class="r">${group(x.all)}</td><td>&gt; ${esc(name)}</td></tr>` : ''; }).join('') + '</tbody></table></div>'; }
  $('verdict').innerHTML = h; $('gameNote').hidden = !(pay === 14300 && get === 114000);
}
const preset = (a, b, c, d) => { [$('oPay').value, $('oTimes').value, $('oGet').value, $('oBring').value] = [a, b, c, d]; check(); };
function show(t) { tab = t; for (const [b, p, k] of [['tabCircle', 'circle', 'circle'], ['tabCheck', 'check', 'check']]) { $(b).setAttribute('aria-selected', t === k); $(b).tabIndex = t === k ? 0 : -1; $(p).hidden = t !== k; } }
function speak() { document.documentElement.lang = ui; document.querySelectorAll('[data-t]').forEach(e => { e.textContent = W()[e.dataset.t]; }); document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === ui)); list(); draw(); check(); }
function dates() { const [y, m, d] = $('start').value.split('-').map(Number); return people.map((_, k) => { if (!y) return ''; let t; if (st.period === 'week') t = new Date(y, m - 1, d + 7 * k); else { t = new Date(y, m - 1 + k, 1); t.setDate(Math.min(d, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())); } return [t.getDate(), t.getMonth() + 1].map(x => String(x).padStart(2, '0')).join('.') + '.' + t.getFullYear(); }); }
$('print').addEventListener('click', () => {
  if (!st) return; const w = W(), D = dates(); const rows = (o, add) => o.map((k, j) => `<tr><td>${add + j + 1}</td><td>${D2[add + j]}</td><td>${esc(people[k])}</td><td class="r">${money(st.pays[k])}</td><td></td></tr>`).join('');
  let D2 = D; const fwd = people.map((_, k) => k); if (st.m === 'two') { const keep = people; people = [...people, ...people]; D2 = dates(); people = keep; }
  $('sheet').innerHTML = `<h1>${w.aTitle}</h1><p>${esc(w.aLine(st.n, money(st.pot), w[st.period]))}</p><table><thead><tr><th>${w.hTurn}</th><th>${w.aDate}</th><th>${w.aGets}</th><th class="r">${w.hPays}</th><th>${w.aSign}</th></tr></thead><tbody>${rows(fwd, 0)}${st.m === 'two' ? rows([...fwd].reverse(), st.n) : ''}</tbody></table><ol>${w.aRules.map(r => `<li>${r}</li>`).join('')}<li>${w.aDeposit(money(st.deposit))}</li></ol><p>${w.aFoot}</p>`; print();
});
$('remind').addEventListener('click', () => {
  const first = $('start').value.split('-').map(Number); if (!st || !first[0]) return; const w = W(), order = people.map((_, k) => k), turns = st.m === 'two' ? [...order, ...[...order].reverse()] : order;
  const note = w.remindNote(people.map((p, k) => `${p} ${money(st.pays[k])}`).join(', ')), D = payDates(first, turns.length, st.period);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([calendar(turns.map((k, j) => ({ date: D[j], title: w.remindTitle(people[k], money(st.pot)), note })))], { type: 'text/calendar' })); a.download = 'savings-circle.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$('setup').addEventListener('input', e => { if (e.target.dataset.n !== undefined) people[+e.target.dataset.n] = e.target.value; draw(); });
$('setup').addEventListener('submit', e => e.preventDefault()); $('offer').addEventListener('submit', e => e.preventDefault()); $('offer').addEventListener('input', check);
$('people').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.up) { const k = +b.dataset.up; [people[k - 1], people[k]] = [people[k], people[k - 1]]; sel = k - 1; list(); draw(); $('people').querySelector(`[data-up="${Math.max(1, k - 1)}"]`)?.focus(); } else { people.splice(+b.dataset.del, 1); list(); draw(); } });
$('add').addEventListener('click', () => { if (people.length < 30) { people.push(NAMES[ui].find(n => !people.includes(n)) || String(people.length + 1)); list(); draw(); } });
$('table').addEventListener('click', e => { const g = e.target.closest('[data-k]'); if (g) { sel = +g.dataset.k; draw(); } });
$('table').addEventListener('keydown', e => { const g = e.target.closest('[data-k]'); if (!g) return; const k = +g.dataset.k, n = people.length, to = { ArrowRight: (k + 1) % n, ArrowDown: (k + 1) % n, ArrowLeft: (k + n - 1) % n, ArrowUp: (k + n - 1) % n, Enter: k, ' ': k }[e.key]; if (to === undefined) return; e.preventDefault(); sel = to; draw(); $('table').querySelector(`[data-k="${to}"]`).focus(); });
document.querySelectorAll('[name=mode]').forEach(r => r.addEventListener('change', draw));
$('tabCircle').addEventListener('click', () => show('circle')); $('tabCheck').addEventListener('click', () => show('check'));
document.querySelector('.tabs').addEventListener('keydown', e => { if (/Arrow(Left|Right)/.test(e.key)) { show(tab === 'circle' ? 'check' : 'circle'); $(tab === 'circle' ? 'tabCircle' : 'tabCheck').focus(); } });
$('game').addEventListener('click', () => preset(14300, 1, 114000, 2)); $('real').addEventListener('click', () => preset(50000, 10, 500000, 0));
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { if (people.every((p, k) => p === NAMES[ui][k]) && people.length <= 10) people = NAMES[b.dataset.lang].slice(0, people.length); ui = b.dataset.lang; speak(); try { localStorage.setItem('fairturn-ui', ui); } catch {} }));
$('copy').addEventListener('click', async () => { const u = location.href.split('#')[0] + '#' + new URLSearchParams({ ui, pay: $('pay').value, every: $('period').value, cur: $('cur').value, rate: $('rate').value, own: $('own').value, mode: mode(), start: $('start').value, who: people.join('|') }); try { await navigator.clipboard.writeText(u); } catch { history.replaceState(null, '', u); } $('copy').textContent = W().copied; setTimeout(() => { $('copy').textContent = W().copy; }, 1800); });
try { const s = localStorage.getItem('fairturn-ui'); if (WORDS[s]) { ui = s; people = [...NAMES[s]]; } } catch {}
$('pay').value = '50000'; { const t = new Date(); t.setMonth(t.getMonth() + 1, 1); $('start').value = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-01`; }
{ const q = new URLSearchParams(location.hash.slice(1)); if (q.get('who')) { const who = q.get('who').split('|').slice(0, 30).map(x => x.slice(0, 24)); if (who.length > 1) people = who; if (WORDS[q.get('ui')]) ui = q.get('ui'); if (num(q.get('pay')) > 0) $('pay').value = q.get('pay').slice(0, 14); const pick = (id, v) => { if ([...$(id).options].some(o => (o.value || o.text) === v)) $(id).value = v; }; pick('period', q.get('every')); pick('cur', q.get('cur')); pick('rate', q.get('rate')); if (num(q.get('own')) >= 0) $('own').value = q.get('own').slice(0, 6); if (/^\d{4}-\d\d-\d\d$/.test(q.get('start'))) $('start').value = q.get('start'); const r = [...document.querySelectorAll('[name=mode]')].find(x => x.value === q.get('mode')); if (r) r.checked = true; } }
sel = people.length - 1; preset(14300, 1, 114000, 2); show('circle'); speak();
