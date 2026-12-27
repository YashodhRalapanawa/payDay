import Svg, { Path } from 'react-native-svg';
import { C } from './theme';

const P = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  spend: 'M5 21V11M12 21V4M19 21v-7',
  plus: 'M12 5v14M5 12h14',
  list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-7 8-7s8 3 8 7',
  back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', close: 'M6 6l12 12M18 6L6 18', check: 'M5 12.5l4.5 4.5L19 7.5',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
  warn: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  del: 'M9 5h12v14H9l-6-7zM12.5 9.5l5 5M17.5 9.5l-5 5',
  in: 'M12 3v13M6 11l6 6 6-6M4 21h16', out: 'M12 16V3M6 8l6-6 6 6M4 21h16',
  cup: 'M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 9h1.5a2.5 2.5 0 0 1 0 5H17M8 2v3M13 2v3',
  cart: 'M3 4h3l2.5 11h9L20 7H7M9.5 20h.01M16.5 20h.01',
  bus: 'M5 17V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11zM5 12h14M8 17v3M16 17v3',
  bag: 'M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2',
  film: 'M3 5h18v14H3zM8 5v14M16 5v14M3 12h18',
  bill: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  heart: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  cal: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
  work: 'M3 8h18v12H3zM9 8V5h6v3M3 13h18',
  gift: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-2-4-6-4-6-1.5C6 7 9 7 12 7zM12 7c2-4 6-4 6-1.5C18 7 15 7 12 7z',
  goal: 'M5 21V4h12l-2.5 4L17 12H5',
  loan: 'M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 6M18 14.5c2.4.8 4 3 4 5.5',
  pie: 'M12 3v9h9a9 9 0 1 1-9-9zM16 3.5A9 9 0 0 1 20.5 8H16z',
  jar: 'M7 3h10v4H7zM6 7h12c1 1 2 2 2 4v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-7c0-2 1-3 2-4zM8 14h8',
  report: 'M4 4v16h16M8 14l4-4 3 3 5-6', bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', phone: 'M7 2h10v20H7zM11 18h2', trip: 'M2 20l7-13 4 7 2-3 7 9z', book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  lock: 'M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', eyeOff: 'M4 4l16 16M9 5.5C16 3.5 22 12 22 12s-1 2-3 4M6 7.5C3.5 9.5 2 12 2 12s4 7 10 7c1.5 0 3-.5 4-1',
  minus: 'M5 12h14', share: 'M12 16V3M7 8l5-5 5 5M5 13v8h14v-8',
} as const;
export type IconName = keyof typeof P;

export function Icon({ name, color = C.text, size = 22, width = 2 }: { name: IconName; color?: string; size?: number; width?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path d={P[name]} stroke={color} strokeWidth={name === 'more' ? 3.2 : width} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
