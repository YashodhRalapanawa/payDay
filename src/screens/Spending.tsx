import { View } from 'react-native';
import { cash, catOf, dayWord, fmt, overview, short, shortDay, spentOn, week, weekday } from '../money';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Amt, Bar, Btn, Card, CatIcon, Empty, Group, H1, H2, IconBtn, Line, Link, Page, Press, Row, Split, T } from '../ui';
import { Icon, IconName } from '../icons';
import { startWith } from './History';

export function Spending() {
  const { data, today } = useStore(), { go } = useNav(), o = overview(data, today), w = week(data, today);
  const total = w.reduce((a, d) => a + d.total, 0), top = Math.max(...w.map((d) => d.total), 1), over = w.filter((d) => d.total > o.perDay).length;
  const look = data.budgets.filter((b) => spentOn(data, b.cat, o.start, today) >= b.limit * 0.8).length;
  const key = (c: string, l: string) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: c }} /><T s={13} c={C.mute}>{l}</T></View>;
  const link = (icon: IconName, title: string, text: string, hot: boolean, to: any) => <Press onPress={() => go(to)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 }}><CatIcon name={icon} /><View style={{ flex: 1 }}><T f={F.s}>{title}</T><T s={13} c={hot ? C.warnText : C.mute}>{text}</T></View><Icon name="next" color={C.mute} size={18} /></Press>;
  const tiles = <Group>{link('list', 'Transactions', 'Search and edit', false, { name: 'history' })}{link('pie', 'Budgets', look ? `${look} need${look === 1 ? 's' : ''} a look` : data.budgets.length ? 'All fine' : 'Set your limits', look > 0, { name: 'budgets' })}</Group>;
  if (!data.tx.some((t) => t.amt < 0)) return <Page tabs><Row><H1 big>Spending</H1></Row>{tiles}<Empty icon="spend" title="No spending yet" text="Add something you paid for and your charts will show up here." action={<Btn onPress={() => go({ name: 'add', kind: 'out' })}>Add expense</Btn>} /></Page>;
  return (
    <Page tabs>
      <Row><H1 big>Spending</H1><IconBtn name="search" label="Search transactions" onPress={() => go({ name: 'history' })} /></Row>
      <View style={{ gap: 10 }}><View><T c={C.mute}>{o.monthLeft < 0 ? 'Over your spending money by' : 'Left to spend until payday'}</T><Amt s={44} c={o.monthLeft < 0 ? C.warnText : C.text} sub={o.monthLeft < 0 ? C.warnText : C.mute}>{cash(o.monthLeft)}</Amt></View>
        <Bar p={o.allowance ? (1 - o.monthLeft / o.allowance) * 100 : 0} c={o.monthLeft < 0 ? C.warn : C.brand} h={10} /><T s={14} c={C.mute}>{cash(o.allowance)} to spend, {dayWord(o.daysLeft)} to go</T></View>
      <Card>
        <Row><View style={{ flexShrink: 1 }}><T s={14} f={F.s} c={C.mute}>Last 7 days</T><Amt s={28} sub={C.mute}>{cash(total)}</Amt></View><View>{key(C.brand, `Within ${cash(o.perDay)} a day`)}{key(C.warn, 'Over')}</View></Row>
        <View style={{ flexDirection: 'row' }}>
          {w.map((d) => { const t = d.date === today; return (
            <View key={d.date} style={{ flex: 1, height: 152, alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
              <T s={11} f={t ? F.b : F.s} c={t ? C.text : C.mute} lines={1}>{short(d.total)}</T><View style={{ width: 26, height: Math.max(4, (d.total / top) * 96), borderRadius: d.total ? 6 : 2, backgroundColor: !d.total ? C.line : d.total > o.perDay ? C.warn : C.brand }} /><T s={12} f={t ? F.b : F.m} c={t ? C.text : C.mute}>{t ? 'Today' : weekday(d.date)}</T>
            </View>
          ); })}
        </View>
        <Line /><View><T s={14} f={F.s}>{over ? `Over your daily amount on ${over} of the last 7 days.` : 'Within your daily amount every day this week.'}</T><T s={13} c={C.mute}>Bills and loan payments are not counted here.</T></View>
      </Card>
      {tiles}
      <View style={{ gap: 8 }}>
        <H2 right={<T s={14} f={F.s} c={C.mute}>Since {shortDay(o.start)}</T>}>Where it went</H2>
        {o.expenses ? <>
          <Card><Row><Amt s={28} sub={C.mute}>{cash(o.expenses)}</Amt><Link onPress={() => go({ name: 'report' })}>Monthly report</Link></Row><Split parts={o.cats.map(([c, v]) => ({ v, c: catOf(c).color }))} /></Card>
          <Group>{o.cats.map(([c, v]) => { const b = data.budgets.find((x) => x.cat === c), near = b && v >= b.limit * 0.8, k = catOf(c); return (
            <Press key={c} onPress={() => { if (b) return go({ name: 'budget', cat: c }); startWith(c); go({ name: 'history', cat: c }); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 }}>
              <CatIcon name={k.icon} color={k.color} /><View style={{ flex: 1 }}><T f={F.s}>{c}</T><T s={13} c={near ? C.warnText : C.mute}>{b ? (v > b.limit ? `Over budget by ${fmt(v - b.limit)}` : `${fmt(b.limit - v)} left in budget`) : `${v / o.expenses < 0.01 ? 'Under 1' : Math.round((v / o.expenses) * 100)}% of the total`}</T></View><T f={F.b}>{fmt(v)}</T>
            </Press>
          ); })}</Group>
        </> : <T c={C.mute}>Nothing spent since payday.</T>}
      </View>
    </Page>
  );
}
