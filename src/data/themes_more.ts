// Ampliación de vocabulario por temas (cada archivo en data/more/). Formato de fila en data/more/mk.ts.
import { VIAJES } from './more/viajes';
import { CASA } from './more/casa';
import { TRABAJOS } from './more/trabajos';
import { COMIDA } from './more/comida';
import { SALUD } from './more/salud';
import { DATA } from './more/data';
import { SEGUROS } from './more/seguros';
import { PHRASAL2 } from './more/phrasal2';
import { IDIOMS2 } from './more/idioms2';
import { AVANZADO } from './more/avanzado';

export const MORE_THEMES: string[][] = [...VIAJES, ...CASA, ...TRABAJOS, ...COMIDA, ...SALUD, ...DATA, ...SEGUROS, ...PHRASAL2, ...IDIOMS2, ...AVANZADO];
