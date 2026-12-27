import { useState } from 'react';
import { View } from 'react-native';
import { Icon } from '../icons';
import { BUDGET_CATS, cash, catOf, cents, dayWord, fmt, newestFirst, near, overview, plain, spentOn, sym } from '../money';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Bar, Big, Btn, Card, CatIcon, Chips, Dialog, Empty, Err, Group, H2, IconBtn, KV, Line, NumField, Page, Press, Ring, Row, SubHead, T } from '../ui';
import { TxRow } from './Home';

const state = (u: number, l: number) => ({ over: u > l, near: u >= l * 0.8, color: u >= l * 0.8 ? C.warn : C.brand, ink: u >= l * 0.8 ? C.warnText : C.text });
const Warn = ({ title, text }: { title: string; text: string }) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: C.warnSoft }}><Icon name="warn" color={C.warnText} size={24} /><View style={{ flex: 1 }}><T f={F.b}>{title}</T><T s={14}>{text}</T></View></View>;

export function Budgets() {
  const { data, today } = useStore(), { go } = useNav(), o = overview(data, today), add = () => go({ name: 'budgetEdit' });
  const l = data.budgets.map((b) => ({ ...b, u: spentOn(data, b.cat, o.start, today) })), spent = cents(l.reduce((a, b) => a + b.u, 0)), total = cents(l.reduce((a, b) => a + b.limit, 0));
  const over = l.filter((b) => b.u > b.limit), close = l.filter((b) => b.u <= b.limit && b.u >= b.limit * 0.8), free = BUDGET_CATS.length > l.length;
  if (!l.length) return <Page><SubHead title="Budgets" /><Empty icon="pie" title="No budgets yet" text="Set a limit for things like food, transport and shopping. You get a warning before you go over." action={<Btn onPress={add}>Make a budget</Btn>} /></Page>;
  return (
    <Page>
      <SubHead title="Budgets" right={free && <IconBtn name="plus" label="New budget" onPress={add} />} />
      <View style={{ gap: 8 }}><Big label={spent > total ? 'Over all your budgets by' : 'Left in your budgets'} c={spent > total ? C.warnText : C.text}>{cash(total - spent)}</Big><Bar p={(spent / total) * 100} h={12} c={spent > total ? C.warn : C.brand} /><Row><T s={14} f={F.s}>{fmt(spent)} spent</T><T s={14} f={F.s} c={C.mute}>{fmt(total)} budgeted</T></Row></View>
      {over.length + close.length > 0 && <Warn title={over.length ? `${over[0].cat} is over by ${cash(over[0].u - over[0].limit)}` : `${close[0].cat} is almost used up`} text={over.length > 1 ? `${over.length - 1} more over budget too.` : over.length && close.length ? `${close[0].cat} has only ${cash(close[0].limit - close[0].u)} left.` : 'Slow down here until payday.'} />}
      {total > data.settings!.limit && <T s={14} c={C.mute}>Your budgets add up to more than your {cash(data.settings!.limit)} spending money.</T>}
      <View style={{ gap: 12 }}><H2 right={<T s={14} f={F.s} c={C.mute}>{dayWord(o.daysLeft)} to payday</T>}>By category</H2>
        {l.map((b) => { const s = state(b.u, b.limit); return (
          <Press key={b.cat} onPress={() => go({ name: 'budget', cat: b.cat })} style={{ backgroundColor: C.card, borderRadius: 20, padding: 18, gap: 10 }}>
            <Row><CatIcon name={catOf(b.cat).icon} color={catOf(b.cat).color} /><View style={{ flex: 1 }}><T s={16} f={F.b}>{b.cat}</T><T s={14} c={C.mute}>{fmt(b.u)} of {fmt(b.limit)}</T></View><View style={{ alignItems: 'flex-end' }}><T s={16} f={F.x} c={s.ink}>{cash(b.limit - b.u)}</T><T s={13} c={s.near ? s.ink : C.mute}>{s.over ? 'Over' : s.near ? 'Almost used' : 'left'}</T></View></Row><Bar p={(b.u / b.limit) * 100} c={s.color} />
          </Press>
        ); })}</View>
      {free && <Btn kind="grey" icon="plus" onPress={add} style={{ marginTop: 'auto' }}>New budget</Btn>}
    </Page>
  );
}
export function BudgetDetail({ cat }: { cat: string }) {
  const { data, today, change, say } = useStore(), { go, back } = useNav(), [ask, setAsk] = useState(false), b = data.budgets.find((x) => x.cat === cat), o = overview(data, today);
  if (!b) return <Page><SubHead title={cat} /><Empty icon="pie" title="No budget here" text="This budget was deleted." /></Page>;
  const u = spentOn(data, cat, o.start, today), s = state(u, b.limit), left = b.limit - u, edit = () => go({ name: 'budgetEdit', cat }), list = data.tx.filter((t) => t.cat === cat && t.amt < 0 && t.date >= o.start && t.date <= today).sort(newestFirst);
  return (
    <>
      <Page foot={<View style={{ flexDirection: 'row', gap: 10 }}><Btn kind="danger" icon="trash" onPress={() => setAsk(true)} style={{ flex: 1 }}>Delete</Btn><Btn icon="edit" onPress={edit} style={{ flex: 1 }}>Edit</Btn></View>}>
        <SubHead title={cat} right={<IconBtn name="edit" label="Edit this budget" onPress={edit} />} />
        <Ring p={(u / b.limit) * 100} c={s.color}><T s={14} f={F.s} c={C.mute}>{s.over ? 'Over by' : 'Left'}</T><T s={plain(left).length > 7 ? 24 : 30} f={F.x} c={s.ink}>{cash(left)}</T><T s={14} f={F.s} c={C.mute}>{Math.round((u / b.limit) * 100)}% used</T></Ring>
        <Card><KV k="Budget" v={cash(b.limit)} /><Line /><KV k="Spent since payday" v={cash(u)} /><Line /><KV k={s.over ? 'Over by' : 'Left'} v={cash(left)} c={s.ink} /></Card>
        {s.near ? <Warn title={s.over ? 'You have passed this limit' : 'Almost used up'} text={s.over ? 'Raise it, or stop spending here until payday.' : 'Try not to spend here until payday.'} /> : <Card style={{ backgroundColor: C.brandSoft }}><T f={F.s}>You can spend about {cash(Math.floor(left / o.daysLeft))} a day here until payday.</T></Card>}
        <View style={{ gap: 10 }}><H2>Since payday</H2>{list.length > 0 && <Group>{list.map((t) => <TxRow key={t.id} t={t} sub={near(t.date, today)} />)}</Group>}{!list.length && <T c={C.mute}>Nothing spent here yet.</T>}</View>
      </Page>
      {ask && <Dialog title="Delete this budget?" text={`The ${cat} limit goes away. Your transactions stay.`} yes="Delete" no="Keep it" onNo={() => setAsk(false)} onYes={() => { change((d) => ({ ...d, budgets: d.budgets.filter((x) => x.cat !== cat) })); say(`${cat} budget deleted`); back(); }} />}
    </>
  );
}
export function BudgetEdit({ cat: old }: { cat?: string }) {
  const { data, today, change, say } = useStore(), { back } = useNav(), o = overview(data, today), free = BUDGET_CATS.filter((c) => !data.budgets.some((b) => b.cat === c));
  const [cat, setCat] = useState(old || free[0] || ''), [v, setV] = useState(old ? String(data.budgets.find((b) => b.cat === old)?.limit || '') : ''), [err, setErr] = useState('');
  const n = Number(v), u = spentOn(data, cat, o.start, today);
  const save = () => { if (!n) return setErr('Type how much you want to spend.'); change((d) => ({ ...d, budgets: old ? d.budgets.map((b) => (b.cat === old ? { cat, limit: n } : b)) : [...d.budgets.filter((b) => b.cat !== cat), { cat, limit: n }] })); say(`${cat} budget saved`); back(); };
  return (
    <Page foot={<Btn onPress={save}>Save budget</Btn>}>
      <SubHead title={old ? `Edit ${old}` : 'New budget'} />
      {!old && <View style={{ gap: 6 }}><T s={14} f={F.s} c={C.mute}>What is it for?</T><Chips items={free} value={cat} onPick={setCat} /></View>}
      <NumField label={`How much each pay month? (${sym()})`} value={v} placeholder="10,000" onNum={(x) => { setV(x); setErr(''); }} />
      <Chips cols={4} items={['3000', '5000', '10000', '20000']} names={['3,000', '5,000', '10,000', '20,000']} value={v} onPick={(x) => { setV(x); setErr(''); }} />
      <Card><KV k="Spent since payday" v={cash(u)} /><Line /><KV k="Left with this budget" v={!n ? 'Type an amount' : n >= u ? cash(n - u) : `Over by ${cash(u - n)}`} c={n && n < u ? C.warnText : undefined} /></Card>
      <T s={14} c={C.mute}>PayDay warns you at 80%, and again if you go over. Each budget starts fresh on payday.</T><Err>{err}</Err>
    </Page>
  );
}
