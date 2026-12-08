// Edge Function: la llama pg_cron cada 5 min. Envía el push a quien le toque ahora.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3';

webpush.setVapidDetails(
  Deno.env.get('VAPID_SUBJECT')!, // p. ej. mailto:tu@correo
  Deno.env.get('VAPID_PUBLIC_KEY')!,
  Deno.env.get('VAPID_PRIVATE_KEY')!,
);

// SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY los inyecta Supabase solo
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

const TEXT = {
  es: { title: 'Toca repasar inglés', body: 'Tus palabras de hoy te esperan.' },
  en: { title: 'Time to practice English', body: "Today's words are waiting for you." },
} as const;

// Fecha y minutos-del-día en la zona horaria de cada usuario
function localNow(tz: string) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, mins: +p.hour * 60 + +p.minute };
}

Deno.serve(async () => {
  const { data: subs, error } = await db.from('push_subscriptions').select('*');
  if (error) return new Response(error.message, { status: 500 });
  let sent = 0;
  for (const s of subs ?? []) {
    const now = localNow(s.tz);
    // ya pasó su hora hoy y aún no se le avisó hoy
    if (now.mins < s.hour * 60 + s.minute || s.last_sent === now.date) continue;
    // si pasaron >3 h de la hora (cron caído), no avisar tarde
    if (now.mins - (s.hour * 60 + s.minute) > 180) continue;
    const msg = TEXT[s.lang as 'es' | 'en'] ?? TEXT.es;
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify(msg),
        { urgency: 'high', TTL: 3600 },
      );
      await db.from('push_subscriptions').update({ last_sent: now.date }).eq('id', s.id);
      sent++;
    } catch (e: any) {
      // 404/410 = el móvil canceló la suscripción: limpiarla
      if (e.statusCode === 404 || e.statusCode === 410) await db.from('push_subscriptions').delete().eq('id', s.id);
    }
  }
  return new Response(JSON.stringify({ sent }), { headers: { 'Content-Type': 'application/json' } });
});
