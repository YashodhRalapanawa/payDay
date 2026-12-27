import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { pickBackup } from './src/backup';
import { Icon, IconName } from './src/icons';
import { EMPTY, setMoneyLook } from './src/money';
import { NavProvider, Route, useNav } from './src/nav';
import { Add } from './src/screens/Add';
import { BudgetDetail, BudgetEdit, Budgets } from './src/screens/Budgets';
import { Detail, Edit } from './src/screens/Detail';
import { GoalDetail, GoalEdit, Goals, Savings } from './src/screens/Goals';
import { History } from './src/screens/History';
import { Home } from './src/screens/Home';
import { LoanDetail, LoanEdit, LoanPlan, Loans } from './src/screens/Loans';
import { Alerts, Look, Notes, PinPad, Report, Security } from './src/screens/More';
import { Backup, Profile, SettingsScreen } from './src/screens/Profile';
import { Bills, Income, RecDetail, RecEdit } from './src/screens/Recs';
import { Setup } from './src/screens/Setup';
import { Spending } from './src/screens/Spending';
import { StoreProvider, useStore } from './src/store';
import { applyTheme, C, F } from './src/theme';
import { Btn, CatIcon, Dialog, Empty, Link, Page, Press, Sheet, T, Toast } from './src/ui';

const TABS: { name: Route['name']; icon: IconName; label: string }[] = [{ name: 'home', icon: 'home', label: 'Home' }, { name: 'spending', icon: 'spend', label: 'Spending' }, { name: 'goals', icon: 'goal', label: 'Goals' }, { name: 'profile', icon: 'user', label: 'Profile' }];

function Screen({ r }: { r: Route }) {
  switch (r.name) {
    case 'home': return <Home />; case 'spending': return <Spending />; case 'goals': return <Goals />; case 'profile': return <Profile />;
    case 'history': return <History cat={r.cat} />; case 'budgets': return <Budgets />; case 'budget': return <BudgetDetail cat={r.cat} />; case 'budgetEdit': return <BudgetEdit cat={r.cat} />;
    case 'bills': return <Bills />; case 'income': return <Income />; case 'rec': return <RecDetail id={r.id} />; case 'recEdit': return <RecEdit id={r.id} kind={r.kind} />;
    case 'loans': return <Loans />; case 'loan': return <LoanDetail id={r.id} />; case 'plan': return <LoanPlan id={r.id} />; case 'loanEdit': return <LoanEdit id={r.id} />;
    case 'goal': return <GoalDetail id={r.id} />; case 'goalEdit': return <GoalEdit id={r.id} />; case 'savings': return <Savings />;
    case 'add': return <Add kind={r.kind} goal={r.goal} />; case 'detail': return <Detail id={r.id} />; case 'edit': return <Edit id={r.id} />;
    case 'notes': return <Notes />; case 'alerts': return <Alerts />; case 'report': return <Report />; case 'look': return <Look />; case 'security': return <Security />; case 'backup': return <Backup />; case 'settings': return <SettingsScreen />;
  }
}
function Lock({ open }: { open: () => void }) {
  const { data, change } = useStore(), [ask, setAsk] = useState(false);
  return <><Page><PinPad title="PayDay is locked" text="Type your PIN" onPin={(p) => { if (p !== data.pin) return 'That PIN is not right.'; open(); }} foot={<Link onPress={() => setAsk(true)}>I forgot my PIN</Link>} /></Page>{ask && <Dialog title="Delete everything and start again?" text="There is no other way in without the PIN. You can bring back your last backup file after this." yes="Delete" no="Cancel" onNo={() => setAsk(false)} onYes={() => { change(() => EMPTY); open(); }} />}</>;
}
function Shell() {
  const { data, ready, saveError, loadError, change, say } = useStore(), { route, go } = useNav(), i = useSafeAreaInsets(), phone = useColorScheme(), [menu, setMenu] = useState(false), [open, setOpen] = useState(false), away = useRef(0);
  const light = data.theme === 'light' || (data.theme === 'phone' && phone === 'light');
  applyTheme(light); setMoneyLook(data.currency, data.hide);
  useEffect(() => { if (Platform.OS === 'web') { document.documentElement.style.background = document.body.style.background = C.bg; document.querySelector('meta[name=theme-color]')?.setAttribute('content', C.bg); } }, [light]);
  const pin = useRef(''); pin.current = data.pin;
  /* With no PIN the app counts as open, so setting a PIN does not lock you out at once. */
  useEffect(() => { if (ready && !data.pin) setOpen(true); }, [ready, data.pin]);
  /* Lock again after a minute away from the app. */
  useEffect(() => { const s = AppState.addEventListener('change', (a) => { if (a !== 'active') away.current = away.current || Date.now(); else { if (away.current && Date.now() - away.current > 60000 && pin.current) setOpen(false); away.current = 0; } }); return () => s.remove(); }, []);
  if (!ready) return null;
  const wrap = (x: React.ReactNode) => <View key={light ? 'light' : 'dark'} style={{ flex: 1, backgroundColor: C.bg }}><StatusBar style={light && data.settings && route.name !== 'home' ? 'dark' : 'light'} />{x}{light && Platform.OS === 'web' && i.top > 0 && <View aria-hidden style={{ position: 'absolute', top: 0, left: 0, right: 0, height: i.top, backgroundColor: C.hero, zIndex: 30 }} />}</View>;
  if (loadError) return wrap(<><Empty icon="warn" title="Your data could not be read" text="Close PayDay fully and open it again. If you still see this, bring back your last backup." action={<Btn onPress={async () => { try { const d = await pickBackup(); if (d) change(() => d); } catch (e: any) { say(e.message); } }}>Bring back a backup</Btn>} /><Toast gap={Math.max(i.bottom, 16)} /></>);
  if (!data.settings) return wrap(<><Setup /><Toast gap={Math.max(i.bottom, 16)} /></>);
  if (data.pin && !open) return wrap(<Lock open={() => setOpen(true)} />);
  const tab = TABS.some((t) => t.name === route.name);
  const tabBtn = (t: (typeof TABS)[number]) => { const on = t.name === route.name; return <Press key={t.name} role="link" onPress={() => go({ name: t.name } as Route)} label={t.label} style={{ flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 3 }}><View style={{ width: 52, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.brandSoft : 'transparent' }}><Icon name={t.icon} color={on ? C.brand : C.mute} width={on ? 2.4 : 2} /></View><T s={12} f={on ? F.b : F.m} c={on ? C.text : C.mute}>{t.label}</T></Press>; };
  const opt = (kind: 'out' | 'in' | 'save', title: string, text: string, icon: IconName) => <Press onPress={() => { setMenu(false); go({ name: 'add', kind }); }} label={title} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingHorizontal: 14, borderRadius: 18, backgroundColor: C.raised }}><CatIcon name={icon} size={44} /><View style={{ flex: 1 }}><T s={17} f={F.b}>{title}</T><T s={14} c={C.mute}>{text}</T></View><Icon name="next" color={C.mute} size={18} /></Press>;
  return wrap(
    <>
      {saveError && <View role="alert" style={{ backgroundColor: C.warnSoft, padding: 12, paddingTop: 12 + i.top }}><T f={F.s}>PayDay could not save your last change. Your phone may be full. Save a backup from Profile now.</T></View>}
      <View key={JSON.stringify(route)} style={{ flex: 1 }}><Screen r={route} /></View>
      <Toast gap={tab ? 10 : Math.max(i.bottom, 16)} />
      {tab && <View role="navigation" style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderTopWidth: 1, borderColor: C.line, paddingHorizontal: 12, paddingTop: 8, paddingBottom: Math.max(i.bottom, 10) }}>{TABS.slice(0, 2).map(tabBtn)}<View style={{ flex: 1, alignItems: 'center' }}><Press onPress={() => setMenu(true)} label="Add" style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.sun, alignItems: 'center', justifyContent: 'center' }}><Icon name="plus" color={C.onSun} size={26} width={2.6} /></Press></View>{TABS.slice(2).map(tabBtn)}</View>}
      {menu && <Sheet title="What are you adding?" onClose={() => setMenu(false)}>{opt('out', 'Add expense', 'Something you paid for', 'cart')}{opt('in', 'Add income', 'Salary, freelance and more', 'in')}{opt('save', 'Add savings', 'Put money into a goal', 'jar')}</Sheet>}
    </>
  );
}
export default function App() {
  const [ok, bad] = useFonts({
    Manrope500: require('./assets/fonts/Manrope_500Medium.ttf'), Manrope600: require('./assets/fonts/Manrope_600SemiBold.ttf'), Manrope700: require('./assets/fonts/Manrope_700Bold.ttf'), Manrope800: require('./assets/fonts/Manrope_800ExtraBold.ttf'),
  });
  return (
    <SafeAreaProvider>{(ok || bad) && <StoreProvider><NavProvider><View style={[{ flex: 1, width: '100%' }, Platform.OS === 'web' && { maxWidth: 480, alignSelf: 'center' }]}><Shell /></View></NavProvider></StoreProvider>}</SafeAreaProvider>
  );
}
