import { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { pickBackup } from '../backup';
import { ordinal, raw, Settings, sym } from '../money';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Btn, Card, Chips, Field, H1, IconBtn, Link, NumField, Page, Row, T, useForm } from '../ui';

const Jar = () => (
  <Svg width={230} height={230} viewBox="0 0 260 260" role="img" aria-label="A savings jar filling with coins">
    <Circle cx={130} cy={130} r={124} fill={C.goldSoft} /><Circle cx={130} cy={130} r={104} fill="none" stroke={C.dash} strokeWidth={2} strokeDasharray="2 8" strokeLinecap="round" />
    <Path d="M204 84l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#E9D3A6" /><Path d="M56 150l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={C.gold} />
    <Circle cx={130} cy={52} r={16} fill="#E9D3A6" stroke="#9C7F4E" strokeWidth={3} /><Path d="M130 44v16" stroke="#9C7F4E" strokeWidth={3} strokeLinecap="round" />
    <Path d="M130 76v10" stroke={C.gold} strokeWidth={3} strokeLinecap="round" strokeDasharray="3 5" /><Rect x={92} y={92} width={76} height={16} rx={5} fill={C.gold} />
    <Path d="M98 108h64c8 0 14 8 14 18v66c0 12-9 22-22 22h-48c-13 0-22-10-22-22v-66c0-10 6-18 14-18z" fill={C.card} stroke={C.gold} strokeWidth={4} />
    {[[130, 196, 34, 8], [130, 184, 34, 8], [124, 172, 30, 7], [134, 161, 24, 6]].map(([x, y, a, b]) => <Ellipse key={y} cx={x} cy={y} rx={a} ry={b} fill="#E9D3A6" stroke="#9C7F4E" strokeWidth={2.5} />)}
  </Svg>
);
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
  if (step) return <Page><Row><IconBtn name="back" label="Back" onPress={() => setStep(0)} /><H1>A few quick questions</H1></Row><SettingsForm first onDone={() => say('You are ready to go')} /></Page>;
  return (
    <Page>
      <Row style={{ justifyContent: 'flex-start' }}><Svg width={36} height={36} viewBox="0 0 36 36" aria-hidden><Rect width={36} height={36} rx={10} fill={C.gold} /><Circle cx={18} cy={18} r={9} fill="none" stroke={C.onGold} strokeWidth={2.5} /><Path d="M18 13v10M15 16h4.5a2 2 0 0 1 0 4H16" fill="none" stroke={C.onGold} strokeWidth={2} strokeLinecap="round" /></Svg><T s={20} f={F.b}>PayDay</T></Row>
      <View style={{ alignItems: 'center', marginVertical: 'auto' }}><Jar /></View>
      <Text role="heading" aria-level={1} style={{ fontFamily: F.serifX, fontSize: 38, lineHeight: 44, color: C.text }}>Save a little.{'\n'}<Text style={{ color: C.gold }}>Watch it grow.</Text></Text>
      {hint ? <Card style={{ backgroundColor: C.goldSoft, gap: 6 }}><T s={16} f={F.b}>First, put PayDay on your phone</T><T>{hint}</T></Card> : <T s={17} c={C.mute}>Track your spending and know what you have left until payday.</T>}
      <Btn onPress={() => setStep(1)} kind={hint ? 'grey' : 'gold'}>{hint ? 'Just try it here' : 'Get started'}</Btn>
      <View style={{ alignItems: 'center' }}><Link onPress={restore}>I have a backup file</Link></View>
    </Page>
  );
}
