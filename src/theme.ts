/* Violet carries the app, on soft greys. No green. (The tone called `green` is brown: the name stays because saved goals use it.) Marigold (`sun`) means only today, payday and the Add button. Coral (`warn`) means only over, late or delete. */
const DARK = {
  bg: '#12101C', card: '#1D1A2B', raised: '#2D2940', line: '#2F2B43', border: '#827C99',
  text: '#F3F1FA', mute: '#ADA8C2', brand: '#C6B2FF', onBrand: '#26105E', brandSoft: '#37295F', brandLine: '#5F4B9A', dim: '#5F4B9A',
  hero: '#4A2A9E', onHero: '#FFFFFF', heroMute: '#DCD1F7', heroBar: '#C2AEF5', heroLine: '#8B72D0', heroWarn: '#FFB3A3', sun: '#FFB81C', onSun: '#2B1D00',
  warn: '#FF8A73', warnText: '#FF9C88', warnSoft: '#47231C', onWarn: '#3A0B02',
  blue: '#7DBBFF', violet: '#B9A2FF', pink: '#FF9BC4', green: '#DDB08A', cyan: '#74CDE8', orchid: '#E5A3F2', gold: '#FFC145', grey: '#A0A6B8', steel: '#A9BBD6', onSteel: '#0F1A2B', steelSoft: '#222C40',
};
const LIGHT: typeof DARK = {
  bg: '#F5F4F8', card: '#FFFFFF', raised: '#E9E7F0', line: '#E5E3EC', border: '#827D94',
  text: '#19152B', mute: '#5B566E', brand: '#5B2FC0', onBrand: '#FFFFFF', brandSoft: '#ECE5FB', brandLine: '#C2AEEF', dim: '#C9B9F0',
  hero: '#3F1F8F', onHero: '#FFFFFF', heroMute: '#D6CAF5', heroBar: '#B8A2F0', heroLine: '#7C62C4', heroWarn: '#FFB3A3', sun: '#FFB81C', onSun: '#2B1D00',
  warn: '#C93A26', warnText: '#B32D1B', warnSoft: '#FBE4DF', onWarn: '#FFFFFF',
  blue: '#1F6FC2', violet: '#6C4BD1', pink: '#C03A7A', green: '#8A5A2B', cyan: '#0A769C', orchid: '#9A37AC', gold: '#946200', grey: '#62697C', steel: '#456A8C', onSteel: '#FFFFFF', steelSoft: '#E1EAF2',
};
/* C is changed in place, so read colours while drawing, never when a file loads. */
export const C = { ...DARK };
export type Tone = 'gold' | 'blue' | 'violet' | 'pink' | 'green' | 'cyan' | 'orchid' | 'grey' | 'steel' | 'warn';
export type Theme = 'dark' | 'light' | 'phone';
export const applyTheme = (light: boolean) => { Object.assign(C, light ? LIGHT : DARK); };
/* A see-through version of a colour, for icon backgrounds. */
export const soft = (hex: string) => hex + '26';
export const F = { m: 'Manrope500', s: 'Manrope600', b: 'Manrope700', x: 'Manrope800' };
