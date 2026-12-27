import { useState } from 'react';
import { View } from 'react-native';
import { Icon } from '../icons';
import { goalInfo, IN_CATS, newId, OUT_CATS, overview, pct, plain, raw, rs, saved, spentOn, Tx } from '../money';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Btn, Chips, DateField, digits, Empty, Field, Page, Press, SubHead, T } from '../ui';

type Kind = 'out' | 'in' | 'save' | 'take';
export function Add({ kind, goal }: { kind: Kind; goal?: string }) {
  const { data, change, today, say } = useStore(), { back, go } = useNav(), o = overview(data, today), out = kind === 'out', money = kind === 'save' || kind === 'take';
  const [amt, setAmt] = useState(''), [cat, setCat] = useState(out ? OUT_CATS[0] : IN_CATS[0]), [gid, setGid] = useState(goal || data.goals.find((g) => !goalInfo(g, today).done)?.id || data.goals[0]?.id || ''), [name, setName] = useState(''), [date, setDate] = useState(today), [err, setErr] = useState('');
  const n = Number(amt || 0), left = o.todayLeft - n, g = data.goals.find((x) => x.id === gid);
  const title = { out: 'Add expense', in: 'Add income', save: 'Add savings', take: 'Take money out' }[kind];
  if (money && !g) return <Page><SubHead title={title} /><Empty icon="goal" title="Make a goal first" text="Your savings go into a goal, such as an emergency fund." action={<Btn onPress={() => { back(); setTimeout(() => go({ name: 'goalEdit' }), 60); }}>Make a goal</Btn>} /></Page>;
  const press = (k: string) => { setErr(''); setAmt((a) => (k === 'del' ? a.slice(0, -1) : digits(a + k) === '0' ? '' : digits(a + k))); };
  const save = () => {
    if (!n) return setErr('Type an amount first.');
    if (money && g) {
      const have = saved(g);
      if (kind === 'take' && n > have) return setErr(`There is only ${raw(have)} in this goal.`);
      if (kind === 'save' && n > o.usable) return setErr(`You only have ${o.usable > 0 ? raw(o.usable) : raw(0)} to use.`);
      change((d) => ({ ...d, goals: d.goals.map((x) => (x.id === g.id ? { ...x, hist: [...x.hist, { id: newId(), date, amt: kind === 'save' ? n : -n, note: name.trim() }] } : x)) }));
      say(kind === 'save' ? `${raw(n)} added to ${g.name}` : `${raw(n)} taken out of ${g.name}`);
      return back();
    }
    const t: Tx = { id: newId(), name: name.trim() || cat, cat, date, amt: out ? -n : n, note: '', at: Date.now() };
    change((d) => ({ ...d, tx: [...d.tx, t] }));
    const b = out && date >= o.start && data.budgets.find((x) => x.cat === cat), u = b ? spentOn(data, cat, o.start, today) + n : 0;
    say(b && u > b.limit ? `Saved. ${cat} is now over budget by ${raw(u - b.limit)}` : `${t.name}, ${raw(n)} saved`);
    back();
  };
  const old = !money && date < data.settings!.since, own = out && date === today && cat !== 'Bills';
  const line = err || (g && money ? (!n ? `${raw(saved(g))} in ${g.name} now` : `${g.name} goes to ${Math.max(0, pct(saved(g) + (kind === 'save' ? n : -n), g.target))}%`) : !n ? (out ? 'How much did you pay?' : 'How much came in?') : old ? 'From before you started, so your balance stays the same' : !own ? `Balance after this: ${rs(o.balance + (out ? -n : n))}` : left >= 0 ? `Leaves ${raw(left)} for today` : `${raw(left)} over today’s money`);
  const bad = !!err || (own && n > 0 && left < 0);
  return (
    <Page foot={<Btn onPress={save}>Save</Btn>}>
      <SubHead title={title} />
      <View style={{ alignItems: 'center', gap: 4, marginVertical: 'auto' }}><T s={amt.length > 6 ? 42 : 56} f={F.x} style={{ letterSpacing: -1.5 }}>{raw(n)}</T><T role={err ? 'alert' : undefined} s={16} f={F.s} c={bad ? C.warnText : C.gold} style={{ textAlign: 'center' }}>{line}</T></View>
      {money ? <Chips items={data.goals.map((x) => x.id)} names={data.goals.map((x) => x.name)} value={gid} onPick={(v) => { setGid(v); setErr(''); }} cols={Math.min(3, data.goals.length)} /> : <Chips items={out ? OUT_CATS : IN_CATS} value={cat} onPick={setCat} />}
      <View style={{ flexDirection: 'row', gap: 8 }}><View style={{ flex: 1 }}><Field label={out ? 'What for? (optional)' : kind === 'in' ? 'From? (optional)' : 'Note (optional)'} value={name} onChangeText={setName} maxLength={40} /></View><View style={{ width: 156 }}><DateField label="Date" value={date} max={today} onDate={setDate} /></View></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -4 }}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'del'].map((k) => <View key={k} style={{ width: '33.333%', padding: 4 }}><Press onPress={() => press(k)} label={k === 'del' ? 'Delete' : k} style={{ height: 46, borderRadius: 14, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>{k === 'del' ? <Icon name="del" size={24} /> : <T s={24} f={F.s}>{k}</T>}</Press></View>)}
      </View>
    </Page>
  );
}
