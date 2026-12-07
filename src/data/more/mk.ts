// Fila compacta: [tipo, inglés, español, frase, traducción, definición, nivel 1-10]
export type Row = [string, string, string, string, string, string, number];
export const mk = (topic: string, rows: Row[]): string[][] =>
  rows.map((r) => [r[0], r[1], r[2], r[3], r[4], r[5], '', topic, String(r[6])]);
