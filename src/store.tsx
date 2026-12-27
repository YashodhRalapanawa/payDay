import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { Data, EMPTY, iso } from './money';

const KEY = 'payday/data';
type Store = { data: Data; ready: boolean; today: string; saveError: boolean; loadError: boolean; change: (fn: (d: Data) => Data) => void; toast: string; say: (t: string) => void };
const Ctx = createContext<Store>(null as any);
export const useStore = () => useContext(Ctx);
/* True for half a second after a change is saved. Buttons ignore presses then, so a double press cannot save twice or hit the next screen. */
let savedAt = 0;
export const justSaved = () => Math.abs(Date.now() - savedAt) < 500;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(EMPTY), [ready, setReady] = useState(false), [today, setToday] = useState(iso(new Date()));
  const [saveError, setSaveError] = useState(false), [loadError, setLoadError] = useState(false), [toast, setToast] = useState('');
  const ref = useRef(data), queue = useRef<Promise<unknown>>(Promise.resolve());

  const take = useCallback((d: Data) => { ref.current = d; setData(d); }, []);
  const load = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (!d || !Array.isArray(d.tx)) throw new Error('unreadable');
        take({ ...EMPTY, ...d, v: 2 });
      }
    } catch {
      setLoadError(true);
      /* Keep the unreadable copy, in case it can be repaired later. */
      try { const raw = await AsyncStorage.getItem(KEY); if (raw) await AsyncStorage.setItem(KEY + '-broken', raw); } catch {}
    }
    setReady(true);
  }, [take]);

  useEffect(() => {
    load();
    if (Platform.OS === 'web') (navigator as any).storage?.persist?.().catch?.(() => {});
    const tick = () => setToday(iso(new Date()));
    const sub = AppState.addEventListener('change', tick), t = setInterval(tick, 30000);
    /* Another tab changed the data: use it, so an old tab cannot overwrite newer entries. */
    const other = (e: StorageEvent) => { if (e.key === KEY) load(); };
    if (Platform.OS === 'web') window.addEventListener('storage', other);
    return () => { sub.remove(); clearInterval(t); if (Platform.OS === 'web') window.removeEventListener('storage', other); };
  }, [load]);

  const change = useCallback((fn: (d: Data) => Data) => {
    savedAt = Date.now();
    const next = fn(ref.current);
    take(next); setLoadError(false);
    queue.current = queue.current.then(() => AsyncStorage.setItem(KEY, JSON.stringify(next))).then(() => setSaveError(false), () => setSaveError(true));
  }, [take]);

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const say = useCallback((t: string) => { setToast(t); clearTimeout(timer.current); if (t) timer.current = setTimeout(() => setToast(''), 3500); }, []);
  return <Ctx.Provider value={{ data, ready, today, saveError, loadError, change, toast, say }}>{children}</Ctx.Provider>;
}
