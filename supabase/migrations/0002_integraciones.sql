-- Guarda el permiso (refresh token) de Google Calendar que Nicanor da desde /admin.
-- Ejecutar una vez en el SQL Editor del proyecto de Supabase, antes de pulsar
-- "Conectar Google Calendar". Sin esta tabla la conexión termina en "error".

create table if not exists public.integraciones (
  clave text primary key,
  valor text not null,
  updated_at timestamptz not null default now()
);

-- Sin políticas: solo el servidor (clave secreta de Supabase) puede leer y escribir.
alter table public.integraciones enable row level security;
