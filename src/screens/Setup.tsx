import { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import Svg, { Circle, Rect } from 'react-native-svg';
import { pickBackup } from '../backup';
import { ordinal, raw, Settings, sym } from '../money';
import { Run } from '../run';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Btn, Card, Chips, Field, H1, IconBtn, Link, NumField, Page, Row, T, useForm } from '../ui';

/* A made-up pay month, to show what the app does before any data is in it. */
const SAMPLE = [900, 1400, 600, 2900, 1700, 0, 1200, 800, 1500, 2300, 400, 1100, 3600, 900, 0, 1300, 700, 1800, 800].map((total, i) => ({ date: String(i), total, st: (i === 18 ? 'today' : 'past') as 'today' | 'past' })), AHEAD = Array.from({ length: 11 }, (_, i) => ({ date: `n${i}`, total: 0, st: 'next' as const }));
/* On iPhone, Safari and the Home Screen icon keep separate data. People should add the icon first. */
function installHint() {
  if (Platform.OS !== 'web') return null;
  if (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone) return null;
  if (/iPhone|iPad|iPod/.test(navigator.userAgent)) return 'Tap the Share button in Safari, then "Add to Home Screen". Open PayDay from the new icon and set it up there. Anything you enter here stays in Safari and will not move to the icon.';
  if (/Android/.test(navigator.userAgent)) return 'Tap the three dots in Chrome, then "Install app" or "Add to Home screen". Then open PayDay from the new icon.';
  return null;
}

export function SettingsForm({ first, onDone }: { first?: boolean; onDone: () => void }) {
  const { data, change, today } = useStore(), s = data.settings;
  const [v, put] = useForm({ name: s?.name || '', payday: s ? String(s.payday) : '', limit: s ? String(s.limit) : '', start: s ? String(Math.abs(s.start)) : '' });
  const [err, setErr] = useState(''), set = (p: Partial<typeof v>) => { setErr(''); put(p); };
  const day = Number(v.payday), limit = Number(v.limit);
  const save = () => {
    if (!day || day > 31) return setErr('Type the day you get paid, from 1 to 31.');
    if (!limit) return setErr('Type how much you can spend in a month.');
    const n: Settings = { name: v.name.trim(), payday: day, limit, start: Number(v.start || 0) * (s && s.start < 0 ? -1 : 1), since: s?.since || today };
    change((d) => ({ ...d, settings: n }));
    onDone();
  };
  return (
    <>
      <Field label="Your name (optional)" value={v.name} onChangeText={(name) => set({ name })} placeholder="What should I call you?" maxLength={30} />
      <NumField whole label="Which day do you get paid?" value={v.payday} onNum={(t) => set({ payday: t.slice(0, 2) })} placeholder="10" hint={day > 0 && day <= 31 ? `The ${ordinal(day)} of every month` : 'A day of the month, such as 10'} />
      <Chips cols={4} items={['1', '10', '25', '30']} value={v.payday} onPick={(payday) => set({ payday })} />
      <NumField label={`How much can you spend each month? (${sym()})`} value={v.limit} onNum={(t) => set({ limit: t })} placeholder="50,000" hint={limit ? `About ${raw(Math.round(limit / 30))} a day. Leave out rent and other bills.` : 'For food, travel, shopping. Leave out rent and other bills.'} />
      <NumField label={first ? `How much money do you have now? (${sym()})` : `Money you had when you started (${sym()})`} value={v.start} onNum={(t) => set({ start: t })} placeholder="0" hint={first ? 'Cash and bank together, savings too. You can change it later.' : undefined} />
      {err ? <T role="alert" c={C.warnText} f={F.s}>{err}</T> : null}
      <Btn onPress={save} style={{ marginTop: 'auto' }}>{first ? 'Start using PayDay' : 'Save changes'}</Btn>
    </>
  );
}

export function Setup() {
  const [step, setStep] = useState(0), { change, say } = useStore(), hint = installHint();
  const restore = async () => { try { const d = await pickBackup(); if (d) { change(() => d); say('Backup restored'); } } catch (e: any) { say(e.message); } };
  if (step) return <Page><Row style={{ gap: 4 }}><View style={{ marginLeft: -12 }}><IconBtn name="back" label="Back" bg="transparent" onPress={() => setStep(0)} /></View><H1>A few quick questions</H1></Row><SettingsForm first onDone={() => say('You are ready to go')} /></Page>;
  return (
    <Page hero={<View style={{ gap: 40, paddingBottom: 14 }}>
      <Row style={{ justifyContent: 'flex-start', gap: 10 }}><Logo /><T s={20} f={F.x} c={C.onHero} style={{ letterSpacing: -0.5 }}>PayDay</T></Row>
      <View style={{ gap: 12 }}><Run always height={hint ? 110 : 170} days={[...SAMPLE, ...AHEAD]} perDay={2000} label="A sample month: a bar for each day’s spending, and the days left until payday" /><Row><T s={14} c={C.heroMute}>Last payday</T><T s={14} f={F.b} c={C.sun}>Next payday</T></Row></View>
    </View>}>
      <View style={{ gap: 10 }}><Text role="heading" aria-level={1} style={{ fontFamily: F.x, fontSize: 36, lineHeight: 41, letterSpacing: -1.4, color: C.text }}>Make your money last until payday</Text>
        <T s={17} c={C.mute}>PayDay tells you how much you can spend today, and keeps track of bills, loans and goals.</T></View>
      {hint ? <Card style={{ backgroundColor: C.brandSoft, gap: 6 }}><T s={16} f={F.b}>First, put PayDay on your phone</T><T>{hint}</T></Card> : null}
      <View style={{ marginTop: 'auto', gap: 8 }}><Btn onPress={() => setStep(1)} kind={hint ? 'grey' : 'brand'}>{hint ? 'Just try it here' : 'Get started'}</Btn>
        <View style={{ alignItems: 'center' }}><Link onPress={restore}>I have a backup file</Link></View></View>
    </Page>
  );
}
/* Three days and a payday. */
const Logo = () => <Svg width={34} height={34} viewBox="0 0 34 34" aria-hidden><Rect width={34} height={34} rx={10} fill={C.onHero} /><Rect x={7} y={18} width={4.5} height={9} rx={2.25} fill={C.hero} /><Rect x={14.75} y={13} width={4.5} height={14} rx={2.25} fill={C.hero} /><Circle cx={25} cy={10} r={4} fill={C.sun} /><Rect x={22.75} y={18} width={4.5} height={9} rx={2.25} fill={C.hero} /></Svg>;
