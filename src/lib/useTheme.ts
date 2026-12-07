import { useApp } from './AppContext';
import { dark, light, type Palette } from './theme';

/** Paleta de colores según el tema elegido en ajustes. */
export function useColors(): Palette {
  return useApp().settings.theme === 'dark' ? dark : light;
}
