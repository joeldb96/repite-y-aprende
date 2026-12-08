export type Kind = 'w' | 'p' | 'i'; // vocabulario | phrasal verb | idiom
export type Mode = Kind | 'mix';

export type Item = {
  id: string;
  kind: Kind;
  en: string;
  es: string;
  level: number;    // dificultad 1-10 (1-2 A1, 3 A2, 4-5 B1, 6-7 B2, 8-9 C1, 10 C2)
  topic: string;    // tema (general, viajes, casa...)
  ex: string;       // frase de ejemplo en inglés (sin llaves)
  exEs?: string;    // traducción de la frase al español
  defEn?: string;   // definición breve en inglés
  /** Datos para el ejercicio de completar la frase (si se ha podido localizar el término en la frase) */
  cloze?: { form: string; blank: string };
};

export type Progress = {
  box: number;      // nivel de dominio (índice en STEPS)
  due: string;      // día (YYYY-MM-DD) en que toca repasar
  lastSeen: string;
  seen: number;
  wrong: number;
};

export type Daily = { day: string; ids: string[]; done: string[]; completed?: boolean; topic?: string; count?: number; level?: number };
export type DailyLog = { day: string; ids: string[] };
export type Streak = { count: number; last: string | null; best: number };

export type AppState = {
  version: number;
  progress: Record<string, Progress>;
  daily: Daily | null;                 // sesión diaria de hoy
  dailyLog: DailyLog[];                // historial reciente de sesiones diarias
  hidden: string[];                    // palabras que el usuario ya sabe y no quiere ver más
  xp: number;                          // puntos de experiencia
  streak: Streak;                      // racha de días completando la sesión diaria
  doneDays: string[];                  // días en que se completó la sesión diaria
  aliases: Record<string, string[]>;   // respuestas que el usuario marcó como válidas, por palabra
};

// ---------- Ajustes de la app ----------
export type Lang = 'both' | 'es' | 'en'; // español + inglés | solo español | solo inglés
export type ThemeName = 'light' | 'dark';
export type ReminderSettings = { enabled: boolean; hour: number; minute: number };
export type Settings = {
  theme: ThemeName;
  lang: Lang;
  reminder: ReminderSettings;
  topic: string;       // 'all' o id de tema
  dailyCount: number;  // palabras por sesión diaria
  vibration: boolean;
  tutorialSeen?: boolean; // ya vio el tutorial inicial
  difficulty: number;  // 1-10 (equiparado a CEFR), por defecto 5
};
