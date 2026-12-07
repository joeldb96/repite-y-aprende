import type { Kind, Lang } from './types';

type Entry = { es: string; en: string };

const D = {
  // Tabs
  tab_home: { es: 'Inicio', en: 'Home' },
  tab_practice: { es: 'Practicar', en: 'Practice' },
  tab_progress: { es: 'Progreso', en: 'Progress' },

  // Tipos de palabra
  kind_w: { es: 'Vocabulario', en: 'Vocabulary' },
  kind_p: { es: 'Phrasal verb', en: 'Phrasal verb' },
  kind_i: { es: 'Idiom', en: 'Idiom' },

  // Botones generales
  btn_start: { es: 'Empezar', en: 'Start' },
  btn_continue: { es: 'Continuar', en: 'Continue' },
  btn_finish: { es: 'Terminar', en: 'Finish' },
  btn_check: { es: 'Comprobar', en: 'Check' },
  btn_exit: { es: 'Salir', en: 'Exit' },
  btn_again: { es: 'Otra ronda', en: 'Another round' },
  btn_keep: { es: 'Seguir practicando', en: 'Keep practicing' },
  btn_restore: { es: 'Restaurar', en: 'Restore' },

  // Inicio
  home_sub: { es: 'Tu tanda de hoy', en: "Today's batch" },
  home_title: { es: 'Sesión diaria', en: 'Daily session' },
  home_done_title: { es: '¡Sesión de hoy completada!', en: "Today's session complete!" },
  home_text: {
    es: '{n} palabras entre vocabulario, phrasal verbs e idioms.',
    en: '{n} words across vocabulary, phrasal verbs and idioms.',
  },
  home_done_text: {
    es: 'Buen trabajo. Mañana te espera otra tanda.',
    en: 'Great job. Another batch awaits tomorrow.',
  },
  home_count: { es: '{done} de {total}', en: '{done} of {total}' },

  // Practicar
  pr_title: { es: 'Practicar', en: 'Practice' },
  pr_sub: { es: 'Elige qué quieres practicar. Sin límite.', en: 'Choose what to practice. No limit.' },
  pr_size: { es: 'Palabras por ronda', en: 'Words per round' },
  pr_note: {
    es: 'Cada palabra sale una vez al día: las que ya has visto hoy no se repiten hasta mañana.',
    en: "Each word appears once a day: words you've already seen today won't repeat until tomorrow.",
  },
  pr_empty: {
    es: 'Hoy ya has visto todas las palabras de este modo. ¡Vuelve mañana!',
    en: "You've already seen every word in this mode today. Come back tomorrow!",
  },
  pr_info: { es: '{due} por repasar · {fresh} nuevas', en: '{due} to review · {fresh} new' },
  mode_w: { es: 'Vocabulario', en: 'Vocabulary' },
  mode_p: { es: 'Phrasal verbs', en: 'Phrasal verbs' },
  mode_i: { es: 'Idioms', en: 'Idioms' },
  mode_mix: { es: 'Mix', en: 'Mix' },

  // Sesión
  ask_es_en: { es: '¿Cómo se dice en inglés?', en: 'How do you say it in English?' },
  ask_en_es: { es: '¿Qué significa en español?', en: 'What does it mean in Spanish?' },
  ph_en: { es: 'Escribe en inglés…', en: 'Type in English…' },
  ph_es: { es: 'Escribe en español…', en: 'Type in Spanish…' },
  fb_good: { es: '¡Correcto!', en: 'Correct!' },
  fb_bad: { es: 'Incorrecto. La respuesta correcta es:', en: 'Incorrect. The correct answer is:' },
  fb_spelling: { es: 'Casi perfecto: revisa la ortografía.', en: 'Almost perfect: check your spelling.' },
  fb_days: { es: 'Volverá a salir dentro de {n} días.', en: 'It will come back in {n} days.' },
  hide_word: { es: 'No mostrar más esta palabra', en: "Don't show this word again" },
  word_hidden: { es: 'Palabra oculta · deshacer', en: 'Word hidden · undo' },
  end_title: { es: '¡Sesión completada!', en: 'Session complete!' },
  end_empty: { es: 'Nada pendiente', en: 'Nothing pending' },
  end_hits: { es: 'Aciertos: {hits} de {total}', en: 'Correct: {hits} of {total}' },

  // Progreso
  pg_title: { es: 'Progreso', en: 'Progress' },
  pg_seen: { es: 'Vistas', en: 'Seen' },
  pg_mastered: { es: 'Dominadas', en: 'Mastered' },
  pg_due: { es: 'Por repasar', en: 'To review' },
  pg_hidden: { es: 'Ocultas', en: 'Hidden' },
  pg_help_title: { es: '¿Cómo funciona?', en: 'How does it work?' },
  pg_help_1: {
    es: 'Cada acierto sube la palabra un nivel y la aleja en el tiempo: la vuelves a ver a los 4, 7, 14 y 30 días. Un fallo la devuelve al nivel inicial y vuelve a los 2 días.',
    en: 'Each correct answer moves the word up a level and spaces it out: you see it again after 4, 7, 14 and 30 days. A mistake sends it back to the first level and it returns after 2 days.',
  },
  pg_help_2: {
    es: 'Dominada: 3 aciertos seguidos (repaso a 14 días o más).',
    en: 'Mastered: 3 correct answers in a row (review every 14 days or more).',
  },
  pg_help_3: {
    es: 'Por repasar: palabras cuya fecha de repaso ya ha llegado. Una palabra que acabas de fallar no cuenta hasta que pasen sus 2 días.',
    en: "To review: words whose review date has arrived. A word you just got wrong doesn't count until its 2 days have passed.",
  },
  pg_help_4: {
    es: 'Ocultas: las que marcaste con «No mostrar más esta palabra». No vuelven a salir.',
    en: 'Hidden: words you marked with “Don’t show this word again”. They never come back.',
  },
  pg_by_type: { es: 'Por tipo', en: 'By type' },
  pg_hidden_list: { es: 'Palabras ocultas', en: 'Hidden words' },

  // Ajustes
  set_title: { es: 'Ajustes', en: 'Settings' },
  set_theme: { es: 'Color de fondo', en: 'Background color' },
  theme_light: { es: 'Claro (blanco)', en: 'Light (white)' },
  theme_dark: { es: 'Oscuro (negro)', en: 'Dark (black)' },
  set_lang: { es: 'Idioma de la app', en: 'App language' },
  set_lang_note: {
    es: 'Afecta a instrucciones, botones y menús. Las palabras y frases de estudio no cambian.',
    en: 'Affects instructions, buttons and menus. Study words and sentences stay the same.',
  },
  set_test: { es: 'Herramientas de prueba', en: 'Testing tools' },
  set_day: { es: 'Día simulado: {day} (+{n})', en: 'Simulated day: {day} (+{n})' },
  set_advance: { es: 'Avanzar 1 día', en: 'Advance 1 day' },
  set_reset: { es: 'Resetear todo el progreso', en: 'Reset all progress' },
  reset_title: { es: 'Resetear', en: 'Reset' },
  reset_msg: { es: '¿Borrar todo el progreso?', en: 'Delete all progress?' },
  cancel: { es: 'Cancelar', en: 'Cancel' },
  delete: { es: 'Borrar', en: 'Delete' },

  // Nuevos ejercicios y respuestas
  ask_def_en: { es: 'Adivina la palabra por su definición', en: 'Guess the word from its definition' },
  ask_cloze: { es: 'Completa la frase', en: 'Complete the sentence' },
  fb_form: { es: 'Bien. En la frase aparece como «{form}».', en: 'Good. In the sentence it appears as “{form}”.' },
  btn_valid: { es: 'Mi respuesta era correcta', en: 'My answer was correct' },
  fb_valid_saved: {
    es: 'Anotado: la próxima vez esta respuesta contará como válida.',
    en: 'Noted: next time this answer will count as valid.',
  },
  btn_listen: { es: 'Escuchar', en: 'Listen' },
  btn_listen_sentence: { es: 'Frase', en: 'Sentence' },

  // Racha y XP
  st_streak: { es: 'Racha', en: 'Streak' },
  st_level: { es: 'Nivel', en: 'Level' },
  end_xp: { es: '+{n} XP', en: '+{n} XP' },
  end_streak: { es: '¡Racha de {n} días!', en: '{n}-day streak!' },
  pg_level: { es: 'Nivel {n}', en: 'Level {n}' },
  pg_xp: { es: '{a} / {b} XP', en: '{a} / {b} XP' },
  pg_best: { es: 'Mejor racha: {n} días', en: 'Best streak: {n} days' },
  pg_last14: { es: 'Últimos 14 días', en: 'Last 14 days' },
  pg_hard: { es: 'Palabras más difíciles', en: 'Hardest words' },
  pg_hard_fails: { es: '{n} fallos', en: '{n} mistakes' },

  // Recordatorio
  notif_title: { es: 'Toca repasar inglés', en: 'Time to practice English' },
  notif_body: { es: 'Tus palabras de hoy te esperan.', en: "Today's words are waiting for you." },
  set_reminder: { es: 'Recordatorio diario', en: 'Daily reminder' },
  set_reminder_on: { es: 'Avisarme cada día', en: 'Remind me every day' },
  set_time: { es: 'Hora del aviso', en: 'Reminder time' },
  rem_ok: { es: 'Próximo aviso programado a las {time}.', en: 'Reminders scheduled for {time}.' },
  rem_done: {
    es: 'Hoy ya has completado la sesión: el próximo aviso será mañana a las {time}.',
    en: "You've already finished today's session: the next reminder is tomorrow at {time}.",
  },
  rem_denied: {
    es: 'Permiso de notificaciones denegado: actívalo en los ajustes del móvil.',
    en: 'Notification permission denied: enable it in your phone settings.',
  },
  rem_error: { es: 'No se pudo programar el aviso.', en: 'The reminder could not be scheduled.' },
  btn_test_notif: { es: 'Probar aviso en 10 segundos', en: 'Test a reminder in 10 seconds' },
  test_sent: { es: 'Aviso de prueba programado.', en: 'Test reminder scheduled.' },
  test_denied: { es: 'No hay permiso para notificaciones.', en: 'No notification permission.' },

  // Copia de seguridad
  set_backup: { es: 'Copia de seguridad', en: 'Backup' },
  set_backup_note: {
    es: 'Exporta tu progreso para guardarlo o pasarlo a otro móvil o a la app instalada. Para restaurar, pega aquí el texto de la copia.',
    en: 'Export your progress to keep it safe or move it to another phone or to the installed app. To restore, paste the backup text here.',
  },
  btn_export: { es: 'Exportar progreso', en: 'Export progress' },
  ph_import: { es: 'Pega aquí tu copia de seguridad…', en: 'Paste your backup here…' },
  btn_import: { es: 'Importar copia', en: 'Import backup' },
  import_title: { es: 'Importar copia', en: 'Import backup' },
  import_confirm: {
    es: 'Esto reemplazará tu progreso actual. ¿Continuar?',
    en: 'This will replace your current progress. Continue?',
  },
  import_ok: { es: 'Copia importada correctamente.', en: 'Backup imported successfully.' },
  import_bad: { es: 'La copia no es válida.', en: 'The backup is not valid.' },
  set_topic: { es: 'Tema', en: 'Topic' },
  set_daily: { es: 'Palabras al día', en: 'Words per day' },
  set_daily_note: {
    es: 'Se aplica a la sesión de hoy si aún no la has empezado.',
    en: "Applies to today's session if you haven't started it yet.",
  },
  set_vibration: { es: 'Vibración al responder', en: 'Vibration on answer' },

  // Interruptores
  yes: { es: 'Sí', en: 'Yes' },
  no: { es: 'No', en: 'No' },
  close: { es: 'Cerrar', en: 'Close' },

  // Dificultad
  set_difficulty: { es: 'Dificultad', en: 'Difficulty' },
  set_difficulty_note: {
    es: 'Se usan palabras de nivel parecido al elegido (±1). Equivale al nivel CEFR indicado.',
    en: 'Words close to the chosen level (±1) are used. Matches the CEFR level shown.',
  },
  diff_value: { es: 'Nivel {n} · {cefr}', en: 'Level {n} · {cefr}' },
  set_level_test: { es: 'Descubrir mi nivel (prueba)', en: 'Find my level (test)' },

  // Prueba de nivel
  pt_title: { es: 'Prueba de nivel', en: 'Level test' },
  pt_intro: {
    es: '15 preguntas de dificultad creciente: lees una definición en inglés y eliges la palabra. Al final verás tu nivel.',
    en: '15 questions of rising difficulty: read an English definition and pick the word. You will see your level at the end.',
  },
  pt_start: { es: 'Empezar prueba', en: 'Start test' },
  pt_q: { es: 'Pregunta {n} de {total}', en: 'Question {n} of {total}' },
  pt_ask: { es: '¿Qué palabra encaja con esta definición?', en: 'Which word matches this definition?' },
  pt_result: { es: 'Tu nivel estimado', en: 'Your estimated level' },
  pt_score: { es: 'Aciertos: {hits} de {total}', en: 'Correct: {hits} of {total}' },
  pt_apply: { es: 'Usar este nivel', en: 'Use this level' },
  pt_applied: { es: 'Nivel aplicado ✓', en: 'Level applied ✓' },
  pt_retry: { es: 'Repetir prueba', en: 'Retake test' },
  pt_current: { es: 'Nivel actual: {n} · {cefr}', en: 'Current level: {n} · {cefr}' },
  pt_few: { es: 'No hay suficientes palabras con definición para la prueba.', en: 'Not enough words with definitions for the test.' },

  // Practicar (avisos)
  pr_missing_both: {
    es: 'Marca un tema y cuántas palabras por ronda para empezar.',
    en: 'Pick a topic and how many words per round to start.',
  },
  pr_missing_topic: { es: 'Marca un tema para empezar.', en: 'Pick a topic to start.' },
  pr_missing_size: { es: 'Marca cuántas palabras por ronda quieres.', en: 'Pick how many words per round.' },

  // Progreso (detalles)
  pg_btn_help: { es: 'Ayuda', en: 'Help' },
  pg_btn_cal: { es: 'Racha', en: 'Streak' },
  pg_btn_hard: { es: 'Difíciles', en: 'Hardest' },
  pg_btn_hidden: { es: 'Ocultas', en: 'Hidden' },
  pg_none: { es: 'Aún no hay nada que mostrar.', en: 'Nothing to show yet.' },
  pg_test_sub: { es: 'Descubre tu nivel de inglés (1-10)', en: 'Find your English level (1-10)' },
  pg_level_now: { es: 'Dificultad: {n} · {cefr}', en: 'Difficulty: {n} · {cefr}' },

  // Fin de sesión
  end_msg_great: { es: '¡Impecable!', en: 'Flawless!' },
  end_msg_good: { es: '¡Muy bien!', en: 'Well done!' },
  end_msg_keep: { es: 'Cada ronda suma', en: 'Every round counts' },
  end_accuracy: { es: '{n}% de aciertos', en: '{n}% correct' },
  end_label_hits: { es: 'Aciertos', en: 'Correct' },
  end_label_xp: { es: 'XP', en: 'XP' },
  end_label_streak: { es: 'Racha', en: 'Streak' },
} satisfies Record<string, Entry>;

export type Key = keyof typeof D;

export const KIND_KEY: Record<Kind, Key> = { w: 'kind_w', p: 'kind_p', i: 'kind_i' };

/**
 * Devuelve el texto en el idioma elegido. En modo "both" une español e inglés
 * ("Comprobar / Check"), o los apila en dos líneas si stacked = true.
 */
export function translate(
  lang: Lang,
  key: Key,
  vars?: Record<string, string | number>,
  stacked = false
): string {
  const e: Entry = D[key];
  let out =
    lang === 'es' ? e.es : lang === 'en' ? e.en : e.es === e.en ? e.es : `${e.es}${stacked ? '\n' : ' / '}${e.en}`;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v));
  return out;
}
