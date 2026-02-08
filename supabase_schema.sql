-- EasyCanteen Supabase schema
-- Run in Supabase SQL editor. Adjust roles/policies as needed.

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- Tables

-- Users table to store role information
create table if not exists users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null check (role in ('student', 'chef', 'admin')),
  created_at timestamptz not null default now(),
  last_sign_in timestamptz
);

create table if not exists menus (
  id uuid primary key default gen_random_uuid(),
  chef_id uuid not null references users(id) on delete cascade,
  date date not null,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists menu_items (
  id uuid primary key default gen_random_uuid(),
  menu_id uuid not null references menus(id) on delete cascade,
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  created_at timestamptz not null default now()
);

create table if not exists preorders (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references users(id) on delete cascade,
  menu_id uuid not null references menus(id) on delete cascade,
  menu_date date not null,
  items jsonb not null,
  pickup_time timestamptz,
  notes text,
  status text not null check (status in ('draft','pending','submitted','rejected','fulfilled')),
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_users_role on users(role);
create index if not exists idx_users_email on users(email);
create index if not exists idx_menus_date on menus(date);
create index if not exists idx_menus_chef on menus(chef_id);
create index if not exists idx_preorders_student on preorders(student_id);
create index if not exists idx_preorders_menu on preorders(menu_id);

-- Trigger function to create user record on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, role, last_sign_in)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'student'),
    new.last_sign_in_at
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to automatically create user record
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Row Level Security
alter table users enable row level security;
alter table menus enable row level security;
alter table menu_items enable row level security;
alter table preorders enable row level security;

-- Helper: get role from users table
create or replace function get_user_role(user_id uuid) returns text as $$
  select role from public.users where id = user_id;
$$ language sql stable security definer;

-- Helper: get current user role
create or replace function current_user_role() returns text as $$
  select role from public.users where id = auth.uid();
$$ language sql stable security definer;

-- Policies: users
create policy "users can read own profile" on users
  for select using (auth.uid() = id);

create policy "admins can read all users" on users
  for select using (current_user_role() = 'admin');

create policy "admins can update user roles" on users
  for update using (current_user_role() = 'admin');

-- Policies: menus
create policy "chefs can manage own menus" on menus
  for all using (current_user_role() in ('chef','admin') and (chef_id = auth.uid() or current_user_role() = 'admin'))
  with check (current_user_role() in ('chef','admin'));

create policy "everyone can view published menus" on menus
  for select using (published = true);

-- Policies: menu_items
create policy "chefs can manage menu items" on menu_items
  for all using (
    current_user_role() in ('chef','admin') and 
    (exists (select 1 from menus where menus.id = menu_items.menu_id and (menus.chef_id = auth.uid() or current_user_role() = 'admin')))
  )
  with check (
    current_user_role() in ('chef','admin')
  );

create policy "students can read menu items" on menu_items
  for select using (true);

-- Policies: preorders
create policy "students insert own preorder" on preorders
  for insert with check (current_user_role() = 'student' and auth.uid() = student_id);

create policy "students read own preorders" on preorders
  for select using (current_user_role() = 'student' and auth.uid() = student_id);

create policy "admins view all preorders" on preorders
  for select using (current_user_role() = 'admin');

create policy "admins manage preorders" on preorders
  for all using (current_user_role() = 'admin') with check (current_user_role() = 'admin');

-- Suggested seed (optional)
-- insert into menus (chef_id, date, published) values 
--   ((select id from users where role = 'chef' limit 1), current_date, true);
-- insert into menu_items (menu_id, name, description, price) values
--   ((select id from menus limit 1), 'Pasta Primavera', 'Veggie pasta bowl', 8.50),
--   ((select id from menus limit 1), 'Grilled Chicken', 'Served with rice', 9.25);
