const DARK = {
  bg: '#0B0B0C', card: '#161617', raised: '#232325', line: '#2E2E31', border: '#5A5753',
  text: '#F4F1EA', mute: '#A8A39A', gold: '#D4B27A', onGold: '#1E1608', goldSoft: '#2B2416', goldLine: '#6B5632', dash: '#5A5040', dim: '#4A4234',
  warn: '#C77B5A', warnText: '#DE9474', warnSoft: '#3A2620', onWarn: '#1F0E06',
  violet: '#A68BFF', violetCard: '#1A1630', violetLine: '#2E2752', blue: '#6FB7FF', pink: '#F28DB2', green: '#7FC8A9', grey: '#8E8A83', steel: '#9DB0CC', onSteel: '#10151E', steelSoft: '#1B212B',
};
const LIGHT: typeof DARK = {
  bg: '#F6F5F3', card: '#FFFFFF', raised: '#ECE9E3', line: '#E2DFD9', border: '#8A857B',
  text: '#1A1815', mute: '#655F56', gold: '#86652A', onGold: '#FFFFFF', goldSoft: '#F4EBD9', goldLine: '#D9C08F', dash: '#B9A57C', dim: '#D8CDB8',
  warn: '#B4572F', warnText: '#A2441F', warnSoft: '#F8E3D9', onWarn: '#FFFFFF',
  violet: '#6B4FD8', violetCard: '#EAE5FB', violetLine: '#D2C8F5', blue: '#2673BF', pink: '#BF4678', green: '#2F8562', grey: '#7C776E', steel: '#4F6A8E', onSteel: '#FFFFFF', steelSoft: '#E4EAF2',
};
/* C is changed in place, so read colours while drawing, never when a file loads. */
export const C = { ...DARK };
export type Tone = 'gold' | 'blue' | 'violet' | 'pink' | 'green' | 'grey' | 'steel' | 'warn';
export type Theme = 'dark' | 'light' | 'phone';
export const applyTheme = (light: boolean) => { Object.assign(C, light ? LIGHT : DARK); };
export const F = { m: 'Manrope500', s: 'Manrope600', b: 'Manrope700', x: 'Manrope800', serif: 'Playfair700', serifX: 'Playfair800' };
