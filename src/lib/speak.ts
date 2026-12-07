/**
 * Lectura en voz alta con expo-speech. Si el módulo no está instalado, la app funciona igual.
 * Elige una voz inglesa real (en-US/en-GB) para que no deletree las palabras.
 */
type Voice = { identifier: string; language: string; quality?: string; name?: string };
type SpeechMod = {
  stop: () => void;
  speak: (t: string, o?: object) => void;
  getAvailableVoicesAsync?: () => Promise<Voice[]>;
};
let Speech: SpeechMod | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Speech = require('expo-speech');
} catch {
  Speech = null;
}

let voice: Voice | null | undefined; // undefined = aún sin buscar

async function pickVoice(): Promise<Voice | null> {
  if (voice !== undefined) return voice;
  try {
    const all = (await Speech?.getAvailableVoicesAsync?.()) ?? [];
    const en = all.filter((v) => /^en[-_](US|GB)/i.test(v.language) && !/network-required|notInstalled/i.test(v.identifier));
    const score = (v: Voice) =>
      (v.quality === 'Enhanced' || /enhanced|premium|high/i.test(`${v.quality}${v.identifier}`) ? 4 : 0) +
      (/en[-_]US/i.test(v.language) ? 2 : 0) +
      (/local|x-.*-local/i.test(v.identifier) ? 1 : 0);
    voice = en.sort((a, b) => score(b) - score(a))[0] ?? null;
  } catch {
    voice = null;
  }
  return voice;
}

/** Limpia el texto para que se lea como frase normal: sin paréntesis, barras ni abreviaturas. */
function clean(text: string) {
  return text
    .replace(/\(([^)]*)\)/g, ', $1,')
    .replace(/\bsth\b\.?/gi, 'something')
    .replace(/\bsb\b\.?/gi, 'somebody')
    .replace(/\//g, ' or ')
    .replace(/[…]/g, '...')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function speak(text: string) {
  if (!Speech) {
    console.log('[speak] expo-speech no está instalado: ejecuta "npx expo install expo-speech"');
    return;
  }
  try {
    Speech.stop();
    const v = await pickVoice();
    Speech.speak(clean(text), {
      language: v?.language?.replace('_', '-') ?? 'en-US',
      ...(v ? { voice: v.identifier } : {}),
      rate: 0.88,
      pitch: 1.0,
    });
  } catch (e) {
    console.warn('[speak] no se pudo reproducir', e);
  }
}
