import { Vibration } from 'react-native';

/** Vibración corta al acertar y un patrón doble al fallar. */
export function buzz(kind: 'ok' | 'bad' | 'tap', enabled: boolean) {
  if (!enabled) return;
  try {
    if (kind === 'ok') Vibration.vibrate(35);
    else if (kind === 'tap') Vibration.vibrate(15);
    else Vibration.vibrate([0, 60, 70, 60]);
  } catch {
    /* sin vibración disponible */
  }
}
