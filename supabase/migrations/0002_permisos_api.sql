-- Permisos explícitos de tablas para la API de Supabase.
-- Necesario cuando el proyecto se crea sin "Grant API access to new tables automatically".
-- Las políticas RLS de 0001 siguen decidiendo qué filas ve cada rol.
grant usage on schema public to service_role, anon, authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select on public.categories, public.media_assets to anon, authenticated;
grant select (id, category_id, name, price_pen, description, ingredients, availability,
  is_published, is_new, is_featured, sort_order) on public.dishes to anon, authenticated;
grant insert on public.analytics_events to anon, authenticated;
