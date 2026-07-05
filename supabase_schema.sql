-- SCHEMA Fase 2 — Auth + Multi-tenant
-- Ejecutar en SQL Editor de Supabase

-- 1. Vincular restaurants con auth.users
alter table restaurants add column if not exists user_id uuid references auth.users(id) unique;
alter table restaurants add column if not exists direccion text;
alter table restaurants add column if not exists onboarding_complete boolean default false;

-- 2. RLS: asegurar que cada restaurante ve solo sus datos
alter table restaurants enable row level security;
alter table mesas enable row level security;
alter table reservas enable row level security;

-- Política para restaurants: el usuario solo ve su propio restaurante
drop policy if exists "restaurants_owner" on restaurants;
create policy "restaurants_owner" on restaurants
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Política para mesas: solo mesas del restaurante del usuario
drop policy if exists "mesas_owner" on mesas;
create policy "mesas_owner" on mesas
  for all using (
    restaurant_id in (select id from restaurants where user_id = auth.uid())
  ) with check (
    restaurant_id in (select id from restaurants where user_id = auth.uid())
  );

-- Política para reservas: solo reservas del restaurante del usuario
drop policy if exists "reservas_owner" on reservas;
create policy "reservas_owner" on reservas
  for all using (
    restaurant_id in (select id from restaurants where user_id = auth.uid())
  ) with check (
    restaurant_id in (select id from restaurants where user_id = auth.uid())
  );

-- 3. Trigger: al crear usuario, crear registro en restaurants (opcional - se hace desde frontend)
-- create or replace function handle_new_user()
-- returns trigger as $$
-- begin
--   insert into public.restaurants (user_id, nombre, email)
--   values (new.id, new.raw_user_meta_data->>'nombre', new.email);
--   return new;
-- end;
-- $$ language plpgsql security definer;
-- 
-- drop trigger if exists on_auth_user_created on auth.users;
-- create trigger on_auth_user_created
--   after insert on auth.users
--   for each row execute function handle_new_user();
