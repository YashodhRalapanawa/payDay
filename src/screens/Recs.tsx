import { useState } from 'react';
import { View } from 'react-native';
import { billsDue, cash, catOf, cents, Every, fmt, fullDate, goalInfo, IN_CATS, inDays, loanInfo, near, newestFirst, newId, overview, payRec, perMonth, Rec, shortDay, sym, toDate, unpaid } from '../money';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Bar, Big, Btn, Card, CatIcon, Chips, DateField, Dialog, Empty, Err, Field, H2, IconBtn, KV, Line, NumField, Page, PaySheet, Press, Row, SubHead, T, Tag, useForm } from '../ui';
import { TxRow } from './Home';

const EVERY: Every[] = ['month', '3 months', 'year', 'once'], EVERY_WORDS = ['Every month', 'Every 3 months', 'Every year', 'Only once'];
function usePay() {
  const { data, change, today, say } = useStore(), [r, setR] = useState<Rec | null>(null), bill = r?.kind === 'bill';
  return { ask: setR, sheet: r && <PaySheet title={bill ? `Pay ${r.name}` : `${r.name} arrived`} text={bill ? 'Change the amount if this bill was different.' : 'Change the amount if you got more or less.'} amt={r.amt} today={today} yes={bill ? 'Mark as paid' : 'Mark as received'} onClose={() => setR(null)} onSave={(amt, date) => { change((d) => payRec(d, r.id, amt, date)); setR(null); say(bill ? `${r.name} paid` : `${r.name} received`); }} /> };
}
export function Bills() {
  const { data, today } = useStore(), { go } = useNav(), pay = usePay(), o = overview(data, today), all = data.recs.filter((r) => r.kind === 'bill'), add = () => go({ name: 'recEdit', kind: 'bill' });
  const { late, soon, total: left } = billsDue(data, today, o.next), later = all.filter((r) => !r.done && r.due >= o.next).sort((a, b) => (a.due < b.due ? -1 : 1)).map((r) => ({ r, due: r.due }));
  const paid = data.tx.filter((t) => t.recId && t.cat === 'Bills' && t.date >= o.start && t.date <= today).sort(newestFirst), done = cents(-paid.reduce((a, t) => a + t.amt, 0));
  if (!all.length && !paid.length) return <Page><SubHead title="Bills" /><Empty icon="bill" title="No bills yet" text="Add rent, power or anything you pay often. PayDay reminds you inside the app before each one." action={<Btn onPress={add}>Add a bill</Btn>} /></Page>;
  /* A bill missed more than once has a row for each date. Payments go to the oldest date, so only that row has the Pay button. */
  const group = (title: string, l: { r: Rec; due: string }[], c: string) => l.length > 0 && <View><Row><T f={F.b} c={c}>{title}</T><T f={F.b} c={C.mute}>{cash(l.reduce((a, x) => a + x.r.amt, 0))}</T></Row>
    {l.map(({ r, due }) => <View key={r.id + due} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, borderTopWidth: 1, borderColor: C.line }}><Press onPress={() => go({ name: 'rec', id: r.id })} label={`${r.name}, ${inDays(due, today)}`} style={{ flex: 1, minHeight: 56, justifyContent: 'center' }}><T s={16} f={F.b}>{r.name}</T><T s={14} c={c === C.mute ? C.mute : c}>{due < today ? `${shortDay(due)}, ${inDays(due, today)}` : `${shortDay(due)}, ${inDays(due, today).toLowerCase()}`}</T></Press><T s={16} f={F.b}>{fmt(r.amt)}</T>{due === r.due && <Btn label={`Pay ${r.name}`} kind={due < today ? 'warn' : c === C.mute ? 'grey' : 'steel'} onPress={() => pay.ask(r)} style={{ minHeight: 44, paddingVertical: 6, minWidth: 72 }}>Pay</Btn>}</View>)}</View>;
  return (
    <><Page>
      <SubHead title="Bills" right={<IconBtn name="plus" label="Add a bill" onPress={add} />} />
      <View style={{ gap: 8 }}><Big label={`Still to pay before ${shortDay(o.next)}`}>{cash(left)}</Big><Bar p={left + done ? (done / (left + done)) * 100 : 100} c={C.steel} /><T s={14} c={C.mute}>{cash(done)} of {cash(left + done)} paid</T></View>
      {group('Late', late, C.warnText)}{group('Coming up', soon, C.steel)}
      {paid.length > 0 && <View><Row><T f={F.b} c={C.mute}>Paid since payday</T><T f={F.b} c={C.mute}>{cash(done)}</T></Row>{paid.map((t) => <TxRow key={t.id} t={t} sub={`Paid ${near(t.date, today).replace('Today', 'today').replace('Yesterday', 'yesterday')}`} />)}</View>}
      {group('After next payday', later, C.mute)}
      <Btn kind="grey" icon="plus" onPress={add} style={{ marginTop: 'auto' }}>Add a bill</Btn>
    </Page>{pay.sheet}</>
  );
}
export function Income() {
  const { data, today } = useStore(), { go } = useNav(), pay = usePay(), o = overview(data, today), l = data.recs.filter((r) => r.kind === 'in').sort((a, b) => (a.done === b.done ? (a.due < b.due ? -1 : 1) : a.done ? 1 : -1)), add = () => go({ name: 'recEdit', kind: 'in' });
  const got = data.tx.filter((t) => t.amt > 0 && t.date >= o.start && t.date <= today).sort(newestFirst);
  const come = l.reduce((a, r) => a + perMonth(r), 0), bills = data.recs.filter((r) => r.kind === 'bill').reduce((a, r) => a + perMonth(r), 0), loans = data.loans.reduce((a, x) => a + (loanInfo(x, data.tx).next ? Math.min(x.per, loanInfo(x, data.tx).left) : 0), 0), goals = data.goals.reduce((a, g) => a + goalInfo(g, today).per, 0), spend = data.settings!.limit;
  const plan = [['Bills', bills, C.steel, 'bills'], ['Loans', loans, C.warn, 'loans'], ['Goals', goals, C.gold, 'goals'], ['Spending money', spend, C.violet, 'spending']].filter((p) => p[1]) as [string, number, string, any][], free = cents(come - bills - loans - goals - spend);
  return (
    <><Page>
      <SubHead title="My income" right={<IconBtn name="plus" label="Add income that repeats" onPress={add} />} />
      <Big label={`Received since ${shortDay(o.start)}`}>{cash(o.income)}</Big>
      <Card><Row><View><T s={14} f={F.s} c={C.mute}>Next payday</T><T s={17} f={F.b}>{shortDay(o.next)}</T></View><T s={20} f={F.x} c={C.gold}>{inDays(o.next, today)}</T></Row><Bar p={((o.days - o.daysLeft) / o.days) * 100} /></Card>
      <View style={{ gap: 10 }}><H2>Where it comes from</H2>
        {l.map((r) => <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, backgroundColor: C.card }}><Press onPress={() => go({ name: 'rec', id: r.id })} label={r.name} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}><CatIcon name={catOf(r.cat).icon} size={44} /><View style={{ flex: 1 }}><T s={16} f={F.b} lines={1}>{r.name}</T><T s={14} f={F.b}>{cash(r.amt)}</T><T s={13} c={C.mute}>{r.done ? 'Received' : `Next ${shortDay(r.due)}`}</T></View></Press>{!r.done && <Btn kind={r.due <= today ? 'gold' : 'grey'} label={`${r.name} received`} onPress={() => pay.ask(r)} style={{ minHeight: 44, paddingVertical: 6 }}>I got it</Btn>}</View>)}
        {!l.length && <Card><T c={C.mute}>Add your salary or part-time pay once. Then one tap records it each month.</T><Btn onPress={add}>Add my salary</Btn></Card>}</View>
      {come > 0 && <View style={{ gap: 12 }}><H2 right={<T s={14} f={F.s} c={C.mute}>{cash(come)} a month</T>}>Where each month goes</H2>
        <View aria-hidden style={{ flexDirection: 'row', gap: 3, height: 28 }}>{plan.map((p) => <View key={p[0]} style={{ flexGrow: p[1], flexBasis: 0, borderRadius: 5, backgroundColor: p[2] }} />)}{free > 0 && <View style={{ flexGrow: free, flexBasis: 0, borderRadius: 5, backgroundColor: C.raised }} />}</View>
        <View>{plan.map((p) => <Press key={p[0]} onPress={() => go({ name: p[3] })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, borderTopWidth: 1, borderColor: C.line }}><View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: p[2] }} /><T s={16} f={F.s} style={{ flex: 1 }}>{p[0]}</T><T s={16} f={F.b}>{fmt(p[1])}</T></Press>)}</View>
        <Card style={{ backgroundColor: free < 0 ? C.warnSoft : C.goldSoft }}><T f={F.s}>{free < 0 ? `Your plan is ${cash(free)} more than your income. Lower your spending money or give a goal more time.` : `${cash(free)} is not planned yet.`}</T></Card></View>}
      <View style={{ gap: 4 }}><H2>Received since payday</H2>{got.map((t) => <TxRow key={t.id} t={t} sub={`${t.cat}, ${near(t.date, today).replace('Today', 'today').replace('Yesterday', 'yesterday')}`} />)}{!got.length && <T c={C.mute}>Nothing yet this pay month.</T>}</View>
      <Btn kind="grey" icon="plus" onPress={() => go({ name: 'add', kind: 'in' })} style={{ marginTop: 'auto' }}>Add one-time income</Btn>
    </Page>{pay.sheet}</>
  );
}
export function RecDetail({ id }: { id: string }) {
  const { data, today, change, say } = useStore(), { go, back } = useNav(), pay = usePay(), [ask, setAsk] = useState(false), r = data.recs.find((x) => x.id === id);
  if (!r) return <Page><SubHead title="Not found" /><Empty icon="search" title="This one is gone" text="It was deleted." /></Page>;
  const bill = r.kind === 'bill', late = !r.done && r.due < today, owed = bill ? unpaid(r, data.tx, today).length : 0, hist = data.tx.filter((t) => t.recId === id).sort(newestFirst), edit = () => go({ name: 'recEdit', id, kind: r.kind });
  return (
    <>
      <Page foot={<View style={{ gap: 10 }}>{!r.done && <Btn kind={bill ? 'steel' : 'gold'} onPress={() => pay.ask(r)}>{bill ? 'Mark as paid' : 'Mark as received'}</Btn>}<Btn kind="danger" icon="trash" onPress={() => setAsk(true)}>{bill ? 'Delete bill' : 'Delete income'}</Btn></View>}>
        <SubHead title={r.name} right={<IconBtn name="edit" label="Edit" onPress={edit} />} />
        <View style={{ gap: 10 }}><Tag icon={r.done ? 'check' : late ? 'warn' : 'cal'} c={r.done ? C.gold : late ? C.warnText : C.steel} bg={r.done ? C.goldSoft : late ? C.warnSoft : C.steelSoft}>{r.done ? (bill ? 'Paid' : 'Received') : late ? 'Late' : 'Coming up'}</Tag><T s={48} f={F.x} style={{ letterSpacing: -1.2 }}>{cash(r.amt)}</T>{!r.done && <T s={16} f={F.s} c={C.mute}>{shortDay(r.due)}, {inDays(r.due, today).toLowerCase()}</T>}</View>
        <Card><KV k={bill ? 'Next due' : 'Next expected'} v={r.done ? 'Finished' : fullDate(r.due)} />{owed > 1 && <><Line /><KV k="Not paid yet" v={`${owed} payments, ${cash(r.amt * owed)}`} c={C.warnText} /></>}<Line /><KV k="Repeats" v={EVERY_WORDS[EVERY.indexOf(r.every)]} /><Line /><KV k="Reminder" v={data.mute.includes(bill ? 'bill' : 'income') ? 'Off' : bill ? '3 days before, in the app' : 'On the day, in the app'} /></Card>
        <View style={{ gap: 4 }}><H2>{bill ? 'Payment history' : 'History'}</H2>{hist.slice(0, 12).map((t) => <TxRow key={t.id} t={t} sub={fullDate(t.date)} />)}{!hist.length && <T c={C.mute}>Nothing yet.</T>}</View>
      </Page>{pay.sheet}
      {ask && <Dialog title={`Delete ${r.name}?`} text="Its reminders stop. What you already paid or received stays in your transactions." yes="Delete" no="Keep it" onNo={() => setAsk(false)} onYes={() => { change((d) => ({ ...d, recs: d.recs.filter((x) => x.id !== id) })); say(`${r.name} deleted`); back(); }} />}
    </>
  );
}
export function RecEdit({ id, kind }: { id?: string; kind: 'bill' | 'in' }) {
  const { data, today, change, say } = useStore(), { back } = useNav(), r = data.recs.find((x) => x.id === id), bill = kind === 'bill', o = overview(data, today), [err, setErr] = useState('');
  const [v, put] = useForm({ name: r?.name || (bill ? '' : 'Salary'), amt: r ? String(r.amt) : '', due: r?.due || (bill ? today : o.next), every: r?.every || ('month' as Every), cat: r?.cat || (bill ? 'Bills' : 'Salary') }), set = (p: Partial<typeof v>) => { setErr(''); put(p); };
  const save = () => {
    const name = v.name.trim(), amt = Number(v.amt); if (!name) return setErr('Type a name.'); if (!amt) return setErr('Type an amount.');
    const n: Rec = { id: r?.id || newId(), kind, name, amt, due: v.due, day: r && r.due === v.due ? r.day : toDate(v.due).getDate(), every: v.every, cat: v.cat, done: r && r.due === v.due && v.every === 'once' ? r.done : false };
    change((d) => ({ ...d, recs: r ? d.recs.map((x) => (x.id === r.id ? n : x)) : [...d.recs, n] })); say(`${name} saved`); back();
  };
  return (
    <Page foot={<Btn onPress={save}>{r ? 'Save changes' : bill ? 'Save bill' : 'Save income'}</Btn>}>
      <SubHead title={r ? `Edit ${r.name}` : bill ? 'Add a bill' : 'Add income'} />
      {!bill && <View style={{ gap: 6 }}><T s={14} f={F.s} c={C.mute}>What kind?</T><Chips items={IN_CATS} value={v.cat} onPick={(cat) => set({ cat, ...(IN_CATS.includes(v.name) || !v.name ? { name: cat } : {}) })} /></View>}
      <Field label={bill ? 'What is the bill?' : 'Name'} value={v.name} onChangeText={(name) => set({ name })} placeholder={bill ? 'Rent, gym, internet' : 'Salary'} maxLength={40} />
      <NumField label={`How much? (${sym()})`} value={v.amt} onNum={(amt) => set({ amt })} placeholder="0" hint={bill ? 'If it changes each time, type the usual amount.' : undefined} />
      <DateField label={bill ? 'When is it due next?' : 'When does it come next?'} value={v.due} onDate={(due) => set({ due })} />
      <View style={{ gap: 6 }}><T s={14} f={F.s} c={C.mute}>How often?</T><Chips cols={2} items={EVERY} names={EVERY_WORDS} value={v.every} onPick={(e) => set({ every: e as Every })} /></View><Err>{err}</Err>
    </Page>
  );
}
