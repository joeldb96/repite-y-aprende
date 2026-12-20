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
import { VIAJES2 } from './more/new_viajes';
import { CASA2 } from './more/new_casa';
import { TRABAJOS2 } from './more/new_trabajos';
import { COMIDA2 } from './more/new_comida';
import { SALUD2 } from './more/new_salud';
import { DATA2 } from './more/new_data';
import { SEGUROS2 } from './more/new_seguros';
import { GENERAL2 } from './more/new_general';
import { PHRASAL3 } from './more/new_phrasal';
import { IDIOMS3 } from './more/new_idioms';
import { PHRASAL4 } from './more/new_phrasal2';
import { IDIOMS4 } from './more/new_idioms2';

export const MORE_THEMES: string[][] = [...VIAJES, ...CASA, ...TRABAJOS, ...COMIDA, ...SALUD, ...DATA, ...SEGUROS, ...PHRASAL2, ...IDIOMS2, ...AVANZADO, ...VIAJES2, ...CASA2, ...TRABAJOS2, ...COMIDA2, ...SALUD2, ...DATA2, ...SEGUROS2, ...GENERAL2, ...PHRASAL3, ...IDIOMS3, ...PHRASAL4, ...IDIOMS4];
