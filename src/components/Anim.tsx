import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

/** Aparece desplazándose un poco hacia arriba y con fundido (entrada escalonada con `delay`). */
export function FadeIn({
  children,
  delay = 0,
  style,
  from = 14,
}: {
  children: ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
  from?: number;
}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 380, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [v, delay]);
  return (
    <Animated.View
      style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }]}
    >
      {children}
    </Animated.View>
  );
}

/** Entra "rebotando" (para emojis y números de celebración). */
export function Pop({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, delay, friction: 4, tension: 90, useNativeDriver: true }).start();
  }, [v, delay]);
  return <Animated.View style={[style, { opacity: v, transform: [{ scale: v }] }]}>{children}</Animated.View>;
}

/** Pressable que se encoge ligeramente al pulsarlo. */
export function PressScale({
  children,
  style,
  outerStyle,
  ...rest
}: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; outerStyle?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(1)).current;
  const to = (n: number) => Animated.spring(v, { toValue: n, friction: 6, tension: 220, useNativeDriver: true }).start();
  return (
    <Pressable {...rest} style={outerStyle} onPressIn={(e) => { to(0.96); rest.onPressIn?.(e); }} onPressOut={(e) => { to(1); rest.onPressOut?.(e); }}>
      <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children as ReactNode}</Animated.View>
    </Pressable>
  );
}

/** Sacudida horizontal breve (para resaltar un control que falta). Cambia `trigger` para activarla. */
export function Shake({ children, trigger, style }: { children: ReactNode; trigger: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!trigger) return;
    v.setValue(0);
    Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(v, { toValue: -1, duration: 90, useNativeDriver: true }),
      Animated.timing(v, { toValue: 1, duration: 90, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  }, [trigger, v]);
  return <Animated.View style={[style, { transform: [{ translateX: v.interpolate({ inputRange: [-1, 1], outputRange: [-7, 7] }) }] }]}>{children}</Animated.View>;
}

/** Lluvia de confeti (decorativa, sin interacción). */
export function Confetti({ colors, count = 26 }: { colors: string[]; count?: number }) {
  const { width, height } = Dimensions.get('window');
  const pieces = useRef(
    Array.from({ length: count }, (_, i) => ({
      v: new Animated.Value(0),
      x: Math.random() * width,
      delay: Math.random() * 900,
      dur: 2200 + Math.random() * 1800,
      size: 7 + Math.random() * 7,
      round: Math.random() > 0.5,
      sway: (Math.random() - 0.5) * 80,
      color: colors[i % colors.length],
    }))
  ).current;
  useEffect(() => {
    pieces.forEach((p) =>
      Animated.timing(p.v, { toValue: 1, duration: p.dur, delay: p.delay, easing: Easing.in(Easing.quad), useNativeDriver: true }).start()
    );
  }, [pieces]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: p.x,
            top: -20,
            width: p.size,
            height: p.round ? p.size : p.size * 1.6,
            borderRadius: p.round ? p.size / 2 : 2,
            backgroundColor: p.color,
            opacity: p.v.interpolate({ inputRange: [0, 0.05, 0.85, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateY: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, height * 0.9] }) },
              { translateX: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, p.sway] }) },
              { rotate: p.v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.sway * 6}deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

/** Número que sube desde 0 hasta `to`. */
export function CountUp({ to, delay = 0, style, suffix = '' }: { to: number; delay?: number; style?: StyleProp<TextStyle>; suffix?: string }) {
  const v = useRef(new Animated.Value(0)).current;
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = v.addListener(({ value }) => setN(Math.round(value)));
    Animated.timing(v, { toValue: to, duration: 900, delay, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => v.removeListener(id);
  }, [v, to, delay]);
  return <Text style={style}>{n}{suffix}</Text>;
}

/** Barra de progreso que crece suavemente. */
export function GrowBar({ pct, color, track, height = 10 }: { pct: number; color: string; track: string; height?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: Math.max(0, Math.min(1, pct)), duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [v, pct]);
  return (
    <Animated.View style={{ height, borderRadius: height / 2, backgroundColor: track, overflow: 'hidden' }}>
      <Animated.View
        style={{ height, borderRadius: height / 2, backgroundColor: color, width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }}
      />
    </Animated.View>
  );
}
