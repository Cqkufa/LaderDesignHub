-- Lader Design Hub · esquema de base de datos
-- Pegar completo en Supabase → SQL Editor → Run. Se puede volver a correr sin romper nada.

-- ─────────────────────────────────────────────
-- Equipo y acceso
-- ─────────────────────────────────────────────

-- El hub es público: cualquiera con el link lo ve sin entrar.
-- Solo el panel de administración pide email y contraseña, y solo para emails invitados.
drop function if exists public.dominio_permitido();

create table if not exists public.perfiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null unique,
  nombre text,
  rol text not null default 'lector' check (rol in ('admin', 'editor', 'lector')),
  creado timestamptz not null default now()
);

-- Emails que pueden entrar al panel de administración, con su rol
create table if not exists public.invitaciones (
  email text primary key,
  rol text not null default 'lector' check (rol in ('admin', 'editor', 'lector')),
  creado timestamptz not null default now()
);

create or replace function public.mi_rol() returns text
language sql stable security definer set search_path = public as $$
  select rol from perfiles where id = auth.uid()
$$;

create or replace function public.es_miembro() returns boolean
language sql stable as $$ select public.mi_rol() is not null $$;

create or replace function public.es_editor() returns boolean
language sql stable as $$ select coalesce(public.mi_rol() in ('admin', 'editor'), false) $$;

create or replace function public.es_admin() returns boolean
language sql stable as $$ select coalesce(public.mi_rol() = 'admin', false) $$;

-- Lo usa la pantalla de ingreso al panel, antes de crear la cuenta.
create or replace function public.puede_ingresar(correo text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from invitaciones where email = lower(correo))
      or exists (select 1 from perfiles where email = lower(correo))
$$;
grant execute on function public.puede_ingresar(text) to anon, authenticated;

-- Al crearse un usuario: si su email está invitado, se le crea el perfil con ese rol.
-- Cualquier otra cuenta queda sin permisos.
create or replace function public.alta_usuario() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  rol_inv text;
begin
  select rol into rol_inv from invitaciones where email = lower(new.email);
  if rol_inv is not null then
    insert into perfiles (id, email, rol) values (new.id, lower(new.email), rol_inv)
    on conflict (id) do update set rol = excluded.rol;
  end if;
  return new;
end $$;

drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario after insert on auth.users
  for each row execute function public.alta_usuario();

-- ─────────────────────────────────────────────
-- Contenido
-- ─────────────────────────────────────────────

create table if not exists public.marcas (
  id text primary key,                       -- slug: "dermo-studio"
  nombre text not null,
  iniciales text,
  sector text not null default '',
  estado text not null default 'Activa' check (estado in ('Activa', 'Onboarding', 'En pausa')),
  desde text,
  responsable text,
  descripcion text not null default '',
  colores text[] not null default array['#5B10E8', '#E51E9B', '#C9E265'],
  logo_url text,
  banner_url text,
  -- { tipo: 'pdf' | 'identidad', titulo, etiqueta, formato, version, actualizado, url, cta, incluye: [] }
  manual jsonb,
  orden int not null default 0,
  actualizado timestamptz not null default now()
);

-- Carpetas de Drive, editables de Canva, Dropbox, etc.
create table if not exists public.marca_links (
  id uuid primary key default gen_random_uuid(),
  marca_id text not null references public.marcas on delete cascade on update cascade,
  tipo text not null default 'otros' check (tipo in ('identidad', 'fotos', 'comercial', 'graficos', 'templates', 'crudos', 'otros')),
  titulo text not null,
  detalle text not null default '',
  origen text not null default 'Drive',
  url text not null,
  contenido text[] not null default '{}',
  orden int not null default 0
);

create table if not exists public.marca_ia (
  id uuid primary key default gen_random_uuid(),
  marca_id text not null references public.marcas on delete cascade on update cascade,
  recurso_id text,
  nombre text not null,
  uso text not null default '',
  detalle text not null default '',
  url text,
  orden int not null default 0
);

create table if not exists public.marca_referencias (
  id uuid primary key default gen_random_uuid(),
  marca_id text not null references public.marcas on delete cascade on update cascade,
  titulo text not null,
  tipo text not null default 'Moodboard' check (tipo in ('Moodboard', 'Aprobada', 'Campaña', 'Estilo')),
  url text not null,
  imagen_url text,
  orden int not null default 0
);

create table if not exists public.marca_piezas (
  id uuid primary key default gen_random_uuid(),
  marca_id text not null references public.marcas on delete cascade on update cascade,
  titulo text not null,
  canal text not null default 'Orgánico' check (canal in ('Orgánico', 'Pauta')),
  formato text not null default 'Feed' check (formato in ('Feed', 'Historia', 'Reel', '1:1', 'Story', 'Video')),
  fecha text,
  url text not null,
  imagen_url text,
  orden int not null default 0
);

create table if not exists public.recursos (
  id text primary key,
  nombre text not null,
  cat_label text not null default '',
  cats text[] not null default '{}',
  bg text,
  url text not null default '',
  logo_url text,
  descripcion text not null default '',
  tags text[] not null default '{}',
  usos text[] not null default '{}',
  ideal text[] not null default '{}',
  prompts text[] not null default '{}',
  tutos text[] not null default '{}',
  orden int not null default 0
);

create table if not exists public.prompts (
  id text primary key,
  nombre text not null,
  tool text not null default '',
  recurso_id text,
  tipo text not null default 'Estilo',
  bg text,
  bg_antes text,
  descripcion text not null default '',
  tags text[] not null default '{}',
  prompt text not null default '',
  negative text not null default '',
  config jsonb not null default '[]',        -- [{ k, v }]
  tutos text[] not null default '{}',
  orden int not null default 0
);
alter table public.prompts add column if not exists imagen_antes text, add column if not exists video_despues text;

create table if not exists public.tutoriales (
  id text primary key,
  titulo text not null,
  corto text not null default '',
  tool text not null default '',
  recurso_id text,
  dur text not null default '',
  nivel text not null default 'Básico' check (nivel in ('Básico', 'Intermedio', 'Avanzado')),
  tipo text not null default 'Diseño',
  bg text,
  video_url text,
  descripcion text not null default '',
  pasos jsonb not null default '[]',         -- [{ t, d }]
  tip text not null default '',
  errores text[] not null default '{}',
  prompt_id text,
  orden int not null default 0
);

create table if not exists public.workflows (
  id text primary key,
  nombre text not null,
  tiempo text not null default '',
  salida text not null default '',
  descripcion text not null default '',
  steps jsonb not null default '[]',         -- [{ label, nota, rec }]
  prompts text[] not null default '{}',
  tutos text[] not null default '{}',
  orden int not null default 0
);

-- ─────────────────────────────────────────────
-- Permisos (RLS): cualquiera lee, editores y admins escriben
-- ─────────────────────────────────────────────

do $$
declare t text;
begin
  foreach t in array array['marcas', 'marca_links', 'marca_ia', 'marca_referencias', 'marca_piezas', 'recursos', 'prompts', 'tutoriales', 'workflows'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists leer on public.%I', t);
    execute format('drop policy if exists escribir on public.%I', t);
    execute format('create policy leer on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy escribir on public.%I for all to authenticated using (public.es_editor()) with check (public.es_editor())', t);
  end loop;
end $$;

alter table public.perfiles enable row level security;
drop policy if exists leer on public.perfiles;
drop policy if exists admin on public.perfiles;
create policy leer on public.perfiles for select to authenticated using (id = auth.uid() or public.es_admin());
create policy admin on public.perfiles for all to authenticated using (public.es_admin()) with check (public.es_admin());

alter table public.invitaciones enable row level security;
drop policy if exists admin on public.invitaciones;
create policy admin on public.invitaciones for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- ─────────────────────────────────────────────
-- Archivos (logos, banners, manuales en PDF)
-- ─────────────────────────────────────────────

insert into storage.buckets (id, name, public)
values ('archivos', 'archivos', true)
on conflict (id) do nothing;

drop policy if exists "editores suben" on storage.objects;
drop policy if exists "editores modifican" on storage.objects;
drop policy if exists "editores borran" on storage.objects;
create policy "editores suben" on storage.objects for insert to authenticated
  with check (bucket_id = 'archivos' and public.es_editor());
create policy "editores modifican" on storage.objects for update to authenticated
  using (bucket_id = 'archivos' and public.es_editor());
create policy "editores borran" on storage.objects for delete to authenticated
  using (bucket_id = 'archivos' and public.es_editor());

-- ─────────────────────────────────────────────
-- Calendarios de contenido (uno por cliente y mes), con sus piezas.
-- Se comparten con el cliente por un link propio: /calendario/<id>
-- ─────────────────────────────────────────────

create table if not exists public.calendarios (
  id uuid primary key default gen_random_uuid(),
  marca_id text not null references public.marcas on delete cascade on update cascade,
  anio int not null,
  mes int not null check (mes between 1 and 12),
  titulo text,
  nota text,                                   -- mensaje opcional para el cliente
  publicado boolean not null default true,
  vista text not null default 'fila',          -- diseño de la presentación: fila | instagram
  creado timestamptz not null default now()
);
alter table public.calendarios add column if not exists vista text not null default 'fila';

create table if not exists public.calendario_piezas (
  id uuid primary key default gen_random_uuid(),
  calendario_id uuid not null references public.calendarios on delete cascade,
  tipo text not null default 'carrusel' check (tipo in ('carrusel', 'reel', 'historia', 'post')),
  titulo text not null default '',
  copy text not null default '',
  fecha text,
  imagenes text[] not null default '{}',       -- placas en orden (en reels: portada y fotogramas)
  video_url text,
  orden int not null default 0
);

do $$
declare t text;
begin
  foreach t in array array['calendarios', 'calendario_piezas'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists leer on public.%I', t);
    execute format('drop policy if exists escribir on public.%I', t);
    execute format('create policy leer on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy escribir on public.%I for all to authenticated using (public.es_editor()) with check (public.es_editor())', t);
  end loop;
end $$;
-- Comentarios del cliente sobre las piezas del calendario (sin login).
create table if not exists public.calendario_comentarios (
  id uuid primary key default gen_random_uuid(),
  calendario_id uuid not null references public.calendarios on delete cascade,
  pieza_id uuid not null references public.calendario_piezas on delete cascade,
  placa int,                                   -- número de placa que estaba mirando (1, 2, ...)
  nombre text not null check (char_length(nombre) between 1 and 60),
  texto text not null check (char_length(texto) between 1 and 2000),
  resuelto boolean not null default false,
  creado timestamptz not null default now()
);
create index if not exists calendario_comentarios_cal on public.calendario_comentarios (calendario_id, creado);
alter table public.calendario_comentarios enable row level security;
drop policy if exists "comentarios leer" on public.calendario_comentarios;
create policy "comentarios leer" on public.calendario_comentarios for select using (true);
drop policy if exists "comentarios editar" on public.calendario_comentarios;
create policy "comentarios editar" on public.calendario_comentarios for all using (public.es_editor()) with check (public.es_editor());
-- Comentarios internos de la CM (el cliente no los ve) y link privado de edición por calendario.
alter table public.calendario_comentarios add column if not exists rol text not null default 'cliente';
alter table public.calendario_comentarios drop constraint if exists calendario_comentarios_rol;
alter table public.calendario_comentarios add constraint calendario_comentarios_rol check (rol in ('cliente', 'cm'));
drop policy if exists "comentarios leer" on public.calendario_comentarios;
create policy "comentarios leer" on public.calendario_comentarios for select using (rol = 'cliente' or public.es_editor());

create table if not exists public.calendario_accesos (
  calendario_id uuid primary key references public.calendarios on delete cascade,
  token uuid not null default gen_random_uuid(),
  creado timestamptz not null default now()
);
alter table public.calendario_accesos enable row level security;
drop policy if exists "accesos equipo" on public.calendario_accesos;
create policy "accesos equipo" on public.calendario_accesos for all using (public.es_editor()) with check (public.es_editor());
