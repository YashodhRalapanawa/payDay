import { View } from 'react-native';
import { Icon, IconName } from '../icons';
import { billsDue, cash, catOf, cents, dayWord, fmt, goalInfo, inDays, loanInfo, longDay, near, newestFirst, notes, overview, rs, run, shortDay, signed, Tx } from '../money';
import { Route, useNav } from '../nav';
import { Run } from '../run';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Amt, Bar, Btn, Card, CatIcon, Group, H2, Line, Link, Page, Press, Row, T } from '../ui';

export function TxRow({ t, sub }: { t: Tx; sub: string }) {
  const { go } = useNav();
  return (
    <Press onPress={() => go({ name: 'detail', id: t.id })} label={`${t.name}, ${signed(t.amt)}, ${sub}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 }}>
      <CatIcon name={catOf(t.cat).icon} color={catOf(t.cat).color} /><View style={{ flex: 1 }}><T f={F.s} lines={1}>{t.name}</T><T s={13} c={C.mute} lines={1}>{sub}</T></View><T f={F.b} c={t.amt > 0 ? C.brand : C.text}>{signed(t.amt)}</T>
    </Press>
  );
}
export const Avatar = ({ who, size = 44 }: { who: string; size?: number }) => <View aria-hidden style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.brandSoft, alignItems: 'center', justifyContent: 'center' }}><T s={size * 0.4} f={F.b} c={C.brand}>{(who[0] || '?').toUpperCase()}</T></View>;

const Round = ({ icon, label, onPress, count = 0 }: { icon: IconName; label: string; onPress: () => void; count?: number }) => (
  <View><Press onPress={onPress} label={label} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} color={C.onHero} /></Press>
    {count > 0 && <View aria-hidden style={{ pointerEvents: 'none', position: 'absolute', top: 2, right: 0, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: C.sun, alignItems: 'center', justifyContent: 'center' }}><T s={11} f={F.x} c={C.onSun}>{count}</T></View>}</View>
);

export function Home() {
  const { data, today, change } = useStore(), { go } = useNav(), o = overview(data, today), over = o.todayLeft < 0, name = data.settings!.name;
  const recent = [...data.tx].sort(newestFirst).slice(0, 4), unread = notes(data, today).filter((n) => !data.read.includes(n.id)).length;
  const backup = data.tx.length >= 5 && (!data.backupAt || Date.now() - data.backupAt > 7 * 864e5);
  /* Everything that has to be paid before the next payday, oldest first: bills and loan payments together. */
  const due = [
    ...billsDue(data, today, o.next).list.map(({ r, due }) => ({ id: r.id + due, name: r.name, date: due, amt: r.amt, icon: 'bill' as IconName, to: { name: 'rec', id: r.id } as Route })),
    ...data.loans.flatMap((l) => loanInfo(l, data.tx).rows.filter((r) => r.st !== 'paid' && r.date < o.next).map((r) => ({ id: l.id + r.date, name: `${l.who}, loan`, date: r.date, amt: cents(r.amt - r.had), icon: 'loan' as IconName, to: { name: 'loan', id: l.id } as Route }))),
  ].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)), total = cents(due.reduce((a, x) => a + x.amt, 0)), hasBills = data.recs.some((r) => r.kind === 'bill');
  const stat = (l: string, v: string, to: Route, c = C.text) => <Press onPress={() => go(to)} style={{ flex: 1, minHeight: 48, justifyContent: 'center' }}><T s={13} c={C.mute}>{l}</T><T s={16} f={F.b} c={c} lines={1}>{v}</T></Press>;
  const quick = (icon: IconName, l: string, to: Route) => <Press key={l} onPress={() => go(to)} style={{ flex: 1, alignItems: 'center', gap: 8 }}><View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.brandSoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} color={C.brand} /></View><T s={12} f={F.s}>{l}</T></Press>;
  const left = o.daysLeft === 1 ? 'Payday is tomorrow' : `${dayWord(o.daysLeft)} to payday`;
  return (
    <Page tabs hero={<View style={{ gap: 16 }}>
      <Row><View style={{ flex: 1 }}>{name ? <T s={17} f={F.b} c={C.onHero} lines={1}>Hello {name}</T> : null}<T s={14} c={C.heroMute}>{longDay(today)}</T></View>
        <View style={{ flexDirection: 'row', marginRight: -8 }}><Round icon={data.hide ? 'eyeOff' : 'eye'} label={data.hide ? 'Show amounts' : 'Hide amounts'} onPress={() => change((d) => ({ ...d, hide: !d.hide }))} /><Round icon="bell" label={`Reminders, ${unread} new`} count={unread} onPress={() => go({ name: 'notes' })} /></View></Row>
      <Press onPress={() => go({ name: 'spending' })} label={`${over ? 'Over today’s money by' : 'Left to spend today'} ${cash(o.todayLeft)}. ${left}`} style={{ gap: 18 }}>
        <View><T s={16} f={F.s} c={C.heroMute}>{over ? 'Over today’s money by' : 'Left to spend today'}</T><Amt s={64} c={over ? C.heroWarn : C.onHero} sub={over ? C.heroWarn : C.heroMute}>{cash(o.todayLeft)}</Amt><T c={C.heroMute}>{fmt(o.todaySpent)} spent of {fmt(o.todayLimit)} for today</T></View>
        <View style={{ gap: 12 }}><Run days={run(data, today)} perDay={o.perDay} label={`Your spending each day since ${shortDay(o.start)}`} /><Row><T s={13} c={C.heroMute}>{shortDay(o.start)}</T><T s={13} f={F.b} c={C.onHero}>{left}</T><T s={13} c={C.heroMute}>{shortDay(o.next)}</T></Row></View>
      </Press>
    </View>}>
      <View style={{ flexDirection: 'row' }}>{quick('list', 'Transactions', { name: 'history' })}{quick('pie', 'Budgets', { name: 'budgets' })}{quick('loan', 'Loans', { name: 'loans' })}{quick('report', 'Report', { name: 'report' })}</View>
      <Card>
        <View><T s={14} c={C.mute}>Balance</T><Amt s={30} c={o.balance < 0 ? C.warnText : C.text} sub={C.mute}>{rs(o.balance)}</Amt>{o.saved ? <T s={14} c={C.mute}>{rs(o.usable)} to use, {rs(o.saved)} in goals</T> : null}</View><Line />
        <View style={{ flexDirection: 'row', gap: 12 }}>{stat('Money in', fmt(o.income), { name: 'income' }, C.brand)}{stat('Money out', fmt(o.expenses), { name: 'history' })}{stat('Saved', (o.savedNow < 0 ? '−' : '') + fmt(o.savedNow), { name: 'savings' })}</View>
      </Card>
      {backup && <Card style={{ backgroundColor: C.brandSoft }}><Row><View style={{ flex: 1 }}><T f={F.b}>Time to save a backup</T><T s={14} c={C.mute}>Your data is only on this phone.</T></View><Link onPress={() => go({ name: 'backup' })}>Back up</Link></Row></Card>}
      <View style={{ gap: 10 }}>
        <H2 right={due.length ? <T f={F.b}>{cash(total)}</T> : null}>To pay before payday</H2>
        <Group>
          {due.slice(0, 3).map((x) => { const late = x.date < today, c = late ? C.warnText : C.steel; return <Press key={x.id} onPress={() => go(x.to)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 }}><CatIcon name={x.icon} color={c} /><View style={{ flex: 1 }}><T f={F.s} lines={1}>{x.name}</T><T s={13} c={late ? C.warnText : C.mute}>{late ? inDays(x.date, today) : `${shortDay(x.date)}, ${inDays(x.date, today).toLowerCase()}`}</T></View><T f={F.b}>{fmt(x.amt)}</T></Press>; })}
          <Press onPress={() => go(hasBills || !due.length ? { name: 'bills' } : { name: 'loans' })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54 }}><T f={F.s} c={due.length ? C.brand : hasBills ? C.mute : C.brand} style={{ flex: 1 }}>{due.length > 3 ? `See ${due.length - 3} more` : due.length ? 'See all bills' : hasBills ? 'Nothing left to pay' : 'Add your bills'}</T><Icon name="next" color={C.mute} size={18} /></Press>
        </Group>
      </View>
      {data.goals.length > 0 && <View style={{ gap: 10 }}>
        <H2 right={<Link onPress={() => go({ name: 'goals' })}>See all</Link>}>Goals</H2>
        <Group>{data.goals.slice(0, 3).map((g) => { const i = goalInfo(g, today); return <Press key={g.id} onPress={() => go({ name: 'goal', id: g.id })} label={`${g.name}, ${i.p}%`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72 }}><CatIcon name={g.icon} color={C[g.tone]} /><View style={{ flex: 1, gap: 8 }}><Row><T f={F.s} lines={1} style={{ flex: 1 }}>{g.name}</T><T s={14} c={C.mute}>{i.done ? 'Done' : `${fmt(i.left)} to go`}</T></Row><Bar p={i.p} c={C[g.tone]} h={6} /></View></Press>; })}</Group>
      </View>}
      <View style={{ gap: 10 }}>
        <H2 right={recent.length ? <Link onPress={() => go({ name: 'history' })}>See all</Link> : null}>Latest</H2>
        {recent.length > 0 && <Group>{recent.map((t) => <TxRow key={t.id} t={t} sub={`${t.cat}, ${near(t.date, today).replace('Today', 'today').replace('Yesterday', 'yesterday')}`} />)}</Group>}
        {!recent.length && <Card style={{ alignItems: 'center', paddingVertical: 24 }}><T c={C.mute} style={{ textAlign: 'center' }}>Nothing yet. Add the first thing you paid for today.</T><Btn onPress={() => go({ name: 'add', kind: 'out' })}>Add expense</Btn></Card>}
      </View>
    </Page>
  );
}
