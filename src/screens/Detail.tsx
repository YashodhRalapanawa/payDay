import { useState } from 'react';
import { View } from 'react-native';
import { cash, catOf, deleteTx, fullDate, IN_CATS, maxRepay, OUT_CATS, rs, sym } from '../money';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Amt, Btn, Card, CatIcon, Chips, DateField, Dialog, Empty, Field, IconBtn, Line, NumField, Page, Row, Seg, SubHead, T, useForm } from '../ui';

const Gone = () => <Page><SubHead title="Transaction" /><Empty icon="search" title="This one is gone" text="It was deleted." /></Page>;
export function Detail({ id }: { id: string }) {
  const { data, change, say } = useStore(), { go, back } = useNav(), t = data.tx.find((x) => x.id === id), [ask, setAsk] = useState(false);
  if (!t) return <Gone />;
  const kv = (k: string, v: string) => <Row><T s={14} c={C.mute}>{k}</T><T f={F.s} style={{ flex: 1, textAlign: 'right' }}>{v}</T></Row>;
  const amt = (t.amt > 0 ? '+' : '−') + cash(t.amt), edit = () => go({ name: 'edit', id });
  return (
    <>
      <Page foot={<View style={{ flexDirection: 'row', gap: 10 }}><Btn kind="danger" icon="trash" onPress={() => setAsk(true)} style={{ flex: 1 }}>Delete</Btn><Btn icon="edit" onPress={edit} style={{ flex: 1 }}>Edit</Btn></View>}>
        <SubHead title="Transaction" right={<IconBtn name="edit" label="Edit this transaction" onPress={edit} />} />
        <View style={{ alignItems: 'center', gap: 10, paddingTop: 20, paddingBottom: 8 }}><CatIcon size={72} name={catOf(t.cat).icon} color={catOf(t.cat).color} /><T s={18} f={F.b} style={{ textAlign: 'center' }}>{t.name}</T><Amt s={46} c={t.amt > 0 ? C.brand : C.text} sub={C.mute}>{(t.amt > 0 ? '' : '−') + cash(t.amt)}</Amt></View>
        <Card>{kv('Type', t.amt > 0 ? 'Income' : 'Expense')}<Line />{kv('Category', t.cat)}<Line />{kv('Date', fullDate(t.date))}<Line />{kv('Note', t.note || 'No note')}</Card>
      </Page>
      {ask && <Dialog title="Delete this transaction?" text={`${t.name}, ${rs(t.amt)}. ${t.recId && t.recDue ? 'It will show as not paid again.' : t.loanId && t.amt < 0 ? 'The loan goes back up by this amount.' : 'This can’t be undone.'}`} yes="Delete" no="Keep it" onNo={() => setAsk(false)} onYes={() => { change((d) => deleteTx(d, id)); say(`${t.name} deleted`); back(); }} />}
    </>
  );
}
export function Edit({ id }: { id: string }) {
  const { data, change, say, today } = useStore(), { back } = useNav(), t = data.tx.find((x) => x.id === id), [err, setErr] = useState('');
  const [v, set] = useForm({ name: t?.name || '', amt: String(Math.abs(t?.amt || 0)), cat: t?.cat || 'Other', date: t?.date || today, note: t?.note || '', kind: t && t.amt > 0 ? 'Income' : 'Expense' });
  if (!t) return <Gone />;
  const inc = v.kind === 'Income', linked = !!(t.recId || t.loanId);
  const save = () => {
    const n = Number(v.amt);
    if (!n) return setErr('Type an amount.');
    const max = maxRepay(data, t); if (n > max && n > -t.amt) return setErr(`This repayment can be ${cash(max)} at most. That is all you owe on this loan.`);
    change((d) => ({ ...d, tx: d.tx.map((x) => (x.id === id ? { ...x, name: v.name.trim() || v.cat, cat: v.cat, date: v.date, note: v.note.trim(), amt: inc ? n : -n } : x)) }));
    say('Changes saved'); back();
  };
  return (
    <Page foot={<Btn onPress={save}>Save changes</Btn>}>
      <SubHead title="Edit transaction" />
      {!linked && <Seg items={['Expense', 'Income']} value={v.kind} onPick={(kind) => kind !== v.kind && set({ kind, cat: kind === 'Income' ? 'Other income' : 'Other' })} />}
      <Field label="Name" value={v.name} onChangeText={(name) => set({ name })} maxLength={40} />
      <NumField label={`Amount (${sym()})`} value={v.amt} onNum={(amt) => { set({ amt }); setErr(''); }} />
      {!linked && <View style={{ gap: 6 }}><T s={14} f={F.s} c={C.mute}>Category</T><Chips cols={3} items={inc ? IN_CATS : OUT_CATS} value={v.cat} onPick={(cat) => set({ cat })} /></View>}
      <DateField label="Date" value={v.date} max={today} onDate={(date) => set({ date })} />
      <Field label="Note (optional)" value={v.note} onChangeText={(note) => set({ note })} placeholder="Anything to remember?" maxLength={200} />
      {err ? <T role="alert" f={F.s} c={C.warnText}>{err}</T> : null}
    </Page>
  );
}
