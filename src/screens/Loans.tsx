import { useState } from 'react';
import { View } from 'react-native';
import { Icon } from '../icons';
import { addMonths, cash, cents, fmt, fullDate, inDays, Loan, loanInfo, monthYear, near, newId, overview, period, shortDay, sym, Tx } from '../money';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Bar, Big, Btn, Card, Chips, DateField, Dialog, Empty, Err, Field, Group, H2, IconBtn, KV, Line, Link, NumField, Page, PaySheet, Press, Row, SubHead, T, Toggle, useForm } from '../ui';
import { Avatar, TxRow } from './Home';

export function Loans() {
  const { data, today } = useStore(), { go } = useNav(), o = overview(data, today), add = () => go({ name: 'loanEdit' });
  const all = data.loans.map((l) => ({ l, i: loanInfo(l, data.tx) })), open = all.filter((x) => x.i.left > 0).sort((a, b) => ((a.i.next?.date || '9') < (b.i.next?.date || '9') ? -1 : 1)), done = all.filter((x) => !x.i.left);
  const total = cents(open.reduce((a, x) => a + x.l.amt, 0)), paid = cents(open.reduce((a, x) => a + x.i.paid, 0)), soon = open.reduce((a, x) => a + x.i.rows.filter((r) => r.date < o.next).reduce((b, r) => b + r.amt - r.had, 0), 0), end = open.map((x) => x.i.end).sort().pop();
  if (!all.length) return <Page><SubHead title="Loans" /><Empty icon="loan" title="You owe nothing" text="If a friend lends you money, add it here and you will always know what is left." action={<Btn onPress={add}>Add a loan</Btn>} /></Page>;
  return (
    <Page>
      <SubHead title="Loans" right={<IconBtn name="plus" label="Add a loan" onPress={add} />} />
      {open.length > 0 ? <>
        <View style={{ gap: 8 }}><Big label="You owe">{cash(total - paid)}</Big><Bar p={(paid / total) * 100} c={C.brand} h={12} /><Row><T s={14} f={F.s}>{fmt(paid)} paid back</T><T s={14} f={F.s} c={C.mute}>{fmt(total)} borrowed</T></Row></View>
        <Row style={{ paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line }}><View><T s={14} f={F.s} c={C.mute}>Pay before {shortDay(o.next)}</T><T s={18} f={F.x}>{cash(soon)}</T></View><View style={{ alignItems: 'flex-end' }}><T s={14} f={F.s} c={C.mute}>All paid back by</T><T s={18} f={F.x}>{end ? monthYear(end) : ''}</T></View></Row>
        <View style={{ gap: 12 }}><H2>Who to pay next</H2>{open.map(({ l, i }) => <Press key={l.id} onPress={() => go({ name: 'loan', id: l.id })} style={{ backgroundColor: C.card, borderRadius: 20, padding: 18, gap: 12 }}><Row><Avatar who={l.who} /><View style={{ flex: 1 }}><T s={17} f={F.b} lines={1}>{l.who}</T><T s={14} c={C.mute}>{fmt(i.paid)} of {fmt(l.amt)} paid</T></View><View style={{ alignItems: 'flex-end' }}><T s={18} f={F.x}>{cash(i.left)}</T><T s={13} c={C.mute}>left to pay</T></View></Row><Bar p={(i.paid / l.amt) * 100} c={C.brand} />{i.next && <Row><T s={14} f={F.s} style={{ flex: 1 }}>{cash(i.next.amt)} due {shortDay(i.next.date)}</T><T s={14} f={F.b} c={i.next.date < today ? C.warnText : C.mute}>{inDays(i.next.date, today)}</T></Row>}</Press>)}</View>
      </> : <Card style={{ backgroundColor: C.brandSoft }}><T s={18} f={F.b}>All paid back</T><T c={C.mute}>You don’t owe anyone right now.</T></Card>}
      {done.length > 0 && <View><H2>Paid back</H2>{done.map(({ l }) => <Press key={l.id} onPress={() => go({ name: 'loan', id: l.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}><Icon name="check" color={C.brand} size={20} /><T f={F.s} style={{ flex: 1 }}>{l.who}</T><T f={F.b} c={C.mute}>{cash(l.amt)}</T></Press>)}</View>}
      <Btn kind="grey" icon="plus" onPress={add} style={{ marginTop: 'auto' }}>Add a loan</Btn>
    </Page>
  );
}
const Gone = () => <Page><SubHead title="Loan" /><Empty icon="search" title="This one is gone" text="It was deleted." /></Page>;
function usePay(l?: Loan) {
  const { data, change, today, say } = useStore(), [on, setOn] = useState(false), i = l && loanInfo(l, data.tx);
  const save = (amt: number, date: string) => { if (!l || !i) return; const t: Tx = { id: newId(), name: `Loan: ${l.who}`, cat: 'Loans', date, amt: -amt, note: '', at: Date.now(), loanId: l.id }; change((d) => ({ ...d, tx: [...d.tx, t] })); setOn(false); say(amt >= i.left ? `${l.who} is all paid back` : `${cash(amt)} paid to ${l.who}`); };
  return { ask: () => setOn(true), sheet: on && l && i && <PaySheet title="Record a repayment" text={`To ${l.who}. ${cash(i.left)} is left.`} amt={i.next ? i.next.amt : i.left} max={i.left} today={today} yes="Save repayment" onClose={() => setOn(false)} onSave={save} /> };
}
export function LoanDetail({ id }: { id: string }) {
  const { data, today, change, say } = useStore(), { go, back } = useNav(), [ask, setAsk] = useState(false), l = data.loans.find((x) => x.id === id), pay = usePay(l);
  if (!l) return <Gone />;
  const i = loanInfo(l, data.tx);
  return (
    <>
      <Page foot={i.left > 0 ? <Btn onPress={pay.ask}>Record a repayment</Btn> : undefined}>
        <SubHead title={l.who} right={<><IconBtn name="edit" label="Edit this loan" onPress={() => go({ name: 'loanEdit', id })} /><IconBtn name="trash" label="Delete this loan" onPress={() => setAsk(true)} /></>} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}><Avatar who={l.who} size={64} /><View style={{ flex: 1 }}><T f={F.s} c={C.mute}>{i.left ? 'Left to pay' : 'All paid back'}</T><T s={36} f={F.x} c={i.left ? C.text : C.brand}>{cash(i.left || l.amt)}</T></View></View>
        <View style={{ gap: 8 }}><Bar p={(i.paid / l.amt) * 100} c={C.brand} h={12} /><Row><T s={14} f={F.s}>{fmt(i.paid)} paid back</T><T s={14} f={F.s} c={C.mute}>{fmt(l.amt)} borrowed</T></Row></View>
        <Card><KV k="Borrowed on" v={fullDate(l.on)} /><Line /><KV k="For" v={l.why || 'Not set'} /><Line /><KV k="Next payment" v={i.next ? `${cash(i.next.amt)} on ${shortDay(i.next.date)}` : 'Nothing left'} />{i.next && <><Line /><KV k="Paid back by" v={fullDate(i.end)} /></>}</Card>
        <View style={{ gap: 10 }}><H2 right={i.rows.length ? <Link onPress={() => go({ name: 'plan', id })}>See full plan</Link> : null}>Payments</H2>{i.pays.length > 0 && <Group>{i.pays.map((t) => <TxRow key={t.id} t={t} sub={near(t.date, today)} />)}</Group>}{l.before > 0 && <Row style={{ minHeight: 48 }}><T f={F.s} c={C.mute}>Paid before you used PayDay</T><T f={F.b} c={C.mute}>{fmt(l.before)}</T></Row>}{!i.pays.length && !l.before && <T c={C.mute}>No payments yet.</T>}</View>
      </Page>{pay.sheet}
      {ask && <Dialog title="Delete this loan?" text={`${l.who}, ${cash(i.left)} left. Payments you made stay in your transactions.`} yes="Delete" no="Keep it" onNo={() => setAsk(false)} onYes={() => { change((d) => ({ ...d, loans: d.loans.filter((x) => x.id !== id) })); say(`Loan from ${l.who} deleted`); back(); }} />}
    </>
  );
}
export function LoanPlan({ id }: { id: string }) {
  const { data, today } = useStore(), l = data.loans.find((x) => x.id === id), pay = usePay(l);
  if (!l) return <Gone />;
  const i = loanInfo(l, data.tx), n = i.rows.filter((r) => r.st === 'paid').length;
  return (
    <><Page foot={i.left > 0 ? <Btn onPress={pay.ask}>Record a repayment</Btn> : undefined}>
      <SubHead title="Repayment plan" />
      <Row><View><T s={14} f={F.s} c={C.mute}>{l.who} lent you</T><T s={20} f={F.x}>{cash(l.amt)}</T></View><View style={{ alignItems: 'flex-end' }}><T s={14} f={F.s} c={C.mute}>Left to pay</T><T s={20} f={F.x} c={C.text}>{cash(i.left)}</T></View></Row>
      <View style={{ gap: 8 }}><Bar p={(i.paid / l.amt) * 100} c={C.brand} h={12} /><T s={14} f={F.s} c={C.mute}>{n} of {i.rows.length} payments done{l.before ? `, and ${fmt(l.before)} from before` : ''}</T></View>
      <View>{i.rows.map((r, k) => { const p = r.st === 'paid', x = r.st === 'next'; return (
        <View key={k} style={{ flexDirection: 'row', gap: 14, minHeight: 62 }}>
          <View aria-hidden style={{ alignItems: 'center' }}><View style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: p || x ? C.brand : C.border, backgroundColor: p ? C.brand : x ? C.brandSoft : C.bg, alignItems: 'center', justifyContent: 'center' }}><T s={13} f={F.x} c={p ? C.onBrand : x ? C.brand : C.mute}>{k + 1}</T></View>{k < i.rows.length - 1 && <View style={{ flex: 1, width: 2, backgroundColor: p ? C.brandLine : C.line }} />}</View>
          <View style={{ flex: 1, paddingTop: 3 }}><T f={F.b}>{fullDate(r.date)}</T><T s={13} f={F.s} c={x && r.date < today ? C.warnText : p || x ? C.brand : C.mute}>{p ? 'Paid' : x ? `Next, ${inDays(r.date, today).toLowerCase()}${r.had ? `, ${fmt(r.had)} paid` : ''}` : 'Coming up'}</T></View><T f={F.b} style={{ paddingTop: 3 }}>{cash(r.amt)}</T>
        </View>
      ); })}</View>
    </Page>{pay.sheet}</>
  );
}
export function LoanEdit({ id }: { id?: string }) {
  const { data, today, change, say } = useStore(), { back } = useNav(), l = data.loans.find((x) => x.id === id), next = period(today, data.settings!.payday).next, [err, setErr] = useState('');
  const [v, put] = useForm({ who: l?.who || '', why: l?.why || '', amt: l ? String(l.amt) : '', before: l?.before ? String(l.before) : '', per: l ? String(l.per) : '', first: l?.first || next, on: l?.on || today, now: false }), set = (p: Partial<typeof v>) => { setErr(''); put(p); };
  const amt = Number(v.amt), before = Number(v.before), per = Number(v.per), left = cents(amt - before), count = per && left > 0 ? Math.ceil(left / per) : 0, app = l ? cents(-data.tx.filter((t) => t.loanId === l.id && t.amt < 0).reduce((a, t) => a + t.amt, 0)) : 0;
  const save = () => {
    const who = v.who.trim(); if (!who) return setErr('Type who lent you the money.'); if (!amt) return setErr('Type how much you borrowed.'); if (cents(before + app) > amt) return setErr('You can’t have paid back more than you borrowed.'); if (!per) return setErr('Type how much you pay back each month.'); if (count > 600) return setErr('That would take more than 50 years. Pay back more each month.');
    const n: Loan = { id: l?.id || newId(), who, why: v.why.trim(), amt, before, per, first: v.first, on: v.on };
    const t: Tx = { id: newId(), name: `Borrowed from ${who}`, cat: 'Borrowed money', date: v.on, amt, note: '', at: Date.now(), loanId: n.id };
    change((d) => ({ ...d, loans: l ? d.loans.map((x) => (x.id === l.id ? n : x)) : [...d.loans, n], tx: !l && v.now ? [...d.tx, t] : d.tx })); say(`Loan from ${who} saved`); back();
  };
  return (
    <Page foot={<Btn onPress={save}>{l ? 'Save changes' : 'Save loan'}</Btn>}>
      <SubHead title={l ? 'Edit loan' : 'Add a loan'} />
      <Field label="Who lent you the money?" value={v.who} onChangeText={(who) => set({ who })} placeholder="A friend’s name" maxLength={30} />
      <NumField label={`How much did you borrow? (${sym()})`} value={v.amt} onNum={(x) => set({ amt: x })} placeholder="0" />
      <NumField label={`${l ? 'Paid back before using PayDay' : 'Already paid back'} (${sym()}, optional)`} value={v.before} onNum={(x) => set({ before: x })} placeholder="0" />
      <Field label="What was it for? (optional)" value={v.why} onChangeText={(why) => set({ why })} placeholder="Rent, repair, trip" maxLength={40} />
      <NumField label={`Pay back each month (${sym()})`} value={v.per} onNum={(x) => set({ per: x })} placeholder="5,000" />
      <Chips cols={4} items={['1000', '2500', '5000', '10000']} names={['1,000', '2,500', '5,000', '10,000']} value={v.per} onPick={(x) => set({ per: x })} />
      <View style={{ flexDirection: 'row', gap: 8 }}><View style={{ flex: 1 }}><DateField label="Borrowed on" value={v.on} max={today} onDate={(on) => set({ on })} /></View><View style={{ flex: 1 }}><DateField label={l ? 'First payment' : 'Next payment'} value={v.first} onDate={(first) => set({ first })} /></View></View>
      <Card style={{ backgroundColor: C.brandSoft, gap: 4 }}><T s={20} f={F.x} c={C.brand}>{count && count <= 600 ? `${count} payment${count === 1 ? '' : 's'}` : 'Your plan shows here'}</T><T>{count && count <= 600 ? `All paid back in ${monthYear(addMonths(v.first, count - 1))}.` : 'Type the amount and what you can pay each month.'}</T></Card>
      {!l && <Toggle label="Add this money to my balance" text="Turn on only if you are getting it now" on={v.now} onChange={(now) => set({ now })} />}<Err>{err}</Err>
    </Page>
  );
}
