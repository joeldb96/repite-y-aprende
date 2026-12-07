import type { ViewStyle } from 'react-native';

export type Palette = {
  isDark: boolean;
  bg: string; card: string; bgSoft: string; text: string; gray: string; muted: string; border: string;
  green: string; greenDark: string; greenLight: string; goodText: string;
  red: string; redDark: string; redLight: string; badText: string;
  blue: string; blueDark: string; blueLight: string;
  orange: string; purple: string; warn: string;
  shadow: string;
};

export const light: Palette = {
  isDark: false,
  bg: '#F4F5FA', card: '#FFFFFF', bgSoft: '#E9EBF4', text: '#1E2330', gray: '#7D8499', muted: '#586079', border: '#E1E4EE',
  green: '#2DB87A', greenDark: '#1E9460', greenLight: '#DDF5EA', goodText: '#16794D',
  red: '#E5484D', redDark: '#C23439', redLight: '#FDE7E8', badText: '#C23439',
  blue: '#4F6BED', blueDark: '#3A52C9', blueLight: '#E7ECFF',
  orange: '#F59E0B', purple: '#8B5CF6', warn: '#8A5A00',
  shadow: '#1B2559',
};

export const dark: Palette = {
  isDark: true,
  bg: '#0F1419', card: '#19212A', bgSoft: '#222C37', text: '#E8EDF2', gray: '#8E9BA8', muted: '#A9B4BF', border: '#2C3744',
  green: '#34C98A', greenDark: '#2AA974', greenLight: '#163A2C', goodText: '#5EE0A8',
  red: '#FF6B6B', redDark: '#E05252', redLight: '#40242A', badText: '#FF9494',
  blue: '#5B73F2', blueDark: '#A3B3FF', blueLight: '#222B50',
  orange: '#FBBF24', purple: '#A78BFA', warn: '#FFC800',
  shadow: '#000000',
};

/** Color de cada tipo de palabra */
export const kindColor = (c: Palette) => ({ w: c.blue, p: c.orange, i: c.purple });

/** Sombra suave para tarjetas (1 = sutil, 2 = elevada) */
export const elev = (c: Palette, level: 1 | 2 = 1): ViewStyle => ({
  shadowColor: c.shadow,
  shadowOffset: { width: 0, height: level === 2 ? 8 : 3 },
  shadowOpacity: c.isDark ? 0.4 : level === 2 ? 0.14 : 0.08,
  shadowRadius: level === 2 ? 16 : 8,
  elevation: level === 2 ? 6 : 2,
});
