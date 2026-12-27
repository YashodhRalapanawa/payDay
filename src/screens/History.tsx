import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { addDays, fmt, IN_CATS, near, newestFirst, OUT_CATS, overview } from '../money';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Btn, Empty, Field, Group, Page, Press, Row, Seg, SubHead, T } from '../ui';
import { TxRow } from './Home';

const WHEN = ['Since payday', 'Last 7 days', 'Today', 'All time'];
/* Kept while the app is open, so going back from a detail keeps the search. */
const START = { q: '', type: 'All', when: 'Since payday', cat: 'All categories', max: 60 }, keep = { ...START };
let keptFor = '';
/* Start fresh with one category, or with all of them. */
export const startWith = (cat = '') => { Object.assign(keep, START, cat ? { cat } : {}); keptFor = cat; };
const Pills = ({ items, value, onPick }: { items: string[]; value: string; onPick: (v: string) => void }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
    {items.map((i) => <Press key={i} onPress={() => onPick(i)} on={i === value} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22, borderWidth: 2, borderColor: i === value ? C.brand : C.card, backgroundColor: i === value ? C.brandSoft : C.card }}><T s={14} f={F.s}>{i}</T></Press>)}
  </ScrollView>
);
export function History({ cat = '' }: { cat?: string }) {
  if (keptFor !== cat) startWith(cat);
  const { data, today } = useStore(), { go } = useNav(), [f, setF] = useState({ ...keep });
  const set = (p: Partial<typeof keep>) => { Object.assign(keep, { max: 60 }, p); setF({ ...keep }); };
  const q = f.q.trim().toLowerCase(), from = f.when === 'Today' ? today : f.when === 'Last 7 days' ? addDays(today, -6) : f.when === 'Since payday' ? overview(data, today).start : '';
  const show = data.tx.filter((t) => t.date >= from && (f.type === 'All' || (f.type === 'Income') === t.amt > 0) && (f.cat === 'All categories' || t.cat === f.cat) && (!q || `${t.name} ${t.cat} ${t.note}`.toLowerCase().includes(q))).sort(newestFirst);
  const tin = show.reduce((a, t) => a + Math.max(t.amt, 0), 0), tout = show.reduce((a, t) => a + Math.max(-t.amt, 0), 0), page = show.slice(0, f.max), days = [...new Set(page.map((t) => t.date))];
  const cats = [...new Set(['All categories', ...(cat && f.type === 'All' ? [cat] : []), ...(f.type === 'Income' ? IN_CATS : f.type === 'Expenses' ? [...OUT_CATS, 'Loans'] : [...OUT_CATS, 'Loans', ...IN_CATS])])];
  return (
    <Page>
      <SubHead title="Transactions" />
      {!data.tx.length ? <Empty icon="list" title="No transactions yet" text="Add your first expense or income and it will show up here." action={<Btn onPress={() => go({ name: 'add', kind: 'out' })}>Add expense</Btn>} /> : <>
        <Field label="Search" value={f.q} onChangeText={(v) => set({ q: v })} placeholder="Name, category or note" />
        <Seg items={['All', 'Income', 'Expenses']} value={f.type} onPick={(type) => set({ type, cat: 'All categories' })} />
        <View style={{ gap: 8 }}><Pills items={WHEN} value={f.when} onPick={(when) => set({ when })} /><Pills items={cats} value={f.cat} onPick={(cat) => set({ cat })} /></View>
        {show.length ? <>
          <Row style={{ paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line }}><T s={14} f={F.s} c={C.mute}>Money in <T s={14} f={F.b} c={C.brand}>{fmt(tin)}</T></T><T s={14} f={F.s} c={C.mute}>Money out <T s={14} f={F.b}>{fmt(tout)}</T></T></Row>
          {days.map((d) => <View key={d} style={{ gap: 8 }}><T s={14} f={F.b} c={C.mute}>{near(d, today)}</T><Group>{page.filter((t) => t.date === d).map((t) => <TxRow key={t.id} t={t} sub={t.cat} />)}</Group></View>)}
          {show.length > f.max && <Btn kind="grey" onPress={() => set({ max: f.max + 60 })}>Show more</Btn>}
        </> : <Empty icon="search" title="Nothing matches" text="Try another word, date or category." action={<Btn kind="grey" onPress={() => set({ q: '', type: 'All', when: 'All time', cat: 'All categories' })}>Clear filters</Btn>} />}
      </>}
    </Page>
  );
}
