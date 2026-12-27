import { useState } from 'react';
import { View } from 'react-native';
import { pickBackup, saveBackup } from '../backup';
import { Icon, IconName } from '../icons';
import { allSaved, cash, Data, EMPTY, iso, loanInfo, near, ordinal, overview, rs } from '../money';
import { Route, useNav } from '../nav';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Btn, Card, Dialog, H1, IconBtn, Page, Press, Row, SubHead, T } from '../ui';
import { SettingsForm } from './Setup';

export function Profile() {
  const { data, today } = useStore(), { go } = useNav(), s = data.settings!, o = overview(data, today), owe = data.loans.reduce((a, l) => a + loanInfo(l, data.tx).left, 0), bills = data.recs.filter((r) => r.kind === 'bill' && !r.done && r.due < o.next).reduce((a, r) => a + r.amt, 0);
  const item = (icon: IconName, l: string, v: string, to: Route, first?: boolean) => <Press key={l} onPress={() => go(to)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, borderTopWidth: first ? 0 : 1, borderColor: C.line }}><Icon name={icon} color={C.gold} /><T s={16} f={F.s} style={{ flex: 1 }}>{l}</T><T s={14} f={F.s} c={C.mute}>{v}</T><Icon name="next" color={C.mute} size={18} /></Press>;
  const box = { paddingVertical: 0, gap: 0 };
  return (
    <Page tabs>
      <Row><H1 big>Profile</H1></Row>
      <Row style={{ gap: 16 }}><View aria-hidden style={{ width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: C.gold, backgroundColor: C.goldSoft, alignItems: 'center', justifyContent: 'center' }}><T s={28} f={F.serif} c={C.gold}>{(s.name[0] || 'P').toUpperCase()}</T></View><View style={{ flex: 1 }}><T s={20} f={F.x}>{s.name || 'You'}</T><T s={14} c={C.mute}>Paid on the {ordinal(s.payday)}, {cash(s.limit)} to spend</T></View><IconBtn name="edit" label="Edit my details" onPress={() => go({ name: 'settings' })} /></Row>
      <View style={{ gap: 8 }}><T s={14} f={F.b} c={C.mute}>My money</T><Card style={box}>{item('in', 'Income', cash(o.income), { name: 'income' }, true)}{item('bill', 'Bills', bills ? `${cash(bills)} to pay` : '', { name: 'bills' })}{item('loan', 'Loans', owe ? `${cash(owe)} left` : '', { name: 'loans' })}{item('pie', 'Budgets', data.budgets.length ? String(data.budgets.length) : '', { name: 'budgets' })}{item('jar', 'Savings', data.goals.length ? rs(allSaved(data)) : '', { name: 'savings' })}{item('list', 'Transactions', String(data.tx.length), { name: 'history' })}{item('report', 'Monthly report', '', { name: 'report' })}</Card></View>
      <View style={{ gap: 8 }}><T s={14} f={F.b} c={C.mute}>Settings</T><Card style={box}>{item('share', 'Backup', data.backupAt ? near(iso(new Date(data.backupAt)), today) : 'Not saved yet', { name: 'backup' }, true)}{item('sun', 'Theme and currency', data.currency, { name: 'look' })}{item('bell', 'Reminders', data.mute.length ? 'Some off' : 'On', { name: 'alerts' })}{item('lock', 'Security', data.pin ? 'PIN on' : '', { name: 'security' })}</Card></View>
      <T s={13} c={C.mute} style={{ textAlign: 'center' }}>PayDay version 2.0</T>
    </Page>
  );
}
export function Backup() {
  const { data, change, say, today } = useStore(), { go } = useNav(), [found, setFound] = useState<Data | null>(null), [wipe, setWipe] = useState(false);
  const save = async () => { try { if (await saveBackup(data)) { change((d) => ({ ...d, backupAt: Date.now() })); say('Backup file made. Keep it somewhere safe'); } } catch { say('The backup did not work. Try again'); } };
  const restore = async () => { try { const d = await pickBackup(); if (d) setFound(d); } catch (e: any) { say(e.message); } };
  return (
    <>
      <Page><SubHead title="Backup" />
        <Card><View><T s={17} f={F.b}>{data.backupAt ? `Last saved: ${near(iso(new Date(data.backupAt)), today)}` : 'No backup yet'}</T><T s={14} c={C.mute}>Your data is only on this phone.</T></View><T>Save a backup each week and keep the file in your email, Files or Google Drive. The file shows all your amounts, so don’t share it. Your PIN is not in it.</T><Btn icon="share" onPress={save}>Save a backup</Btn><Btn kind="grey" onPress={restore}>Bring back a backup</Btn></Card>
        <Btn kind="danger" icon="trash" onPress={() => setWipe(true)} style={{ marginTop: 'auto' }}>Delete all my data</Btn>
      </Page>
      {found && <Dialog title="Use this backup?" text={`It has ${found.tx.length} transactions, ${found.goals.length} goals and ${found.loans.length} loans. It replaces everything on this phone now.`} yes="Use it" no="Cancel" onNo={() => setFound(null)} onYes={() => { change((d) => ({ ...found, pin: d.pin })); setFound(null); say('Backup restored'); }} />}
      {wipe && <Dialog title="Delete everything?" text="All your money records and settings will go. This can’t be undone, so save a backup first." yes="Delete" no="Keep it" onNo={() => setWipe(false)} onYes={() => { change(() => EMPTY); go({ name: 'home' }); say('Everything is deleted'); }} />}
    </>
  );
}
export function SettingsScreen() {
  const { say } = useStore(), { back } = useNav();
  return <Page><SubHead title="My details" /><SettingsForm onDone={() => { say('Changes saved'); back(); }} /></Page>;
}
