import { View } from 'react-native';
import { cash, catOf, dayWord, fmt, overview, short, shortDay, spentOn, week, weekday } from '../money';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Btn, Card, Donut, Empty, H1, H2, IconBtn, Line, Link, Page, Press, Row, T } from '../ui';
import { Icon, IconName } from '../icons';
import { startWith } from './History';

export function Spending() {
  const { data, today } = useStore(), { go } = useNav(), o = overview(data, today), w = week(data, today);
  const total = w.reduce((a, d) => a + d.total, 0), top = Math.max(...w.map((d) => d.total), 1), over = w.filter((d) => d.total > o.perDay).length;
  const look = data.budgets.filter((b) => spentOn(data, b.cat, o.start, today) >= b.limit * 0.8).length;
  const key = (c: string, l: string) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: c }} /><T s={13} c={C.mute}>{l}</T></View>;
  const tile = (icon: IconName, title: string, text: string, hot: boolean, to: any) => <Press onPress={() => go(to)} style={{ flex: 1, backgroundColor: C.card, borderRadius: 18, padding: 16, gap: 8 }}><Icon name={icon} color={C.gold} size={24} /><View><T s={16} f={F.b}>{title}</T><T s={13} c={hot ? C.warnText : C.mute}>{text}</T></View></Press>;
  const tiles = <View style={{ flexDirection: 'row', gap: 12 }}>{tile('list', 'Transactions', 'Search and edit', false, { name: 'history' })}{tile('pie', 'Budgets', look ? `${look} need${look === 1 ? 's' : ''} a look` : data.budgets.length ? 'All fine' : 'Set your limits', look > 0, { name: 'budgets' })}</View>;
  if (!data.tx.some((t) => t.amt < 0)) return <Page tabs><Row><H1 big>Spending</H1></Row>{tiles}<Empty icon="spend" title="No spending yet" text="Add something you paid for and your charts will show up here." action={<Btn onPress={() => go({ name: 'add', kind: 'out' })}>Add expense</Btn>} /></Page>;
  return (
    <Page tabs>
      <Row><H1 big>Spending</H1><IconBtn name="search" label="Search transactions" onPress={() => go({ name: 'history' })} /></Row>
      <Card>
        <Row><View style={{ flexShrink: 1 }}><T s={14} f={F.s} c={C.mute}>Last 7 days</T><T s={26} f={F.x}>{cash(total)}</T></View><View>{key(C.gold, `Within ${cash(o.perDay)} a day`)}{key(C.warn, 'Over')}</View></Row>
        <View style={{ flexDirection: 'row' }}>
          {w.map((d) => { const t = d.date === today; return (
            <View key={d.date} style={{ flex: 1, height: 152, alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
              <T s={11} f={t ? F.b : F.s} c={t ? C.text : C.mute} lines={1}>{short(d.total)}</T><View style={{ width: 26, height: Math.max(4, (d.total / top) * 96), borderRadius: d.total ? 8 : 2, backgroundColor: !d.total ? C.line : d.total > o.perDay ? C.warn : C.gold }} /><T s={12} f={t ? F.b : F.m} c={t ? C.text : C.mute}>{t ? 'Today' : weekday(d.date)}</T>
            </View>
          ); })}
        </View>
        <Line /><View><T s={14} f={F.s}>{over ? `Over your daily amount on ${over} of the last 7 days.` : 'Within your daily amount every day this week.'}</T><T s={13} c={C.mute}>Bills and loan payments are not counted here.</T></View>
      </Card>
      {tiles}
      <Card style={{ gap: 4 }}><T s={14} f={F.s} c={C.mute}>{o.monthLeft < 0 ? 'Over your spending money by' : 'Spending money left until payday'}</T><T s={26} f={F.x} c={o.monthLeft < 0 ? C.warnText : C.text}>{cash(o.monthLeft)}</T><T s={14} c={C.mute}>{dayWord(o.daysLeft)} to go, payday is {shortDay(o.next)}</T></Card>
      <View style={{ gap: 8 }}>
        <H2 right={<T s={14} f={F.s} c={C.mute}>Since {shortDay(o.start)}</T>}>Where it went</H2>
        {o.expenses ? <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20, paddingVertical: 8 }}>
            <Donut parts={o.cats.map(([c, v]) => ({ v, c: catOf(c).color }))} label="Spent" value={fmt(o.expenses)} />
            <View style={{ flex: 1 }}><T s={14} f={F.s} c={C.mute}>Most went on</T><T s={20} f={F.x}>{o.cats[0][0]}</T><Link onPress={() => go({ name: 'report' })}>Monthly report</Link></View>
          </View>
          {o.cats.map(([c, v]) => { const b = data.budgets.find((x) => x.cat === c), near = b && v >= b.limit * 0.8; return (
            <Press key={c} onPress={() => { if (b) return go({ name: 'budget', cat: c }); startWith(c); go({ name: 'history', cat: c }); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, borderTopWidth: 1, borderColor: C.line }}>
              <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: catOf(c).color }} /><T f={F.s} style={{ flex: 1 }}>{c}</T><View style={{ alignItems: 'flex-end' }}><T f={F.b}>{fmt(v)}</T><T s={13} c={near ? C.warnText : C.mute}>{b ? (v > b.limit ? `Over by ${fmt(v - b.limit)}` : `${fmt(b.limit - v)} left`) : `${v / o.expenses < 0.01 ? 'under 1' : Math.round((v / o.expenses) * 100)}%`}</T></View>
            </Press>
          ); })}
        </> : <T c={C.mute}>Nothing spent since payday.</T>}
      </View>
    </Page>
  );
}
