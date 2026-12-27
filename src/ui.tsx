import { createElement, ReactNode, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleProp, Text, TextInput, TextInputProps, TextStyle, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from './icons';
import Svg, { Circle } from 'react-native-svg';
import { addDays, cash, group, iso, near, sym, typed } from './money';
import { useNav } from './nav';
import { justSaved, useStore } from './store';
import { C, F } from './theme';

type TP = { role?: "alert"; children: ReactNode; s?: number; c?: string; f?: string; style?: StyleProp<TextStyle>; lines?: number };
export const T = ({ children, s = 15, c = C.text, f = F.m, style, lines, role }: TP) => (
  <Text role={role} numberOfLines={lines} style={[{ fontFamily: f, fontSize: s, lineHeight: Math.round(s * 1.35), color: c, fontVariant: ['tabular-nums'] }, style]}>{children}</Text>
);
export const H1 = ({ children, big }: { children: string; big?: boolean }) => (
  <Text role="heading" aria-level={1} style={{ flex: 1, fontFamily: big ? F.serifX : F.serif, fontSize: big ? 30 : 20, lineHeight: big ? 44 : 27, color: C.text }}>{children}</Text>
);
export const H2 = ({ children, right }: { children: string; right?: ReactNode }) => (
  <Row><Text role="heading" aria-level={2} style={{ fontFamily: F.b, fontSize: 17, lineHeight: 23, color: C.text }}>{children}</Text>{right}</Row>
);
export const Row = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }, style]}>{children}</View>;
export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[{ backgroundColor: C.card, borderRadius: 18, padding: 16, gap: 12 }, style]}>{children}</View>;
export const Line = () => <View style={{ height: 1, backgroundColor: C.line }} />;
export const Bar = ({ p, c = C.gold, h = 8, bg = C.raised }: { p: number; c?: string; h?: number; bg?: string }) => (
  <View aria-hidden style={{ height: h, borderRadius: h, backgroundColor: bg, overflow: 'hidden' }}><View style={{ width: `${Math.max(0, Math.min(100, p))}%`, height: h, borderRadius: h, backgroundColor: c }} /></View>
);
export const CatIcon = ({ name, size = 40, color = C.gold }: { name: IconName; size?: number; color?: string }) => (
  <View style={{ width: size, height: size, borderRadius: size * 0.3, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }}><Icon name={name} color={color} size={size / 2} /></View>
);
export function Press({ children, onPress, style, label, on, disabled, role = 'button' }: { children: ReactNode; onPress: () => void; style?: StyleProp<ViewStyle>; label?: string; on?: boolean; disabled?: boolean; role?: 'button' | 'link' }) {
  return (
    <Pressable onPress={() => { if (!justSaved()) onPress(); }} disabled={disabled} role={role} aria-label={label} aria-pressed={on} style={({ pressed }) => [style, pressed && { opacity: 0.7 }]}>{children}</Pressable>
  );
}
export const IconBtn = ({ name, onPress, label, bg = C.card }: { name: IconName; onPress: () => void; label: string; bg?: string }) => (
  <Press onPress={onPress} label={label} style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Icon name={name} /></Press>
);
type Kind = 'gold' | 'grey' | 'warn' | 'danger' | 'steel';
const look = (k: Kind) => ({ gold: [C.gold, C.onGold], grey: [C.raised, C.text], warn: [C.warn, C.onWarn], danger: [C.raised, C.warnText], steel: [C.steel, C.onSteel] })[k];
export const Btn = ({ children, onPress, kind = 'gold', icon, style, label }: { children: string; onPress: () => void; kind?: Kind; label?: string; icon?: IconName; style?: StyleProp<ViewStyle> }) => (
  <Press onPress={onPress} label={label} style={[{ minHeight: 54, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: look(kind)[0], flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }, style]}>
    {icon && <Icon name={icon} color={look(kind)[1]} />}<T s={17} f={F.b} c={look(kind)[1]} style={{ textAlign: 'center' }}>{children}</T>
  </Press>
);
export const Link = ({ children, onPress }: { children: string; onPress: () => void }) => <Press onPress={onPress} style={{ minHeight: 36, justifyContent: 'center' }}><T s={14} f={F.b} c={C.gold}>{children}</T></Press>;

export const Chips = ({ items, names, value, onPick, cols = 3 }: { items: string[]; names?: string[]; value: string; onPick: (v: string) => void; cols?: number }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -4 }}>
    {items.map((i, k) => {
      const on = i === value;
      return (
        <View key={i} style={{ width: `${100 / cols}%`, padding: 4 }}>
          <Press onPress={() => onPick(i)} on={on} style={{ minHeight: 46, borderRadius: 14, borderWidth: 2, borderColor: on ? C.gold : C.card, backgroundColor: on ? C.goldSoft : C.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 }}>
            <T s={cols > 3 ? 13 : 14} f={F.s} lines={2} style={{ textAlign: 'center' }}>{names ? names[k] : i}</T>
          </Press>
        </View>
      );
    })}
  </View>
);
export const Seg = ({ items, value, onPick }: { items: string[]; value: string; onPick: (v: string) => void }) => (
  <View style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: 16, backgroundColor: C.card }}>
    {items.map((i) => <Press key={i} onPress={() => onPick(i)} on={i === value} style={{ flex: 1, minHeight: 44, borderRadius: 12, backgroundColor: i === value ? C.gold : C.card, alignItems: 'center', justifyContent: 'center' }}><T f={F.b} c={i === value ? C.onGold : C.mute}>{i}</T></Press>)}
  </View>
);

const box = () => ({ height: 52, borderWidth: 1, borderColor: C.border, borderRadius: 14, paddingHorizontal: 14, backgroundColor: C.card, color: C.text, fontFamily: F.s, fontSize: 17 }) as const;
export const Field = ({ label, hint, ...p }: { label: string; hint?: string } & TextInputProps) => (
  <View style={{ gap: 6 }}><T s={14} f={F.s} c={C.mute}>{label}</T><TextInput aria-label={label} placeholderTextColor={C.grey} {...p} style={box()} />{hint ? <T s={13} c={C.mute}>{hint}</T> : null}</View>
);
export const digits = (t: string) => t.replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '').slice(0, 8);
/* An amount of money, cents allowed. `whole` is for plain numbers such as a day. */
export const NumField = ({ value, onNum, whole, ...p }: { whole?: boolean; label: string; hint?: string; value: string; onNum: (t: string) => void; placeholder?: string }) => (
  <Field {...p} value={group(value)} onChangeText={(t) => onNum(whole ? digits(t) : typed(t, t.length > group(value).length + 1))} inputMode={whole ? 'numeric' : 'decimal'} />
);
export function DateField({ label, value, max, onDate }: { label: string; value: string; max?: string; onDate: (d: string) => void }) {
  return (
    <View style={{ gap: 6 }}>
      <T s={14} f={F.s} c={C.mute}>{label}</T>
      {Platform.OS === 'web'
        ? createElement('input', { type: 'date', 'aria-label': label, value, max, onChange: (e: any) => { if (e.target.value) onDate(max && e.target.value > max ? max : e.target.value); }, style: { ...box(), border: `1px solid ${C.border}`, padding: '0 14px', width: '100%', boxSizing: 'border-box', colorScheme: C.bg === '#0B0B0C' ? 'dark' : 'light', WebkitAppearance: 'none', textAlign: 'left', margin: 0 } })
        : <Row style={{ height: 52, borderWidth: 1, borderColor: C.border, borderRadius: 14, backgroundColor: C.card, paddingHorizontal: 4 }}>
            <IconBtn name="back" label="Day before" onPress={() => onDate(addDays(value, -1))} /><T s={17} f={F.s}>{near(value, max || iso(new Date()))}</T><IconBtn name="next" label="Day after" onPress={() => (!max || value < max) && onDate(addDays(value, 1))} />
          </Row>}
    </View>
  );
}

/* Page with an optional fixed bottom part. */
export function Page({ children, foot, tabs }: { children: ReactNode; foot?: ReactNode; tabs?: boolean }) {
  const i = useSafeAreaInsets();
  return (
    <View style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingTop: Math.max(i.top + 8, 24), paddingHorizontal: 20, paddingBottom: tabs || foot ? 20 : Math.max(i.bottom + 12, 28), gap: 18 }}>{children}</ScrollView>
      {foot && <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: Math.max(i.bottom + 4, 20) }}>{foot}</View>}
    </View>
  );
}
export function SubHead({ title, right }: { title: string; right?: ReactNode }) {
  const { back } = useNav();
  return <Row><IconBtn name="back" label="Back" onPress={() => back()} /><H1>{title}</H1>{right}</Row>;
}
export const Empty = ({ icon, title, text, action }: { icon: IconName; title: string; text: string; action?: ReactNode }) => (
  <View style={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 32, paddingHorizontal: 12 }}>
    <View style={{ width: 104, height: 104, borderRadius: 52, borderWidth: 2, borderStyle: 'dashed', borderColor: C.dash, backgroundColor: C.goldSoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} color={C.gold} size={44} width={1.6} /></View>
    <Text role="heading" aria-level={2} style={{ fontFamily: F.serif, fontSize: 24, lineHeight: 31, color: C.text, textAlign: 'center' }}>{title}</Text>
    <T s={16} c={C.mute} style={{ textAlign: 'center', maxWidth: 290 }}>{text}</T>{action}
  </View>
);
const cover = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;
export const Dialog = ({ title, text, yes, no, onYes, onNo }: { title: string; text: string; yes: string; no: string; onYes: () => void; onNo: () => void }) => (
  <View style={[cover, { zIndex: 20, justifyContent: 'center', padding: 28 }]}>
    <Pressable aria-label="Close" onPress={onNo} style={[cover, { backgroundColor: 'rgba(0,0,0,0.76)' }]} />
    <View role="dialog" aria-modal aria-label={title} style={{ backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 24, padding: 20, gap: 10 }}>
      <Text style={{ fontFamily: F.serif, fontSize: 22, lineHeight: 29, color: C.text }}>{title}</Text><T s={16} c={C.mute}>{text}</T>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}><Btn kind="grey" onPress={onNo} style={{ flex: 1 }}>{no}</Btn><Btn kind="warn" onPress={onYes} style={{ flex: 1 }}>{yes}</Btn></View>
    </View>
  </View>
);
export const Tag = ({ children, c, bg, icon }: { children: string; c: string; bg: string; icon?: IconName }) => <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 32, paddingHorizontal: 12, borderRadius: 10, backgroundColor: bg }}>{icon && <Icon name={icon} color={c} size={18} />}<T s={14} f={F.b} c={c}>{children}</T></View>;
export const KV = ({ k, v, c }: { k: string; v: string; c?: string }) => <Row><T s={14} c={C.mute}>{k}</T><T f={F.s} c={c} style={{ flex: 1, textAlign: 'right' }}>{v}</T></Row>;
export const Err = ({ children }: { children: string }) => (children ? <T role="alert" f={F.s} c={C.warnText}>{children}</T> : null);
export const Big = ({ label, children, c = C.text, note }: { label: string; children: string; c?: string; note?: string }) => <View style={{ gap: 2 }}><T f={F.s} c={C.mute}>{label}</T><T s={44} f={F.x} c={c} style={{ letterSpacing: -1, lineHeight: 52 }}>{children}</T>{note ? <T s={14} c={C.mute}>{note}</T> : null}</View>;
export function Ring({ p, c, size = 200, w = 16, children }: { p: number; c: string; size?: number; w?: number; children?: ReactNode }) {
  const r = (size - w) / 2, l = 2 * Math.PI * r, m = size / 2;
  return (
    <View style={{ width: size, height: size, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }} aria-hidden><Circle cx={m} cy={m} r={r} fill="none" stroke={C.raised} strokeWidth={w} />{p > 0 && <Circle cx={m} cy={m} r={r} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${(Math.min(100, p) / 100) * l} ${l}`} transform={`rotate(-90 ${m} ${m})`} />}</Svg>{children}
    </View>
  );
}
export function Donut({ parts, label, value }: { parts: { v: number; c: string }[]; label: string; value: string }) {
  const R = 50, L = 2 * Math.PI * R, all = parts.reduce((a, p) => a + p.v, 0); let off = 0;
  return (
    <View style={{ width: 132, height: 132, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={132} height={132} viewBox="0 0 124 124" style={{ position: 'absolute' }} aria-hidden>{parts.map((p, i) => { const a = (p.v / all) * L, o = off; off += a; return <Circle key={i} cx={62} cy={62} r={R} fill="none" stroke={p.c} strokeWidth={16} strokeDasharray={`${Math.max(a - (parts.length > 1 ? 2 : 0), 0.5)} ${L}`} strokeDashoffset={-o} transform="rotate(-90 62 62)" />; })}</Svg>
      <T s={12} f={F.s} c={C.mute}>{label}</T><T s={15} f={F.x}>{value}</T>
    </View>
  );
}
export const Toggle = ({ label, text, on, onChange }: { label: string; text?: string; on: boolean; onChange: (v: boolean) => void }) => (
  <Pressable onPress={() => onChange(!on)} role="switch" aria-checked={on} aria-label={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 56 }}>
    <View style={{ flex: 1 }}><T s={16} f={F.s}>{label}</T>{text ? <T s={14} c={C.mute}>{text}</T> : null}</View>
    <View style={{ width: 52, height: 32, borderRadius: 16, padding: 4, backgroundColor: on ? C.gold : C.border, alignItems: on ? 'flex-end' : 'flex-start' }}><View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: on ? C.onGold : '#F4F1EA' }} /></View>
  </Pressable>
);
export function PaySheet({ title, text, amt, max, today, yes, onSave, onClose }: { title: string; text: string; amt: number; max?: number; today: string; yes: string; onSave: (amt: number, date: string) => void; onClose: () => void }) {
  /* With amounts hidden, do not fill in the real figure. Leaving it empty means the usual amount. */
  const { hide } = useStore().data, [v, setV] = useState(hide ? '' : String(amt)), [date, setDate] = useState(today), [err, setErr] = useState('');
  const go = () => { const n = hide && !v ? amt : Number(v); if (!n) return setErr('Type an amount.'); if (max && n > max) return setErr(`Only ${cash(max)} is left to pay.`); onSave(n, date); };
  return <Sheet title={title} onClose={onClose}><T c={C.mute}>{text}</T><NumField label={`Amount (${sym()})`} value={v} onNum={(x) => { setV(x); setErr(''); }} placeholder={hide ? '•••' : undefined} hint={hide ? 'Leave this empty to use the planned amount.' : undefined} /><DateField label="Date" value={date} max={today} onDate={setDate} /><Err>{err}</Err><Btn onPress={go}>{yes}</Btn></Sheet>;
}
export function Sheet({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const i = useSafeAreaInsets();
  return (
    <View style={[cover, { zIndex: 10, justifyContent: 'flex-end' }]}>
      <Pressable aria-label="Close" onPress={onClose} style={[cover, { backgroundColor: 'rgba(0,0,0,0.72)' }]} />
      <View role="dialog" aria-modal aria-label={title} style={{ backgroundColor: C.card, borderTopWidth: 1, borderColor: C.line, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 24, paddingBottom: Math.max(i.bottom + 12, 28), gap: 14 }}>
        <Row><Text style={{ flex: 1, fontFamily: F.serif, fontSize: 22, lineHeight: 29, color: C.text }}>{title}</Text><IconBtn name="close" label="Close menu" bg={C.raised} onPress={onClose} /></Row>{children}
      </View>
    </View>
  );
}
/* Takes its own space at the bottom, so it never covers a button. */
export function Toast({ gap }: { gap: number }) {
  const { toast, say } = useStore();
  if (!toast) return null;
  return (
    <View aria-live="polite" style={{ marginHorizontal: 20, marginTop: 8, marginBottom: gap, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.goldSoft, borderWidth: 1, borderColor: C.goldLine, borderRadius: 16, padding: 14 }}>
      <Icon name="check" color={C.gold} size={20} /><T f={F.s} style={{ flex: 1 }}>{toast}</T><Link onPress={() => say('')}>OK</Link>
    </View>
  );
}
export const useForm = <V extends object>(init: V) => { const [v, set] = useState(init); return [v, (p: Partial<V>) => set((o) => ({ ...o, ...p }))] as const; };
