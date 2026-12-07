import { StyleSheet, Text } from 'react-native';
import { elev } from '../lib/theme';
import { useColors } from '../lib/useTheme';
import { PressScale } from './Anim';

type Props = {
  label: string;
  onPress: () => void;
  color?: string;
  shadow?: string; // (sin uso: se mantiene por compatibilidad)
  disabled?: boolean;
  outline?: boolean;
  small?: boolean; // versión compacta, para acciones secundarias
};

/** Texto blanco sobre fondos oscuros y casi negro sobre fondos claros (contraste suficiente). */
function textOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return '#fff';
  const n = parseInt(m[1], 16);
  const lin = (v: number) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.3 ? '#0B1220' : '#fff';
}

/** Botón redondeado con sombra suave y pequeña animación al pulsar */
export function Button({ label, onPress, color, disabled, outline, small }: Props) {
  const c = useColors();
  const bg = color ?? c.blue;
  return (
    <PressScale
      onPress={onPress}
      disabled={disabled}
      style={[
        s.base,
        small && s.baseSmall,
        outline
          ? { backgroundColor: c.card, borderWidth: 1.5, borderColor: c.border }
          : [{ backgroundColor: bg }, elev(c, 1), { shadowColor: bg, shadowOpacity: c.isDark ? 0.35 : 0.3 }],
        disabled && { opacity: 0.4 },
      ]}
    >
      <Text style={[s.text, small && s.textSmall, { color: outline ? c.text : textOn(bg) }]}>{label}</Text>
    </PressScale>
  );
}

const s = StyleSheet.create({
  base: { borderRadius: 16, paddingVertical: 16, paddingHorizontal: 14, alignItems: 'center' },
  baseSmall: { paddingVertical: 11, borderRadius: 14 },
  text: { fontSize: 16, fontWeight: '800', letterSpacing: 0.3, textAlign: 'center' },
  textSmall: { fontSize: 14, fontWeight: '700' },
});
