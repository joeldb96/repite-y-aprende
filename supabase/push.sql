-- Tabla de suscripciones push: una fila por dispositivo/navegador.
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,   -- dirección del servicio push de Google que identifica este móvil
  p256dh text not null,            -- clave pública del navegador (cifra el mensaje)
  auth text not null,              -- secreto de la suscripción
  hour int not null default 21,
  minute int not null default 30,
  tz text not null default 'Europe/Madrid',
  lang text not null default 'es',
  last_sent date,                  -- día local del último aviso (evita duplicados)
  created_at timestamptz not null default now()
);

-- RLS: cada usuario solo ve y toca sus propias filas
alter table public.push_subscriptions enable row level security;
create policy "own select" on public.push_subscriptions for select using (auth.uid() = user_id);
create policy "own insert" on public.push_subscriptions for insert with check (auth.uid() = user_id);
create policy "own update" on public.push_subscriptions for update using (auth.uid() = user_id);
create policy "own delete" on public.push_subscriptions for delete using (auth.uid() = user_id);
