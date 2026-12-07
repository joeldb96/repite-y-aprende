import { useEffect, useMemo, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { elev, type Palette } from '../lib/theme';
import { useColors } from '../lib/useTheme';
import { useT } from '../lib/useT';

type Props = { label: string; value: boolean; onChange: (v: boolean) => void };

const W = 96;
const H = 46;
const KNOB = 36;

/**
 * Interruptor grande con estado visible (Sí / No): toda la fila es pulsable
 * y el control tiene contraste alto en claro y oscuro.
 */
export default function Toggle({ label, value, onChange }: Props) {
  const c = useColors();
  const s = useMemo(() => makeStyles(c), [c]);
  const { t } = useT();
  const x = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(x, { toValue: value ? 1 : 0, friction: 7, tension: 140, useNativeDriver: true }).start();
  }, [value, x]);

  const onBg = c.isDark ? '#34C98A' : '#16794D';
  const onText = c.isDark ? '#0B1A12' : '#FFFFFF';

  return (
    <Pressable
      onPress={() => onChange(!value)}
      style={({ pressed }) => [s.row, pressed && { opacity: 0.85 }]}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
    >
      <Text style={s.label}>{label}</Text>
      <View
        style={[
          s.track,
          value ? { backgroundColor: onBg, borderColor: onBg } : { backgroundColor: c.bgSoft, borderColor: c.gray },
        ]}
      >
        <Text
          style={[
            s.state,
            value ? { left: 12, color: onText } : { right: 12, color: c.muted },
          ]}
        >
          {value ? t('yes') : t('no')}
        </Text>
        <Animated.View
          style={[
            s.knob,
            { backgroundColor: value ? '#fff' : c.gray, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [3, W - KNOB - 7] }) }] },
          ]}
        />
      </View>
    </Pressable>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      minHeight: 68,
      borderRadius: 18,
      backgroundColor: c.card,
      paddingVertical: 10,
      paddingHorizontal: 16,
      ...elev(c, 1),
    },
    label: { flex: 1, fontSize: 17, fontWeight: '700', color: c.text },
    track: { width: W, height: H, borderRadius: H / 2, borderWidth: 2, justifyContent: 'center' },
    state: { position: 'absolute', fontSize: 15, fontWeight: '800' },
    knob: { width: KNOB, height: KNOB, borderRadius: KNOB / 2, ...{ shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 3 } },
  });
