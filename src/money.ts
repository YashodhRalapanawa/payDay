import type { IconName } from './icons';
import { C, Theme, Tone } from './theme';

/* ---------- What is saved on the phone ---------- */
export type Tx = { id: string; name: string; cat: string; date: string; amt: number; note: string; at: number; recId?: string; recDue?: string; loanId?: string };
export type Every = 'month' | '3 months' | 'year' | 'once';
/* A bill, or an income that repeats. `due` is the first date not paid yet; `day` keeps the 31st from drifting. */
export type Rec = { id: string; kind: 'bill' | 'in'; name: string; amt: number; due: string; day: number; every: Every; cat: string; done: boolean };
export type Budget = { cat: string; limit: number };
export type Loan = { id: string; who: string; why: string; amt: number; before: number; per: number; first: string; on: string };
export type Move = { id: string; date: string; amt: number; note: string };
export type Goal = { id: string; name: string; icon: IconName; tone: Tone; target: number; by: string; hist: Move[] };
export type Settings = { name: string; payday: number; limit: number; start: number; since: string };
export type Data = { v: 2; settings: Settings | null; tx: Tx[]; recs: Rec[]; budgets: Budget[]; loans: Loan[]; goals: Goal[]; read: string[]; mute: string[]; theme: Theme; currency: string; hide: boolean; pin: string; backupAt: number | null };
export const EMPTY: Data = { v: 2, settings: null, tx: [], recs: [], budgets: [], loans: [], goals: [], read: [], mute: [], theme: 'phone', currency: 'LKR', hide: false, pin: '', backupAt: null };

export const OUT_CATS = ['Food and tea', 'Groceries', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Education', 'Bills', 'Other'];
export const IN_CATS = ['Salary', 'Freelance', 'Part-time', 'Gift', 'Interest', 'Other income'];
export const BUDGET_CATS = OUT_CATS.filter((c) => c !== 'Bills');
const CAT: Record<string, [IconName, Tone]> = {
  'Food and tea': ['cup', 'gold'], Groceries: ['cart', 'blue'], Transport: ['bus', 'violet'], Shopping: ['bag', 'pink'], Entertainment: ['film', 'cyan'], Health: ['heart', 'green'], Education: ['book', 'blue'], Bills: ['bill', 'steel'], Loans: ['loan', 'orchid'], Other: ['more', 'grey'],
  Salary: ['cal', 'gold'], Freelance: ['work', 'gold'], 'Part-time': ['user', 'gold'], Gift: ['gift', 'gold'], Interest: ['in', 'gold'], 'Borrowed money': ['loan', 'gold'], 'Other income': ['more', 'gold'],
};
export const catOf = (c: string) => { const [icon, tone] = CAT[c] || CAT.Other; return { icon, color: C[tone] }; };
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/* ---------- Dates: local 'YYYY-MM-DD' text, so they never move with the time zone ---------- */
const p2 = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const toDate = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s: string, n: number) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); };
export const diff = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / 864e5);
export const isDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(toDate(s)) === s;
/* Same day `n` months on; short months use their last day. */
const onDay = (y: number, m: number, day: number) => iso(new Date(y, m, Math.min(day, new Date(y, m + 1, 0).getDate())));
export const addMonths = (s: string, n: number, day = toDate(s).getDate()) => { const d = toDate(s); return onDay(d.getFullYear(), d.getMonth() + n, day); };

const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const longDay = (s: string) => { const d = toDate(s); return `${DAY[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`; };
export const shortDay = (s: string) => { const d = toDate(s); return `${DAY[d.getDay()].slice(0, 3)} ${d.getDate()} ${MON[d.getMonth()].slice(0, 3)}`; };
export const fullDate = (s: string) => { const d = toDate(s); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
export const monthYear = (s: string) => { const d = toDate(s); return `${MON[d.getMonth()]} ${d.getFullYear()}`; };
export const mon3 = (s: string) => MON[toDate(s).getMonth()].slice(0, 3);
export const weekday = (s: string) => DAY[toDate(s).getDay()].slice(0, 3);
export const near = (s: string, today: string) => (s === today ? 'Today' : s === addDays(today, -1) ? 'Yesterday' : toDate(s).getFullYear() === toDate(today).getFullYear() ? shortDay(s) : fullDate(s));
export const dayWord = (n: number) => n + (n === 1 ? ' day' : ' days');
export const inDays = (d: string, today: string) => { const n = diff(today, d); return n < 0 ? dayWord(-n) + ' late' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`; };

/* Amounts are kept with at most two decimals. Computers add decimals slightly wrong (0.1 + 0.2), so round after every sum. */
export const cents = (n: number) => Math.round(n * 100) / 100 || 0;

/* ---------- Showing money ---------- */
export const CURRENCIES: [string, string, string][] = [['LKR', 'Sri Lankan rupee', 'Rs '], ['USD', 'US dollar', '$'], ['EUR', 'Euro', '€'], ['GBP', 'British pound', '£'], ['INR', 'Indian rupee', '₹'], ['AUD', 'Australian dollar', 'A$']];
let symbol = 'Rs ', hidden = false;
export const setMoneyLook = (currency: string, hide: boolean) => { symbol = (CURRENCIES.find((c) => c[0] === currency) || CURRENCIES[0])[2]; hidden = hide; };
export const sym = () => symbol.trim();
/* Commas in the whole part only. Also used for text that is still being typed, such as '1250.' */
export const group = (t: string) => { const [w, f] = t.split('.'); return w.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f === undefined ? '' : '.' + f); };
/* Shows cents only when there are some. */
export const plain = (n: number) => { const a = cents(Math.abs(n)); return group(Number.isInteger(a) ? String(a) : a.toFixed(2)); };
export const fmt = (n: number) => (hidden ? '•••' : plain(n));
/* cash: with the currency, without a sign. rs: with a minus when below zero. raw: never hidden, for amounts being typed. */
export const cash = (n: number) => symbol + fmt(n);
export const rs = (n: number) => (cents(n) < 0 ? '−' : '') + cash(n);
export const raw = (n: number) => symbol + plain(n);
export const signed = (n: number) => (n < 0 ? '−' : '+') + fmt(n);
/* For the narrow chart labels: no cents on big amounts. */
export const short = (n: number) => fmt(Math.abs(n) >= 1000 ? Math.round(n) : n);
/* Turns typed or pasted text into an amount such as '1250.5'. Many phones only offer a comma for decimals, so a comma typed last counts as the point. */
export function typed(t: string, pasted = false) {
  let s = t.replace(/[^\d]*[a-z][^\d]*/gi, '').replace(/[^\d.,]/g, '');
  const c = s.lastIndexOf(','), d = s.lastIndexOf('.');
  if (c > d && (pasted ? /,\d{1,2}$/.test(s) : d < 0 && c === s.length - 1)) s = s.slice(0, c).replace(/\./g, '') + '.' + s.slice(c + 1);
  const [w, ...f] = s.replace(/,/g, '').split('.'), whole = w.replace(/^0+(?=\d)/, '').slice(0, 8);
  return f.length ? `${whole || '0'}.${f.join('').slice(0, 2)}` : whole;
}
export const ordinal = (n: number) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
export const pct = (a: number, b: number) => (b > 0 ? Math.floor((a / b) * 100) : 0);

/* ---------- Pay months: from one payday to the day before the next ---------- */
export function period(today: string, payday: number, back = 0) {
  const d = toDate(today), y = d.getFullYear(), m = d.getMonth() - (today >= onDay(d.getFullYear(), d.getMonth(), payday) ? 0 : 1) - back;
  return { start: onDay(y, m, payday), next: onDay(y, m + 1, payday) };
}
const sum = (l: { amt: number }[]) => cents(l.reduce((a, t) => a + t.amt, 0));
/* Bills and loan payments are planned separately, so they do not eat the daily money. */
export const daily = (t: Tx) => t.amt < 0 && t.cat !== 'Bills' && t.cat !== 'Loans';
export const saved = (g: Goal) => sum(g.hist);
export const allSaved = (d: Data) => cents(d.goals.reduce((a, g) => a + saved(g), 0));
export const spentOn = (d: Data, cat: string, start: string, end: string) => -sum(d.tx.filter((t) => t.amt < 0 && t.cat === cat && t.date >= start && t.date <= end));

export function overview(data: Data, today: string) {
  const s = data.settings!, { start, next } = period(today, s.payday), days = diff(start, next), daysLeft = diff(today, next);
  const inMonth = data.tx.filter((t) => t.date >= start && t.date <= today);
  /* First month: only count the part of the spending money from the day they began using the app. */
  const from = s.since > start && s.since <= today ? s.since : start;
  const allowance = from === start ? s.limit : Math.round((s.limit * diff(from, next)) / days);
  const mine = inMonth.filter((t) => daily(t) && t.date >= from);
  const before = -sum(mine.filter((t) => t.date < today)), todaySpent = -sum(mine.filter((t) => t.date === today));
  const todayLimit = Math.max(0, daysLeft === 1 ? cents(allowance - before) : Math.floor((allowance - before) / daysLeft));
  const byCat: Record<string, number> = {};
  inMonth.forEach((t) => { if (t.amt < 0) byCat[t.cat] = cents((byCat[t.cat] || 0) - t.amt); });
  /* The starting balance already includes anything from before `since`, so older entries do not change it. */
  const balance = cents(s.start + sum(data.tx.filter((t) => t.date >= s.since))), put = allSaved(data);
  return {
    start, next, days, daysLeft, balance, saved: put, usable: cents(balance - put), income: sum(inMonth.filter((t) => t.amt > 0)), expenses: -sum(inMonth.filter((t) => t.amt < 0)),
    savedNow: cents(data.goals.reduce((a, g) => a + sum(g.hist.filter((h) => h.date >= start && h.date <= today)), 0)),
    allowance, monthLeft: cents(allowance - before - todaySpent), todaySpent, todayLimit, todayLeft: cents(todayLimit - todaySpent), perDay: Math.floor(s.limit / days),
    cats: Object.entries(byCat).sort((a, b) => b[1] - a[1]),
  };
}
export type RunDay = { date: string; total: number; st: 'past' | 'today' | 'next' };
/* Each day from the last payday to the day before the next one, with what was spent on it. */
export function run(data: Data, today: string): RunDay[] {
  const { start, next } = period(today, data.settings!.payday), by: Record<string, number> = {};
  data.tx.forEach((t) => { if (daily(t)) by[t.date] = cents((by[t.date] || 0) - t.amt); });
  return Array.from({ length: diff(start, next) }, (_, i) => { const date = addDays(start, i); return { date, total: by[date] || 0, st: date < today ? 'past' : date === today ? 'today' : 'next' }; });
}
export const week = (data: Data, today: string) => Array.from({ length: 7 }, (_, i) => { const d = addDays(today, i - 6); return { date: d, total: -sum(data.tx.filter((t) => t.date === d && daily(t))) }; });
export function month(data: Data, today: string, back: number) {
  const { start, next } = period(today, data.settings!.payday, back), l = data.tx.filter((t) => t.date >= start && t.date < next), out = (f: (t: Tx) => boolean) => -sum(l.filter((t) => t.amt < 0 && f(t)));
  return { start, end: addDays(next, -1), income: sum(l.filter((t) => t.amt > 0)), bills: out((t) => t.cat === 'Bills'), loans: out((t) => t.cat === 'Loans'), spending: out(daily), saved: cents(data.goals.reduce((a, g) => a + sum(g.hist.filter((h) => h.date >= start && h.date < next)), 0)), count: l.length };
}
export const newestFirst = (a: Tx, b: Tx) => (a.date === b.date ? b.at - a.at : a.date < b.date ? 1 : -1);

/* ---------- Bills and repeating income ---------- */
const STEP: Record<Every, number> = { month: 1, '3 months': 3, year: 12, once: 0 };
export const perMonth = (r: Rec) => (STEP[r.every] ? cents(r.amt / STEP[r.every]) : 0);
export function payRec(d: Data, id: string, amt: number, date: string): Data {
  const r = d.recs.find((x) => x.id === id);
  if (!r || r.done || amt <= 0) return d;
  const bill = r.kind === 'bill', t: Tx = { id: newId(), name: r.name, cat: bill ? 'Bills' : r.cat, date, amt: bill ? -amt : amt, note: '', at: Date.now(), recId: id, recDue: r.due }, tx = [...d.tx, t];
  let due = r.due;
  /* Skip any later date that was already paid. */
  if (r.every !== 'once') do due = addMonths(due, STEP[r.every], r.day); while (tx.some((x) => x.recId === id && x.recDue === due));
  return { ...d, tx, recs: d.recs.map((x) => (x.id === id ? { ...x, due, done: r.every === 'once' } : x)) };
}
/* Every date of a bill that is not paid yet and falls before `end`, oldest first. A bill missed for three months is owed three times. */
export function unpaid(r: Rec, tx: Tx[], end: string): string[] {
  if (r.done) return [];
  const l: string[] = [];
  for (let i = 0, due = r.due; due < end && i < 600; due = addMonths(r.due, STEP[r.every] * ++i, r.day)) {
    if (!i || !tx.some((t) => t.recId === r.id && t.recDue === due)) l.push(due);
    if (r.every === 'once') break;
  }
  return l;
}
export function billsDue(d: Data, today: string, end: string) {
  const list = d.recs.filter((r) => r.kind === 'bill').flatMap((r) => unpaid(r, d.tx, end).map((due) => ({ r, due }))).sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
  return { list, late: list.filter((x) => x.due < today), soon: list.filter((x) => x.due >= today), total: cents(list.reduce((a, x) => a + x.r.amt, 0)) };
}
/* Deleting a bill payment makes that bill unpaid again. */
export function deleteTx(d: Data, id: string): Data {
  const t = d.tx.find((x) => x.id === id);
  return { ...d, tx: d.tx.filter((x) => x.id !== id), recs: !t?.recDue ? d.recs : d.recs.map((r) => (r.id === t.recId ? { ...r, done: false, due: t.recDue! < r.due ? t.recDue! : r.due } : r)) };
}

/* ---------- Loans ---------- */
export function loanInfo(l: Loan, tx: Tx[]) {
  const pays = tx.filter((t) => t.loanId === l.id && t.amt < 0).sort(newestFirst), app = -sum(pays), planned = cents(l.amt - l.before), day = toDate(l.first).getDate();
  const rows: { date: string; amt: number; had: number; st: 'paid' | 'next' | 'later' }[] = [];
  let run = 0, open = true;
  for (let i = 0; run < planned && i < 600; i++) {
    const amt = cents(Math.min(l.per, planned - run)), had = cents(Math.max(0, Math.min(amt, app - run))), full = had >= amt;
    rows.push({ date: addMonths(l.first, i, day), amt, had, st: full ? 'paid' : open ? 'next' : 'later' });
    if (!full) open = false;
    run = cents(run + amt);
  }
  const paid = cents(l.before + app), next = rows.find((r) => r.st === 'next') || null;
  return { pays, paid, left: Math.max(0, cents(l.amt - paid)), rows, next: next && { date: next.date, amt: cents(next.amt - next.had) }, end: rows.length ? rows[rows.length - 1].date : l.first };
}

/* The most one repayment can be: what is left on the loan without it. No limit when it is not a repayment. */
export function maxRepay(d: Data, t: Tx) {
  const l = t.amt < 0 && d.loans.find((x) => x.id === t.loanId);
  return l ? Math.max(0, cents(l.amt - l.before + sum(d.tx.filter((x) => x.loanId === l.id && x.amt < 0 && x.id !== t.id)))) : Infinity;
}

/* ---------- Goals ---------- */
/* Deleting a deposit must not leave a goal with less than nothing. Money taken out later has to go first. */
export const canDrop = (g: Goal, id: string) => { const rest = sum(g.hist.filter((h) => h.id !== id)); return rest >= 0 || rest >= saved(g); };
export function goalInfo(g: Goal, today: string) {
  const s = saved(g), left = Math.max(0, cents(g.target - s)), a = toDate(today), b = toDate(g.by), months = Math.max(1, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth());
  return { saved: s, left, p: Math.min(100, pct(s, g.target)), done: s >= g.target, months, per: Math.min(left, Math.ceil(left / months)) };
}

/* ---------- Reminders shown inside the app ---------- */
export type Note = { id: string; type: string; icon: IconName; title: string; text: string; act: string; to: any; warn?: boolean };
export const NOTE_TYPES: [string, string, string][] = [['bill', 'Bill reminders', '3 days before, and when one is late'], ['budget', 'Budget warnings', 'At 80%, and when you go over'], ['loan', 'Loan payments', '5 days before, and when one is late'], ['income', 'Money coming in', 'When income is expected'], ['goal', 'Goal updates', 'At 25%, 50%, 75% and 100%']];
export function notes(d: Data, today: string): Note[] {
  if (!d.settings) return [];
  const { start } = period(today, d.settings.payday), out: (Note & { sort: number })[] = [], L = (n: string) => n[0].toLowerCase() + n.slice(1);
  d.recs.filter((r) => !r.done).forEach((r) => {
    const n = diff(today, r.due), bill = r.kind === 'bill', owed = bill ? unpaid(r, d.tx, today).length : 0;
    if (bill && n <= 3) out.push({ sort: n, id: `bill-${r.id}-${r.due}-${n < 0 ? 'late' : 'soon'}`, type: 'bill', icon: n < 0 ? 'warn' : 'bill', warn: n < 0, title: n < 0 ? `${r.name} is ${dayWord(-n)} late` : n === 0 ? `${r.name} is due today` : `${r.name} is due ${L(inDays(r.due, today))}`, text: owed > 1 ? `${owed} payments, ${cash(r.amt * owed)} in all` : `${cash(r.amt)}, ${shortDay(r.due)}`, act: 'See bill', to: { name: 'rec', id: r.id } });
    if (!bill && n <= 0) out.push({ sort: 1, id: `in-${r.id}-${r.due}`, type: 'income', icon: 'in', title: `Did ${r.name} arrive?`, text: `${cash(r.amt)} was expected ${n === 0 ? 'today' : shortDay(r.due)}`, act: 'See income', to: { name: 'rec', id: r.id } });
  });
  d.loans.forEach((l) => {
    const i = loanInfo(l, d.tx); if (!i.next) return; const n = diff(today, i.next.date);
    if (n <= 5) out.push({ sort: n, id: `loan-${l.id}-${i.next.date}-${n < 0 ? 'late' : 'soon'}`, type: 'loan', icon: 'loan', warn: n < 0, title: n < 0 ? `Payment to ${l.who} is ${dayWord(-n)} late` : `Pay ${l.who} ${L(inDays(i.next.date, today))}`, text: `${cash(i.next.amt)}, ${shortDay(i.next.date)}`, act: 'See loan', to: { name: 'loan', id: l.id } });
  });
  d.budgets.forEach((b) => {
    const u = spentOn(d, b.cat, start, today); if (u < b.limit * 0.8) return; const over = u > b.limit;
    out.push({ sort: 3, id: `budget-${b.cat}-${start}-${over ? 'over' : 'near'}`, type: 'budget', icon: 'pie', warn: true, title: over ? `${b.cat} is over budget` : `${b.cat} is almost used up`, text: over ? `${cash(u - b.limit)} over your ${cash(b.limit)}` : `${cash(b.limit - u)} of ${cash(b.limit)} left`, act: 'See budget', to: { name: 'budget', cat: b.cat } });
  });
  d.goals.forEach((g) => { const p = goalInfo(g, today).p, m = [100, 75, 50, 25].find((x) => p >= x); if (m) out.push({ sort: 9, id: `goal-${g.id}-${m}`, type: 'goal', icon: g.icon, title: m === 100 ? `You reached ${g.name}` : `${g.name} passed ${m}%`, text: `${cash(saved(g))} of ${cash(g.target)} saved`, act: 'See goal', to: { name: 'goal', id: g.id } }); });
  return out.filter((n) => !d.mute.includes(n.type)).sort((a, b) => a.sort - b.sort);
}

/* ---------- Backup files come from outside, so check every field ---------- */
export function backupText(d: Data) { const { pin, read, backupAt, ...rest } = d; return JSON.stringify({ app: 'PayDay', savedAt: new Date().toISOString(), ...rest }, null, 1); }
export function readBackup(text: string): Data {
  let j: any;
  try { j = JSON.parse(text); } catch { throw new Error('This file is not a PayDay backup.'); }
  if (!j || j.app !== 'PayDay' || !Array.isArray(j.tx) || !j.settings) throw new Error('This file is not a PayDay backup.');
  const need = (ok: unknown) => { if (!ok) throw new Error('This backup is damaged, so nothing was changed.'); };
  const int = (n: unknown, min = -1e12): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= min && n <= 1e15, str = (x: unknown): x is string => typeof x === 'string';
  const amt = (n: unknown, min = -1e12): n is number => typeof n === 'number' && Number.isFinite(n) && cents(n) === n && n >= min && n <= 1e12;
  const seen = new Set<string>(), id = (x: any) => { need(str(x) && x && !seen.has(x)); seen.add(x); return x as string; };
  const list = <T,>(x: any, f: (y: any) => T): T[] => { if (x === undefined) return []; need(Array.isArray(x)); return x.map((y: any) => { need(y && typeof y === 'object'); return f(y); }); };
  const s = j.settings; need(int(s.payday, 1) && s.payday <= 31 && amt(s.limit, 0) && amt(s.start) && isDate(s.since));
  const icon = (x: any): IconName => (GOAL_ICONS.includes(x) ? x : 'goal'), tone = (x: any): Tone => (TONES.includes(x) ? x : 'gold');
  return {
    ...EMPTY, settings: { name: str(s.name) ? s.name : '', payday: s.payday, limit: s.limit, start: s.start, since: s.since },
    tx: list(j.tx, (t) => { need(isDate(t.date) && amt(t.amt) && t.amt && str(t.name) && str(t.cat)); return { id: id(t.id), name: t.name, cat: t.cat, date: t.date, amt: t.amt, note: str(t.note) ? t.note : '', at: int(t.at, 0) ? t.at : 0, ...(str(t.recId) && isDate(t.recDue) ? { recId: t.recId, recDue: t.recDue } : {}), ...(str(t.loanId) ? { loanId: t.loanId } : {}) }; }),
    recs: list(j.recs, (r) => { need(str(r.name) && amt(r.amt, 0.01) && isDate(r.due) && int(r.day, 1) && r.day <= 31 && r.every in STEP && (r.kind === 'bill' || r.kind === 'in') && str(r.cat)); return { id: id(r.id), kind: r.kind, name: r.name, amt: r.amt, due: r.due, day: r.day, every: r.every, cat: r.cat, done: !!r.done }; }),
    budgets: list(j.budgets, (b) => { need(BUDGET_CATS.includes(b.cat) && amt(b.limit, 0.01)); return { cat: b.cat, limit: b.limit }; }).filter((b, i, a) => a.findIndex((x) => x.cat === b.cat) === i),
    loans: list(j.loans, (l) => { need(str(l.who) && l.who && amt(l.amt, 0.01) && amt(l.before, 0) && l.before <= l.amt && amt(l.per, 0.01) && isDate(l.first) && isDate(l.on)); return { id: id(l.id), who: l.who, why: str(l.why) ? l.why : '', amt: l.amt, before: l.before, per: l.per, first: l.first, on: l.on }; }),
    goals: list(j.goals, (g) => { need(str(g.name) && amt(g.target, 0.01) && isDate(g.by)); return { id: id(g.id), name: g.name, icon: icon(g.icon), tone: tone(g.tone), target: g.target, by: g.by, hist: list(g.hist, (h) => { need(isDate(h.date) && amt(h.amt)); return { id: id(h.id), date: h.date, amt: h.amt, note: str(h.note) ? h.note : '' }; }) }; }),
    theme: ['dark', 'light', 'phone'].includes(j.theme) ? j.theme : 'phone', currency: CURRENCIES.some((c) => c[0] === j.currency) ? j.currency : 'LKR', hide: !!j.hide, mute: list(j.mute && j.mute.map((m: any) => ({ m })), (x) => String(x.m)),
  };
}
export const GOAL_ICONS: IconName[] = ['goal', 'shield', 'phone', 'trip', 'book', 'gift', 'heart', 'home'];
export const TONES: Tone[] = ['blue', 'violet', 'pink', 'gold', 'green', 'steel'];
