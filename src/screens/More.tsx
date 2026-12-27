import { useState } from 'react';
import { View } from 'react-native';
import { Icon } from '../icons';
import { cash, cents, CURRENCIES, fmt, mon3, month, NOTE_TYPES, notes, short, shortDay } from '../money';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F, Theme } from '../theme';
import { Card, Donut, Empty, H2, IconBtn, Line, Link, Page, Press, Row, Seg, SubHead, T, Toggle } from '../ui';

export function Notes() {
  const { data, today, change } = useStore(), { go } = useNav(), [tab, setTab] = useState('All'), all = notes(data, today), un = all.filter((n) => !data.read.includes(n.id)), show = tab === 'All' ? all : un;
  /* Only remember reminders that still exist, so the list never grows forever. */
  const mark = (ids: string[], on: boolean) => change((d) => { const keep = notes(d, today).map((n) => n.id); return { ...d, read: keep.filter((i) => (ids.includes(i) ? on : d.read.includes(i))) }; });
  return (
    <Page>
      <SubHead title="Reminders" right={<IconBtn name="edit" label="Choose reminders" onPress={() => go({ name: 'alerts' })} />} />
      {!all.length ? <Empty icon="bell" title="Nothing needs you" text="Bill reminders, budget warnings and goal news will show up here." /> : <>
        <Seg items={['All', 'Unread']} value={tab} onPick={setTab} />
        {un.length > 0 && <Row><T f={F.s} c={C.mute}>{un.length} unread</T><Link onPress={() => mark(un.map((n) => n.id), true)}>Mark all as read</Link></Row>}
        {show.map((n) => { const u = !data.read.includes(n.id); return (
          <View key={n.id} style={{ flexDirection: 'row', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1, borderColor: u ? C.goldLine : C.card, backgroundColor: u ? C.goldSoft : C.card }}>
            <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }}><Icon name={n.icon} color={n.warn ? C.warnText : C.gold} size={20} /></View>
            <View style={{ flex: 1 }}><T f={u ? F.b : F.m}>{n.title}</T><T s={14} c={C.mute}>{n.text}</T><Row><Link onPress={() => { mark([n.id], true); go(n.to); }}>{n.act}</Link><Press onPress={() => mark([n.id], u)} style={{ minHeight: 36, justifyContent: 'center' }}><T s={14} f={F.s} c={C.mute}>{u ? 'Mark as read' : 'Mark as unread'}</T></Press></Row></View>
          </View>
        ); })}
        {!show.length && <Empty icon="check" title="All caught up" text="You have read everything." />}</>}
    </Page>
  );
}
export function Alerts() {
  const { data, change } = useStore();
  return (
    <Page><SubHead title="Choose reminders" />
      <Card>{NOTE_TYPES.map(([id, l, t], k) => <View key={id} style={{ gap: 12 }}>{k > 0 && <Line />}<Toggle label={l} text={t} on={!data.mute.includes(id)} onChange={(on) => change((d) => ({ ...d, mute: on ? d.mute.filter((m) => m !== id) : [...d.mute, id] }))} /></View>)}</Card>
      <T s={14} c={C.mute}>Reminders show inside PayDay, on the bell on Home. This version can’t send alerts to your lock screen, so open the app each day.</T>
    </Page>
  );
}
export function Report() {
  const { data, today } = useStore(), [back, setBack] = useState(0), m = month(data, today, back), prev = month(data, today, back + 1), six = Array.from({ length: 6 }, (_, k) => month(data, today, back + 5 - k)), top = Math.max(1, ...six.map((x) => x.spending));
  const parts = ([['Bills', m.bills, C.steel], ['Loans', m.loans, C.warn], ['Goals', Math.max(0, m.saved), C.gold], ['Spending', m.spending, C.violet]] as [string, number, string][]).filter((p) => p[1] > 0), out = parts.reduce((a, p) => a + p[1], 0), d = cents(m.spending - prev.spending);
  const line = !m.count ? 'Nothing was added in this pay month' : back === 0 ? `You have spent ${cash(m.spending)} so far` : !prev.count ? `You spent ${cash(m.spending)}` : d === 0 ? 'You spent the same as the month before' : `You spent ${cash(d)} ${d < 0 ? 'less' : 'more'} than the month before`;
  const older = data.tx.some((t) => t.date < m.start);
  return (
    <Page>
      <SubHead title="Monthly report" />
      <Row>{older ? <IconBtn name="back" label="Month before" onPress={() => setBack(back + 1)} /> : <View style={{ width: 44 }} />}<View style={{ alignItems: 'center', flex: 1 }}><T s={16} f={F.b}>{back === 0 ? 'This pay month' : `${shortDay(m.start).slice(4)} to ${shortDay(m.end).slice(4)}`}</T><T s={13} c={C.mute}>{back === 0 ? `Since ${shortDay(m.start)}` : m.start.slice(0, 4)}</T></View>{back > 0 ? <IconBtn name="next" label="Month after" onPress={() => setBack(back - 1)} /> : <View style={{ width: 44 }} />}</Row>
      <T s={24} f={F.x} style={{ lineHeight: 31 }}>{line}</T>
      <View style={{ flexDirection: 'row', gap: 12 }}><Card style={{ flex: 1, gap: 2 }}><T s={14} f={F.s} c={C.mute}>Money in</T><T s={20} f={F.x} c={C.gold}>{cash(m.income)}</T></Card><Card style={{ flex: 1, gap: 2 }}><T s={14} f={F.s} c={C.mute}>Money out</T><T s={20} f={F.x}>{cash(m.bills + m.loans + m.spending)}</T></Card></View>
      <Card><T s={14} f={F.s} c={C.mute}>Spending by pay month</T><View style={{ flexDirection: 'row' }}>{six.map((x, k) => <View key={x.start} style={{ flex: 1, height: 148, alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}><T s={11} f={F.b} c={k === 5 ? C.text : C.mute}>{short(x.spending)}</T><View style={{ width: 32, height: Math.max(4, (x.spending / top) * 96), borderRadius: x.spending ? 10 : 2, backgroundColor: !x.spending ? C.line : k === 5 ? C.gold : C.dim }} /><T s={13} f={F.s} c={k === 5 ? C.text : C.mute}>{mon3(x.start)}</T></View>)}</View><T s={13} c={C.mute}>Bills and loan payments are not counted in this chart.</T></Card>
      {out > 0 && <View style={{ gap: 12 }}><H2>Where your money went</H2><View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}><Donut parts={parts.map((p) => ({ v: p[1], c: p[2] }))} label="Total" value={fmt(out)} /><View style={{ flex: 1 }}>{parts.map((p) => <Row key={p[0]} style={{ minHeight: 34 }}><View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: p[2] }} /><T f={F.s} style={{ flex: 1 }}>{p[0]}</T><T f={F.b}>{fmt(p[1])}</T></Row>)}</View></View></View>}
    </Page>
  );
}
export function Look() {
  const { data, change } = useStore(), names: Theme[] = ['dark', 'light', 'phone'], words = ['Dark', 'Light', 'Phone'];
  return (
    <Page><SubHead title="Theme and currency" />
      <View style={{ gap: 10 }}><T s={14} f={F.b} c={C.mute}>Theme</T><Seg items={words} value={words[names.indexOf(data.theme)]} onPick={(w) => change((d) => ({ ...d, theme: names[words.indexOf(w)] }))} /><T s={14} c={C.mute}>{data.theme === 'phone' ? 'Follows your phone’s day and night setting.' : data.theme === 'light' ? 'Light and gold. Easier to read in the sun.' : 'Black and gold. Easier on your eyes at night.'}</T></View>
      <View style={{ gap: 10 }}><T s={14} f={F.b} c={C.mute}>Currency</T><Card style={{ paddingVertical: 2, gap: 0 }}>{CURRENCIES.map(([id, l, s], k) => { const on = id === data.currency; return <Press key={id} onPress={() => change((d) => ({ ...d, currency: id }))} on={on} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, borderTopWidth: k ? 1 : 0, borderColor: C.line }}><View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: on ? 7 : 2, borderColor: on ? C.gold : C.border }} /><View style={{ flex: 1 }}><T s={16} f={F.b}>{id}</T><T s={13} c={C.mute}>{l}</T></View><T s={14} f={F.s} c={C.mute}>{s}1,250</T></Press>; })}</Card><T s={14} c={C.mute}>This changes the symbol only. Amounts are not converted.</T></View>
    </Page>
  );
}
export function PinPad({ title, text, fail = '', onPin, foot }: { title: string; text: string; fail?: string; onPin: (p: string) => string | void; foot?: React.ReactNode }) {
  const [p, setP] = useState(''), [err, setErr] = useState(fail);
  const hit = (k: string) => { setErr(''); const n = k === 'del' ? p.slice(0, -1) : (p + k).slice(0, 4); if (n.length < 4) return setP(n); setP(''); setErr(onPin(n) || ''); };
  return (
    <View style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      <Icon name="lock" color={C.gold} size={36} /><T s={22} f={F.serif}>{title}</T><T role={err ? 'alert' : undefined} c={err ? C.warnText : C.mute} style={{ textAlign: 'center' }}>{err || text}</T>
      <View aria-label={`${p.length} of 4 numbers typed`} style={{ flexDirection: 'row', gap: 16 }}>{[0, 1, 2, 3].map((i) => <View key={i} style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: C.gold, backgroundColor: i < p.length ? C.gold : 'transparent' }} />)}</View>
      <View style={{ width: 270, flexDirection: 'row', flexWrap: 'wrap' }}>{['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k, i) => <View key={i} style={{ width: 90, padding: 6 }}>{k ? <Press onPress={() => hit(k)} label={k === 'del' ? 'Delete' : k} style={{ height: 60, borderRadius: 18, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>{k === 'del' ? <Icon name="del" size={24} /> : <T s={24} f={F.s}>{k}</T>}</Press> : null}</View>)}</View>{foot}
    </View>
  );
}
export function Security() {
  const { data, change, say } = useStore(), [step, setStep] = useState<'' | 'new' | 'off'>(''), [first, setFirst] = useState(''), [fail, setFail] = useState('');
  if (step === 'off') return <Page><SubHead title="Turn off PIN" /><PinPad title="Type your PIN" text="To turn the lock off" onPin={(p) => { if (p !== data.pin) return 'That PIN is not right.'; change((d) => ({ ...d, pin: '' })); setStep(''); say('PIN is off'); }} /></Page>;
  if (step === 'new') return <Page><SubHead title="Set a PIN" /><PinPad key={first ? 'again' : 'one'} title={first ? 'Type it again' : 'Choose 4 numbers'} text={first ? 'To make sure it is right' : 'You will need this to open PayDay'} fail={first ? '' : fail} onPin={(p) => { if (!first) return setFirst(p); if (p !== first) { setFail('Those two PINs were different. Choose 4 numbers again.'); setFirst(''); return; } change((d) => ({ ...d, pin: p })); setFirst(''); setStep(''); say('PIN is on'); }} /></Page>;
  return (
    <Page><SubHead title="Security" />
      <Card><Toggle label="Ask for a PIN" text="When you open PayDay" on={!!data.pin} onChange={(on) => { setFirst(''); setFail(''); setStep(on ? 'new' : 'off'); }} /><Line /><Toggle label="Hide amounts" text="Shows dots in place of your money" on={data.hide} onChange={(hide) => change((d) => ({ ...d, hide }))} /></Card>
      <Card style={{ backgroundColor: C.goldSoft }}><T f={F.b}>If you forget your PIN</T><T>You would have to delete everything and bring back your last backup. Save a backup before you turn it on.</T></Card>
      <T s={14} c={C.mute}>The PIN keeps people out if they pick up your open phone. Your phone’s own lock is still your main protection.</T>
    </Page>
  );
}
