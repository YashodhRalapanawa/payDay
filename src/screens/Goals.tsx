import { useState } from 'react';
import { View } from 'react-native';
import { Icon } from '../icons';
import { addMonths, allSaved, canDrop, cash, cents, fmt, fullDate, Goal, goalInfo, GOAL_ICONS, mon3, month, monthYear, newId, overview, pct, raw, rs, saved, short, signed, sym, TONES } from '../money';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Bar, Big, Btn, Card, CatIcon, Chips, Dialog, Empty, Err, Field, Group, H1, H2, IconBtn, KV, Line, NumField, Page, Press, Ring, Row, SubHead, T, useForm } from '../ui';

export function Goals() {
  const { data, today } = useStore(), { go } = useNav(), all = allSaved(data), togo = data.goals.reduce((a, g) => a + goalInfo(g, today).left, 0), add = () => go({ name: 'goalEdit' });
  return (
    <Page tabs>
      <Row><H1 big>Goals</H1><IconBtn name="plus" label="New goal" onPress={add} /></Row>
      {!data.goals.length ? <Empty icon="goal" title="No goals yet" text="Pick something to save for. Even a small amount each month adds up." action={<Btn onPress={add}>Make a goal</Btn>} /> : <>
        <Press onPress={() => go({ name: 'savings' })} label="Savings overview" style={{ flexDirection: 'row', alignItems: 'center' }}><View style={{ flex: 1 }}><Big label="Saved so far" note={togo ? `${cash(togo)} to go for all your goals` : 'Every goal is reached'}>{rs(all)}</Big></View><Icon name="next" color={C.mute} /></Press>
        <View style={{ gap: 12 }}>{data.goals.map((g) => { const i = goalInfo(g, today), c = C[g.tone]; return (
          <Card key={g.id}><Press onPress={() => go({ name: 'goal', id: g.id })} label={`${g.name}, ${i.p}%`} style={{ gap: 12 }}><Row><CatIcon name={g.icon} color={c} size={44} /><View style={{ flex: 1 }}><T s={17} f={F.b} lines={1}>{g.name}</T><T s={14} c={C.mute}>{i.done ? 'Done' : `By ${monthYear(g.by)}`}</T></View><T s={22} f={F.x} c={c}>{i.p}%</T></Row><Bar p={i.p} c={c} h={10} /></Press>
            <Row><View style={{ flex: 1 }}><T f={F.b}>{i.done ? 'You did it' : `${cash(i.left)} to go`}</T><T s={13} c={C.mute}>{fmt(i.saved)} of {fmt(g.target)} saved</T></View>{!i.done && <Btn kind="grey" label={`Add money to ${g.name}`} onPress={() => go({ name: 'add', kind: 'save', goal: g.id })} style={{ minHeight: 44, paddingVertical: 6 }}>Add money</Btn>}</Row></Card>
        ); })}</View>
        <Btn kind="grey" icon="plus" onPress={add} style={{ marginTop: 'auto' }}>New goal</Btn></>}
    </Page>
  );
}
export function GoalDetail({ id }: { id: string }) {
  const { data, today, change, say } = useStore(), { go, back } = useNav(), [ask, setAsk] = useState(false), [drop, setDrop] = useState(''), g = data.goals.find((x) => x.id === id);
  if (!g) return <Page><SubHead title="Goal" /><Empty icon="search" title="This one is gone" text="It was deleted." /></Page>;
  const i = goalInfo(g, today), c = C[g.tone], hist = [...g.hist].reverse().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)), late = !i.done && g.by < today;
  return (
    <>
      <Page foot={<View style={{ flexDirection: 'row', gap: 10 }}>{i.saved > 0 && <Btn kind="grey" onPress={() => go({ name: 'add', kind: 'take', goal: id })} style={{ flex: 1 }}>Take out</Btn>}<Btn icon="plus" onPress={() => go({ name: 'add', kind: 'save', goal: id })} style={{ flex: 1.4 }}>Add money</Btn></View>}>
        <SubHead title={g.name} right={<><IconBtn name="edit" label="Edit this goal" onPress={() => go({ name: 'goalEdit', id })} /><IconBtn name="trash" label="Delete this goal" onPress={() => setAsk(true)} /></>} />
        <Ring p={i.p} c={c} size={208}><Icon name={g.icon} color={c} size={26} /><T s={46} f={F.x}>{i.p}%</T><T f={F.s} c={C.mute}>{i.done ? 'Goal reached' : `${cash(i.left)} to go`}</T></Ring>
        <Card><KV k="Saved" v={rs(i.saved)} c={c} /><Line /><KV k="Target" v={cash(g.target)} /><Line /><KV k="Target date" v={late ? `${fullDate(g.by)}, passed` : fullDate(g.by)} c={late ? C.warnText : undefined} />{!i.done && !late && <><Line /><KV k="Save each month" v={cash(i.per)} /></>}</Card>
        <View style={{ gap: 10 }}><H2>Saving history</H2>{hist.length > 0 && <Group inset={0}>{hist.map((h) => <Row key={h.id} style={{ minHeight: 64 }}><View style={{ flex: 1 }}><T f={F.s}>{h.note || (h.amt > 0 ? 'Money added' : 'Money taken out')}</T><T s={13} c={C.mute}>{fullDate(h.date)}</T></View><T f={F.b} c={h.amt > 0 ? C.brand : C.text}>{signed(h.amt)}</T><IconBtn name="trash" bg="transparent" label={`Delete ${signed(h.amt)}`} onPress={() => (canDrop(g, h.id) ? setDrop(h.id) : say('Some of this money was taken out. Delete the “taken out” entry first.'))} /></Row>)}</Group>}{!hist.length && <T c={C.mute}>Nothing saved yet. Add your first amount.</T>}</View>
      </Page>
      {ask && <Dialog title="Delete this goal?" text={i.saved > 0 ? `The ${cash(i.saved)} in ${g.name} goes back to the money you can use.` : `${g.name} will be removed.`} yes="Delete" no="Keep it" onNo={() => setAsk(false)} onYes={() => { change((d) => ({ ...d, goals: d.goals.filter((x) => x.id !== id) })); say(`${g.name} deleted`); back(); }} />}
      {drop && <Dialog title="Delete this entry?" text="Use this if it was a mistake. The goal is counted again without it." yes="Delete" no="Keep it" onNo={() => setDrop('')} onYes={() => { change((d) => ({ ...d, goals: d.goals.map((x) => (x.id === id ? { ...x, hist: x.hist.filter((h) => h.id !== drop) } : x)) })); setDrop(''); say('Entry deleted'); }} />}
    </>
  );
}
export function GoalEdit({ id }: { id?: string }) {
  const { data, today, change, say } = useStore(), { back } = useNav(), g = data.goals.find((x) => x.id === id), o = overview(data, today), [err, setErr] = useState('');
  const [v, put] = useForm({ name: g?.name || '', target: g ? String(g.target) : '', months: g ? Math.min(120, goalInfo(g, today).months) : 6, have: '', icon: g?.icon || 'goal' }), set = (p: Partial<typeof v>) => { setErr(''); put(p); };
  const n = Number(v.target), have = g ? saved(g) : Number(v.have), need = Math.max(0, cents(n - have)), per = Math.min(need, Math.ceil(need / v.months)), same = !!g && v.months === Math.min(120, goalInfo(g, today).months), late = !!g && g.by < today && have < n;
  /* Keep the exact old date unless it was changed or has passed. What the page shows is what gets saved. */
  const by = g && same && !late ? g.by : addMonths(today, v.months);
  const save = () => {
    const name = v.name.trim(); if (!name) return setErr('Give your goal a name.'); if (!n) return setErr('Type how much you need.'); if (!g && have > Math.max(0, o.usable)) return setErr(`You only have ${cash(Math.max(0, o.usable))} to use, so you can’t have saved more than that.`);
    const x: Goal = g ? { ...g, name, target: n, icon: v.icon, by } : { id: newId(), name, icon: v.icon, tone: TONES.find((t) => !data.goals.some((y) => y.tone === t)) || TONES[data.goals.length % TONES.length], target: n, by, hist: have ? [{ id: newId(), date: today, amt: have, note: 'Already saved' }] : [] };
    change((d) => ({ ...d, goals: g ? d.goals.map((y) => (y.id === g.id ? x : y)) : [...d.goals, x] })); say(`${name} saved`); back();
  };
  const step = (k: number) => set({ months: Math.max(1, Math.min(120, v.months + k)) });
  return (
    <Page foot={<Btn onPress={save}>{g ? 'Save changes' : 'Start saving'}</Btn>}>
      <SubHead title={g ? 'Edit goal' : 'New goal'} />
      <Field label="What are you saving for?" value={v.name} onChangeText={(name) => set({ name })} placeholder="Bike, course, gift" maxLength={30} />
      <NumField label={`How much do you need? (${sym()})`} value={v.target} onNum={(target) => set({ target })} placeholder="30,000" />
      {!g && <NumField label={`Already saved for this (${sym()}, optional)`} value={v.have} onNum={(x) => set({ have: x })} placeholder="0" hint="This is part of your balance, set aside for the goal." />}
      <View style={{ gap: 8 }}><T s={14} f={F.s} c={C.mute}>How long do you have?</T><Row><IconBtn name="minus" label="One month less" onPress={() => step(-1)} /><T s={20} f={F.x}>{v.months === 1 ? '1 month' : `${v.months} months`}</T><IconBtn name="plus" label="One month more" onPress={() => step(1)} /></Row><Chips cols={4} items={['3', '6', '12', '24']} names={['3 months', '6 months', '1 year', '2 years']} value={String(v.months)} onPick={(m) => set({ months: Number(m) })} /></View>
      <View style={{ gap: 8 }}><T s={14} f={F.s} c={C.mute}>Picture</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{GOAL_ICONS.slice(0, 7).map((x) => <Press key={x} onPress={() => set({ icon: x })} on={x === v.icon} label={x} style={{ width: 44, height: 44, borderRadius: 14, borderWidth: 2, borderColor: x === v.icon ? C.brand : C.card, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}><Icon name={x} color={x === v.icon ? C.brand : C.mute} /></Press>)}</View></View>
      <Card style={{ backgroundColor: C.brandSoft, gap: 4 }}><T s={22} f={F.x} c={C.brand}>{n ? `${g ? cash(per) : raw(per)} a month` : 'Your plan shows here'}</T><T>{n ? `Ready by ${monthYear(by)}.` : 'Type how much you need.'}</T></Card><Err>{err}</Err>
    </Page>
  );
}
export function Savings() {
  const { data, today } = useStore(), { go } = useNav(), o = overview(data, today), all = allSaved(data), want = data.goals.reduce((a, g) => a + g.target, 0);
  const m = Array.from({ length: 6 }, (_, k) => month(data, today, 5 - k)), top = Math.max(1, ...m.map((x) => x.saved)), hist = data.goals.flatMap((g) => g.hist.map((h) => ({ ...h, g }))).reverse().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, 12);
  if (!data.goals.length) return <Page><SubHead title="Savings" /><Empty icon="jar" title="No savings yet" text="Make a goal, then put money into it." action={<Btn onPress={() => go({ name: 'goalEdit' })}>Make a goal</Btn>} /></Page>;
  return (
    <Page foot={<Btn icon="plus" onPress={() => go({ name: 'add', kind: 'save' })}>Add savings</Btn>}>
      <SubHead title="Savings" />
      <View style={{ gap: 8 }}><Big label="Total saved">{rs(all)}</Big><Bar p={pct(all, want)} h={12} /><Row><T s={14} f={F.s}>{pct(all, want)}% of all your goals</T><T s={14} f={F.s} c={C.mute}>{fmt(Math.max(0, want - all))} to go</T></Row></View>
      <Row style={{ paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line }}><View><T s={14} f={F.s} c={C.mute}>Saved since payday</T><T s={18} f={F.x} c={C.brand}>{rs(o.savedNow)}</T></View><View style={{ alignItems: 'flex-end' }}><T s={14} f={F.s} c={C.mute}>Share of your income</T><T s={18} f={F.x}>{o.income ? `${Math.max(0, pct(o.savedNow, o.income))}%` : 'No income yet'}</T></View></Row>
      <Card><T s={14} f={F.s} c={C.mute}>Saved each pay month</T><View style={{ flexDirection: 'row' }}>{m.map((x, k) => <View key={x.start} style={{ flex: 1, height: 148, alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}><T s={11} f={F.b} c={k === 5 ? C.text : C.mute}>{(x.saved < 0 ? '−' : '') + short(x.saved)}</T><View style={{ width: 32, height: Math.max(4, (x.saved / top) * 96), borderRadius: x.saved > 0 ? 10 : 2, backgroundColor: x.saved <= 0 ? C.line : k === 5 ? C.brand : C.dim }} /><T s={13} f={F.s} c={k === 5 ? C.text : C.mute}>{mon3(x.start)}</T></View>)}</View></Card>
      <View style={{ gap: 10 }}><H2>Where your savings are</H2><Group>{data.goals.map((g) => { const i = goalInfo(g, today); return <Press key={g.id} onPress={() => go({ name: 'goal', id: g.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68 }}><CatIcon name={g.icon} color={C[g.tone]} /><View style={{ flex: 1, gap: 8 }}><Row><T f={F.b} lines={1} style={{ flex: 1 }}>{g.name}</T><T f={F.b}>{fmt(i.saved)}</T></Row><Bar p={i.p} c={C[g.tone]} h={6} /></View><T s={14} f={F.x} c={C[g.tone]} style={{ minWidth: 40, textAlign: 'right' }}>{i.p}%</T></Press>; })}</Group></View>
      <View style={{ gap: 10 }}><H2>Money in and out</H2>{hist.length > 0 && <Group>{hist.map((h) => <Row key={h.id} style={{ minHeight: 64 }}><CatIcon name={h.amt > 0 ? 'in' : 'out'} color={h.amt > 0 ? C.brand : C.mute} /><View style={{ flex: 1 }}><T f={F.s}>{h.g.name}</T><T s={13} c={C.mute}>{h.amt > 0 ? 'Added' : 'Taken out'} {fullDate(h.date)}</T></View><T f={F.b} c={h.amt > 0 ? C.brand : C.text}>{signed(h.amt)}</T></Row>)}</Group>}{!hist.length && <T c={C.mute}>Nothing yet.</T>}</View>
    </Page>
  );
}
