import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import type { RunDay } from './money';
import { C } from './theme';

let shown = false;
/* The run to payday: a bar for each day's spending, today, the days left, then payday. It grows once, when the app opens. */
export function Run({ days, perDay, label, height: full = 76, always }: { days: RunDay[]; perDay: number; label: string; height?: number; always?: boolean }) {
  const grow = useRef(new Animated.Value(shown && !always ? 1 : 0)).current;
  useEffect(() => {
    if (shown && !always) return;
    shown = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((calm) => { if (calm) grow.setValue(1); else Animated.timing(grow, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); });
  }, []);
  /* No need for tall empty space before the first expense. */
  const height = days.some((d) => d.total) ? full : 16;
  /* One very expensive day must not flatten the others. */
  const top = Math.max(1, Math.min(Math.max(...days.map((d) => d.total)), perDay * 3 || Infinity));
  return (
    <View role="img" aria-label={label} style={{ flexDirection: 'row', alignItems: 'flex-end', height }}>
      {days.map((d) => {
        const h = Math.max(d.st === 'today' ? 12 : 5, Math.min(1, d.total / top) * height);
        return (
          <View key={d.date} style={{ flex: 1, alignItems: 'center' }}>
            {d.st === 'next' ? <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: C.heroLine }} />
              : <Animated.View style={{ width: '62%', maxWidth: 9, borderRadius: 4, height: grow.interpolate({ inputRange: [0, 1], outputRange: [5, h] }), backgroundColor: d.st === 'today' ? C.sun : perDay && d.total > perDay ? C.heroWarn : C.heroBar }} />}
          </View>
        );
      })}
      <View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 3, borderColor: C.sun, marginLeft: 3, marginBottom: -4 }} />
    </View>
  );
}
