import { View } from 'react-native';
import { Icon, IconName } from '../icons';
import { cash, catOf, dayWord, fmt, goalInfo, loanInfo, longDay, near, newestFirst, notes, overview, pct, plain, rs, shortDay, signed, Tx } from '../money';
import { Route, useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Bar, Btn, Card, CatIcon, H1, H2, IconBtn, Line, Link, Page, Press, Ring, Row, T } from '../ui';

export function TxRow({ t, sub }: { t: Tx; sub: string }) {
  const { go } = useNav();
  return (
    <Press onPress={() => go({ name: 'detail', id: t.id })} label={`${t.name}, ${signed(t.amt)}, ${sub}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }}>
      <CatIcon name={catOf(t.cat).icon} /><View style={{ flex: 1 }}><T f={F.s} lines={1}>{t.name}</T><T s={13} c={C.mute} lines={1}>{sub}</T></View><T f={F.b} c={t.amt > 0 ? C.gold : C.text}>{signed(t.amt)}</T>
    </Press>
  );
}
export const Avatar = ({ who, size = 44 }: { who: string; size?: number }) => <View aria-hidden style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.warnSoft, alignItems: 'center', justifyContent: 'center' }}><T s={size * 0.4} f={F.b} c={C.warnText}>{(who[0] || '?').toUpperCase()}</T></View>;

export function Home() {
  const { data, today, change } = useStore(), { go } = useNav(), o = overview(data, today), over = o.todayLeft < 0;
  const recent = [...data.tx].sort(newestFirst).slice(0, 4), unread = notes(data, today).filter((n) => !data.read.includes(n.id)).length;
  const due = data.tx.length >= 5 && (!data.backupAt || Date.now() - data.backupAt > 7 * 864e5);
  const bills = data.recs.filter((r) => r.kind === 'bill' && !r.done && r.due < o.next), late = bills.filter((b) => b.due < today).length, left = bills.reduce((a, b) => a + b.amt, 0);
  const loans = data.loans.map((l) => ({ l, i: loanInfo(l, data.tx) })).filter((x) => x.i.left > 0).sort((a, b) => ((a.i.next?.date || '9') < (b.i.next?.date || '9') ? -1 : 1)), owe = loans.reduce((a, x) => a + x.i.left, 0);
  const want = data.goals.reduce((a, g) => a + g.target, 0);
  const stat = (l: string, v: string, c: string, to: Route) => <Press onPress={() => go(to)} style={{ flex: 1 }}><T s={13} f={F.s} c={C.mute}>{l}</T><T s={17} f={F.x} c={c} lines={1}>{v}</T></Press>;
  const quick = (icon: IconName, l: string, to: Route) => <Press key={l} onPress={() => go(to)} style={{ flex: 1, alignItems: 'center', gap: 8 }}><View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} color={C.gold} size={24} /></View><T s={12} f={F.s}>{l}</T></Press>;
  const tile = (l: string, v: string, note: string, hot: boolean, icon: IconName, to: Route) => <Press onPress={() => go(to)} style={{ flex: 1, backgroundColor: C.card, borderRadius: 18, padding: 16, gap: 10 }}><Row><T f={F.s} c={C.mute}>{l}</T><Icon name={icon} color={icon === 'bill' ? C.steel : C.gold} size={20} /></Row><View><T s={19} f={F.x} lines={1}>{v}</T><T s={13} c={hot ? C.warnText : C.mute}>{note}</T></View></Press>;
  return (
    <Page tabs>
      <Row><View style={{ flex: 1 }}>{data.settings!.name ? <T s={14} c={C.mute}>Hello {data.settings!.name}</T> : null}<View style={{ flexDirection: 'row' }}><H1>{longDay(today)}</H1></View></View>
        <View><IconBtn name="bell" label={`Reminders, ${unread} new`} onPress={() => go({ name: 'notes' })} />{unread > 0 && <View aria-hidden style={{ pointerEvents: 'none', position: 'absolute', top: -4, right: -4, minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}><T s={12} f={F.x} c={C.onGold}>{unread}</T></View>}</View></Row>
      <Row style={{ alignItems: 'flex-end' }}><View style={{ flex: 1 }}><T f={F.s} c={C.mute}>Total balance</T><T s={40} f={F.x} c={o.balance < 0 ? C.warnText : C.text} style={{ letterSpacing: -1, lineHeight: 48 }}>{rs(o.balance)}</T>{o.saved ? <T s={14} c={C.mute}>{rs(o.usable)} to use, {rs(o.saved)} in goals</T> : null}</View><IconBtn name={data.hide ? 'eyeOff' : 'eye'} label={data.hide ? 'Show amounts' : 'Hide amounts'} onPress={() => change((d) => ({ ...d, hide: !d.hide }))} /></Row>
      <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line }}>{stat('Income', fmt(o.income), C.gold, { name: 'income' })}{stat('Expenses', fmt(o.expenses), C.text, { name: 'history' })}{stat('Saved', (o.savedNow < 0 ? '−' : '') + fmt(o.savedNow), C.gold, { name: 'savings' })}</View>
      <Press onPress={() => go({ name: 'spending' })} style={{ backgroundColor: C.violetCard, borderWidth: 1, borderColor: C.violetLine, borderRadius: 24, padding: 20, gap: 8 }}>
        <T s={16} f={F.s}>{over ? 'Over today’s money by' : 'Left to spend today'}</T>
        <T s={plain(o.todayLeft).length > 7 ? 42 : 54} f={F.x} c={over ? C.warnText : C.text} style={{ lineHeight: 60, letterSpacing: -1.5 }}>{cash(o.todayLeft)}</T>
        <Bar p={o.todayLimit ? (o.todaySpent / o.todayLimit) * 100 : o.todaySpent ? 100 : 0} c={over ? C.warn : C.violet} bg={C.violetLine} />
        <T>{cash(o.todaySpent)} spent of today’s {cash(o.todayLimit)}</T>
      </Press>
      <View style={{ flexDirection: 'row' }}>{quick('list', 'Transactions', { name: 'history' })}{quick('pie', 'Budgets', { name: 'budgets' })}{quick('loan', 'Loans', { name: 'loans' })}{quick('report', 'Report', { name: 'report' })}</View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {tile('Next payday', o.daysLeft === 1 ? 'Tomorrow' : dayWord(o.daysLeft), shortDay(o.next), false, 'cal', { name: 'income' })}
        {tile('Bills', bills.length ? cash(left) : data.recs.some((r) => r.kind === 'bill') ? 'All paid' : 'None yet', late ? `${late} late${bills.length > late ? `, ${bills.length - late} coming up` : ''}` : bills.length ? `${bills.length} before payday` : data.recs.some((r) => r.kind === 'bill') ? 'Until payday' : 'Add your bills', late > 0, 'bill', { name: 'bills' })}
      </View>
      {due && <Card style={{ backgroundColor: C.goldSoft }}><Row><View style={{ flex: 1 }}><T f={F.b}>Time to save a backup</T><T s={14} c={C.mute}>Your data is only on this phone.</T></View><Link onPress={() => go({ name: 'backup' })}>Back up</Link></Row></Card>}
      {data.goals.length > 0 && <Card>
        <H2 right={<Link onPress={() => go({ name: 'goals' })}>See all</Link>}>My goals</H2>
        <View style={{ gap: 8 }}><Row><T f={F.b}>{rs(o.saved)} saved</T><T s={14} c={C.mute}>{pct(o.saved, want)}% of {fmt(want)}</T></Row><Bar p={pct(o.saved, want)} h={10} /></View>
        <View style={{ flexDirection: 'row', paddingTop: 4 }}>{data.goals.slice(0, 3).map((g) => { const i = goalInfo(g, today); return <Press key={g.id} onPress={() => go({ name: 'goal', id: g.id })} label={`${g.name}, ${i.p}%`} style={{ flex: 1, alignItems: 'center', gap: 8 }}><Ring p={i.p} c={C[g.tone]} size={64} w={6}><T f={F.b}>{i.p}%</T></Ring><T s={13} f={F.s} c={C.mute} lines={2} style={{ textAlign: 'center' }}>{g.name}</T></Press>; })}</View>
      </Card>}
      {owe > 0 && <Press onPress={() => go({ name: 'loans' })} style={{ backgroundColor: C.card, borderRadius: 18, padding: 16, gap: 12 }}>
        <Row><View style={{ flex: 1 }}><T f={F.s} c={C.mute}>I owe</T><T s={26} f={F.x} c={C.warnText}>{cash(owe)}</T></View><View style={{ flexDirection: 'row', gap: 4 }}>{loans.slice(0, 3).map((x) => <Avatar key={x.l.id} who={x.l.who} size={36} />)}</View></Row>
        {loans[0].i.next && <><Line /><Row><T f={F.s} style={{ flex: 1 }}>Next: {loans[0].l.who}, {cash(loans[0].i.next.amt)}</T><T s={14} f={F.b} c={C.warnText}>{shortDay(loans[0].i.next.date)}</T></Row></>}
      </Press>}
      <View style={{ gap: 4 }}>
        <H2 right={recent.length ? <Link onPress={() => go({ name: 'history' })}>See all</Link> : null}>Recent transactions</H2>
        {recent.map((t) => <TxRow key={t.id} t={t} sub={`${t.cat}, ${near(t.date, today).replace('Today', 'today').replace('Yesterday', 'yesterday')}`} />)}
        {!recent.length && <Card style={{ alignItems: 'center', paddingVertical: 24 }}><Icon name="list" color={C.gold} size={32} /><T c={C.mute} style={{ textAlign: 'center' }}>Nothing yet. Add the first thing you paid for today.</T><Btn onPress={() => go({ name: 'add', kind: 'out' })}>Add expense</Btn></Card>}
      </View>
    </Page>
  );
}
