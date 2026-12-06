-- Jirka Nikkei · Kenji — esquema inicial (PRD §06 y §08)
-- Principios: lectura pública solo de lo publicado; atributos y notas internas en tablas
-- separadas sin acceso anónimo; escritura solo para administradores; sin datos de clientes.

create extension if not exists pgcrypto;

-- ───────────────────────── Roles administrativos ─────────────────────────
create type public.admin_role as enum ('owner', 'editor', 'viewer');

create table public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  role       public.admin_role not null default 'viewer',
  created_at timestamptz not null default now()
);

create or replace function public.admin_role_of(uid uuid)
returns public.admin_role language sql stable security definer set search_path = public as $$
  select role from public.admin_users where user_id = uid
$$;

create or replace function public.is_editor()
returns boolean language sql stable as $$
  select coalesce(public.admin_role_of(auth.uid()) in ('owner', 'editor'), false)
$$;

create or replace function public.is_admin()
returns boolean language sql stable as $$
  select public.admin_role_of(auth.uid()) is not null
$$;

-- ───────────────────────── Catálogo ─────────────────────────
create table public.categories (
  id           text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name         text not null,
  display_name text not null,
  sort_order   int  not null,
  common       jsonb not null default '{}'::jsonb,
  updated_at   timestamptz not null default now()
);

create table public.dishes (
  id           text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id  text not null references public.categories (id),
  name         text not null,
  price_pen    numeric(8,2) not null check (price_pen > 0),
  description  text not null,
  ingredients  text[] not null default '{}',
  -- null = pendiente (no se interpreta como disponible)
  availability boolean,
  is_published boolean not null default false,
  is_new       boolean,
  is_featured  boolean,
  sort_order   int,
  seed_version text,
  updated_at   timestamptz not null default now(),
  updated_by   uuid references auth.users (id)
);
create index dishes_category_idx on public.dishes (category_id);

-- Atributos del recomendador: privados (el navegador recibe solo el DTO proyectado).
create table public.dish_attributes (
  dish_id    text primary key references public.dishes (id) on delete cascade,
  attributes jsonb not null,
  updated_at timestamptz not null default now()
);

-- Notas de revisión internas: nunca públicas, nunca en logs ni analítica.
create table public.dish_private_notes (
  dish_id       text primary key references public.dishes (id) on delete cascade,
  internal_note text,
  updated_at    timestamptz not null default now()
);

create type public.media_kind as enum ('image', 'video');

create table public.media_assets (
  id           uuid primary key default gen_random_uuid(),
  dish_id      text not null references public.dishes (id) on delete cascade,
  kind         public.media_kind not null,
  storage_key  text not null,
  sort_order   int not null default 0,
  is_cover     boolean not null default false,
  alt_text     text not null default '',
  is_published boolean not null default false,
  created_at   timestamptz not null default now()
);
create index media_dish_idx on public.media_assets (dish_id, sort_order);

-- ───────────────────────── Auditoría ─────────────────────────
create table public.audit_log (
  id        bigint generated always as identity primary key,
  actor     uuid references auth.users (id),
  action    text not null,
  entity    text not null,
  entity_id text not null,
  diff      jsonb,
  at        timestamptz not null default now()
);

-- ───────────────────────── Analítica anónima (ANA-01/02) ─────────────────────────
create type public.event_origin as enum ('manual', 'auto');

create table public.analytics_events (
  id          bigint generated always as identity primary key,
  name        text not null check (name in (
    'session_start','category_select','dish_impression','dish_open','favorite_add','favorite_remove',
    'favorites_open','kenji_open','kenji_mode_select','kenji_preference_select','kenji_results_shown',
    'kenji_result_open','media_play')),
  session_id  uuid,                 -- efímero, sin vínculo entre visitas
  dish_id     text,
  category_id text,
  option_code text check (option_code is null or option_code ~ '^[a-z0-9_]{1,32}$'), -- códigos, nunca texto libre
  origin      public.event_origin not null default 'manual',
  at          timestamptz not null default now()
);
create index analytics_name_at_idx on public.analytics_events (name, at);

-- ───────────────────────── updated_at ─────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

create trigger categories_touch before update on public.categories for each row execute function public.touch_updated_at();
create trigger dishes_touch before update on public.dishes for each row execute function public.touch_updated_at();
create trigger attrs_touch before update on public.dish_attributes for each row execute function public.touch_updated_at();
create trigger notes_touch before update on public.dish_private_notes for each row execute function public.touch_updated_at();

-- ───────────────────────── RLS ─────────────────────────
alter table public.admin_users        enable row level security;
alter table public.categories         enable row level security;
alter table public.dishes             enable row level security;
alter table public.dish_attributes    enable row level security;
alter table public.dish_private_notes enable row level security;
alter table public.media_assets       enable row level security;
alter table public.audit_log          enable row level security;
alter table public.analytics_events   enable row level security;

-- Público: categorías y platos publicados; medios publicados.
create policy categories_public_read on public.categories for select using (true);
create policy dishes_public_read on public.dishes for select using (is_published or public.is_admin());
create policy media_public_read on public.media_assets for select using (is_published or public.is_admin());

-- Una política por fila no protege columnas: el rol anónimo solo puede leer columnas públicas.
revoke select on public.dishes from anon;
grant select (id, category_id, name, price_pen, description, ingredients, availability, is_published,
              is_new, is_featured, sort_order) on public.dishes to anon;

-- Escritura y tablas privadas: solo administradores.
create policy categories_admin_write on public.categories for all using (public.is_editor()) with check (public.is_editor());
create policy dishes_admin_write on public.dishes for all using (public.is_editor()) with check (public.is_editor());
create policy media_admin_write on public.media_assets for all using (public.is_editor()) with check (public.is_editor());
create policy attrs_admin on public.dish_attributes for all using (public.is_editor()) with check (public.is_editor());
create policy notes_admin on public.dish_private_notes for all using (public.is_editor()) with check (public.is_editor());
create policy admin_users_read on public.admin_users for select using (public.is_admin());
create policy audit_read on public.audit_log for select using (public.is_admin());
create policy analytics_read on public.analytics_events for select using (public.is_admin());

-- Analítica: el público solo inserta eventos válidos; no puede leerlos.
create policy analytics_insert on public.analytics_events for insert to anon, authenticated with check (true);

revoke all on public.dish_attributes, public.dish_private_notes, public.audit_log, public.admin_users from anon;
