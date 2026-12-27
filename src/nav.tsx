import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { BackHandler, Platform } from 'react-native';

export type Route = { name: 'home' | 'spending' | 'goals' | 'profile' } | { name: 'history'; cat?: string } | { name: 'budgets' | 'bills' | 'income' | 'loans' | 'savings' | 'notes' | 'report' | 'look' | 'alerts' | 'security' | 'backup' } | { name: 'add'; kind: 'out' | 'in' | 'save' | 'take'; goal?: string } | { name: 'budget'; cat: string } | { name: 'budgetEdit'; cat?: string } | { name: 'rec' | 'loan' | 'goal' | 'plan'; id: string } | { name: 'recEdit'; id?: string; kind: 'bill' | 'in' } | { name: 'loanEdit' | 'goalEdit'; id?: string } | { name: 'detail'; id: string } | { name: 'edit'; id: string } | { name: 'settings' };
const TABS = ['home', 'spending', 'goals', 'profile'];
type Nav = { route: Route; go: (r: Route) => void; back: (n?: number) => void };
const Ctx = createContext<Nav>(null as any);
export const useNav = () => useContext(Ctx);
const web = Platform.OS === 'web';

/* Small screen stack. On the web it follows the browser history, so Android's back button works. */
export function NavProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<Route[]>([{ name: 'home' }]);
  const ref = useRef(stack); ref.current = stack;
  const go = useCallback((r: Route) => {
    const s = ref.current, tab = TABS.includes(r.name), next = tab ? (r.name === 'home' ? [r] : [{ name: 'home' } as Route, r]) : [...s, r];
    if (web) {
      const grow = next.length - s.length;
      if (grow > 0) window.history.pushState({ stack: next }, ''); else if (grow === 0) window.history.replaceState({ stack: next }, '');
      else { pending.current = next; window.history.go(grow); }
    }
    setStack(next);
  }, []);
  const pending = useRef<Route[] | null>(null);
  const back = useCallback((n = 1) => { const by = Math.min(n, ref.current.length - 1); if (by < 1) return; if (web) window.history.go(-by); else setStack((s) => s.slice(0, -by)); }, []);
  useEffect(() => {
    if (web) {
      window.history.replaceState({ stack: [{ name: 'home' }] }, '');
      const pop = (e: PopStateEvent) => {
        if (pending.current) { window.history.replaceState({ stack: pending.current }, ''); setStack(pending.current); pending.current = null; return; }
        setStack(e.state?.stack || [{ name: 'home' }]);
      };
      window.addEventListener('popstate', pop);
      return () => window.removeEventListener('popstate', pop);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (ref.current.length < 2) return false; setStack((s) => s.slice(0, -1)); return true; });
    return () => sub.remove();
  }, []);
  return <Ctx.Provider value={{ route: stack[stack.length - 1], go, back }}>{children}</Ctx.Provider>;
}
