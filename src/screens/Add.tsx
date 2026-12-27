import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Icon } from '../icons';
import { cash, cents, goalInfo, group, IN_CATS, newId, OUT_CATS, overview, pct, plain, raw, rs, saved, spentOn, Tx, typed } from '../money';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Amt, Btn, Chips, DateField, Empty, Field, Page, Press, SubHead, T } from '../ui';

type Kind = 'out' | 'in' | 'save' | 'take';
export function Add({ kind, goal }: { kind: Kind; goal?: string }) {
  const { data, change, today, say } = useStore(), { back, go } = useNav(), o = overview(data, today), out = kind === 'out', money = kind === 'save' || kind === 'take';
  const [amt, setAmt] = useState(''), [cat, setCat] = useState(out ? OUT_CATS[0] : IN_CATS[0]), [gid, setGid] = useState(goal || data.goals.find((g) => !goalInfo(g, today).done)?.id || data.goals[0]?.id || ''), [name, setName] = useState(''), [date, setDate] = useState(today), [err, setErr] = useState(''), small = useWindowDimensions().height < 740;
  const n = Number(amt || 0), left = cents(o.todayLeft - n), g = data.goals.find((x) => x.id === gid);
  const title = { out: 'Add expense', in: 'Add income', save: 'Add savings', take: 'Take money out' }[kind];
  if (money && !g) return <Page><SubHead title={title} /><Empty icon="goal" title="Make a goal first" text="Your savings go into a goal, such as an emergency fund." action={<Btn onPress={() => { back(); setTimeout(() => go({ name: 'goalEdit' }), 60); }}>Make a goal</Btn>} /></Page>;
  const press = (k: string) => { setErr(''); setAmt((a) => (k === 'del' ? a.slice(0, -1) : typed(a + k) === '0' ? '' : typed(a + k))); };
  const save = () => {
    if (!n) return setErr('Type an amount first.');
    if (money && g) {
      const have = saved(g);
      if (kind === 'take' && n > have) return setErr(`There is only ${cash(have)} in this goal.`);
      if (kind === 'save' && n > o.usable) return setErr(`You only have ${o.usable > 0 ? cash(o.usable) : cash(0)} to use.`);
      change((d) => ({ ...d, goals: d.goals.map((x) => (x.id === g.id ? { ...x, hist: [...x.hist, { id: newId(), date, amt: kind === 'save' ? n : -n, note: name.trim() }] } : x)) }));
      say(kind === 'save' ? `${cash(n)} added to ${g.name}` : `${cash(n)} taken out of ${g.name}`);
      return back();
    }
    const t: Tx = { id: newId(), name: name.trim() || cat, cat, date, amt: out ? -n : n, note: '', at: Date.now() };
    change((d) => ({ ...d, tx: [...d.tx, t] }));
    const b = out && date >= o.start && data.budgets.find((x) => x.cat === cat), u = b ? cents(spentOn(data, cat, o.start, today) + n) : 0;
    say(b && u > b.limit ? `Saved. ${cat} is now over budget by ${cash(u - b.limit)}` : `${t.name}, ${cash(n)} saved`);
    back();
  };
  const old = !money && date < data.settings!.since, own = out && date === today && cat !== 'Bills';
  const line = err || (g && money ? (!n ? `${cash(saved(g))} in ${g.name} now` : `${g.name} goes to ${Math.max(0, pct(saved(g) + (kind === 'save' ? n : -n), g.target))}%`) : !n ? (out ? 'How much did you pay?' : 'How much came in?') : old ? 'From before you started, so your balance stays the same' : !own ? `Balance after this: ${rs(o.balance + (out ? -n : n))}` : left >= 0 ? `Leaves ${cash(left)} for today` : `${cash(left)} over today’s money`);
  const bad = !!err || (own && n > 0 && left < 0);
  /* The keys stay fixed above Save, so small phones show all of them. The name and date scroll, with their labels showing. */
  const keys = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -4 }}>
      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '00', 'del'].map((k, i) => <View key={k} style={{ width: i < 9 ? '33.333%' : '25%', padding: 4 }}><Press onPress={() => press(k)} label={k === 'del' ? 'Delete' : k === '.' ? 'Decimal point' : k} style={{ height: small ? 42 : 46, borderRadius: 14, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>{k === 'del' ? <Icon name="del" size={24} /> : <T s={24} f={F.s}>{k}</T>}</Press></View>)}
    </View>
  );
  return (
    <Page foot={<View style={{ gap: small ? 12 : 18 }}>{keys}<Btn onPress={save}>Save</Btn></View>}>
      <SubHead title={title} />
      <View style={{ alignItems: 'center', gap: 4, marginVertical: 'auto' }}><Amt s={amt.length > 6 || small ? 46 : 60} c={n ? C.text : C.mute} sub={C.mute}>{raw(0).slice(0, -1) + group(amt || '0')}</Amt><T role={err ? 'alert' : undefined} s={16} f={F.s} c={bad ? C.warnText : C.brand} style={{ textAlign: 'center' }}>{line}</T></View>
      {money ? <Chips items={data.goals.map((x) => x.id)} names={data.goals.map((x) => x.name)} value={gid} onPick={(v) => { setGid(v); setErr(''); }} cols={Math.min(3, data.goals.length)} /> : <Chips items={out ? OUT_CATS : IN_CATS} value={cat} onPick={setCat} />}
      <View style={{ flexDirection: 'row', gap: 8 }}><View style={{ flex: 1 }}><Field label={out ? 'What for? (optional)' : kind === 'in' ? 'From? (optional)' : 'Note (optional)'} value={name} onChangeText={setName} maxLength={40} /></View><View style={{ width: 156 }}><DateField label="Date" value={date} max={today} onDate={setDate} /></View></View>
    </Page>
  );
}
