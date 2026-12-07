import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useApp } from '../lib/AppContext';
import { elev, type Palette } from '../lib/theme';
import { useColors } from '../lib/useTheme';
import { PressScale } from './Anim';

type Props = { title: string; subtitle?: string; titleColor?: string; emoji?: string };

export function Header({ title, subtitle, titleColor, emoji }: Props) {
  const c = useColors();
  const s = useMemo(() => makeStyles(c), [c]);
  const { openSettings } = useApp();
  return (
    <View style={s.row}>
      {emoji ? (
        <View style={s.badge}>
          <Text style={s.badgeText}>{emoji}</Text>
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={[s.title, { color: titleColor ?? c.text }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={s.sub} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <PressScale onPress={openSettings} hitSlop={10} style={s.gear} accessibilityLabel="Settings">
        <Text style={s.gearText}>⚙️</Text>
      </PressScale>
    </View>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 12 },
    badge: { width: 44, height: 44, borderRadius: 14, backgroundColor: c.blueLight, alignItems: 'center', justifyContent: 'center' },
    badgeText: { fontSize: 22 },
    title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.4 },
    sub: { fontSize: 14, color: c.gray, fontWeight: '600', marginTop: 1 },
    gear: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: c.card,
      alignItems: 'center',
      justifyContent: 'center',
      ...elev(c, 1),
    },
    gearText: { fontSize: 19 },
  });
