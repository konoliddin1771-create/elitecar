-- ELITE DRIVE — Supabase PostgreSQL Schema & RLS
create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  phone text,
  city text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_roles (
  user_id uuid references auth.users on delete cascade primary key,
  role text not null default 'admin' check (role in ('admin', 'moderator')),
  granted_at timestamptz not null default now()
);

create table if not exists public.vehicles (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  brand text not null,
  model text not null,
  year integer not null,
  price numeric not null,
  rental_daily_price numeric not null,
  rental_available boolean not null default true,
  mileage integer not null default 0,
  fuel_type text not null,
  transmission text not null,
  horsepower integer not null default 500,
  acceleration text not null default '3.2s',
  top_speed text not null default '305 km/h',
  drivetrain text not null default 'AWD',
  exterior_color text not null default 'Obsidian Black',
  interior_color text not null default 'Gold Leather',
  location text not null default 'Dubai Marina',
  category text not null default 'Featured',
  featured boolean not null default false,
  exclusive_offer boolean not null default false,
  likes_count integer not null default 0,
  images text[] not null default '{}',
  description text not null default '',
  seller_name text not null default 'ELITE DRIVE Concierge',
  seller_phone text not null default '+971 4 000 0000',
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  vehicle_id uuid references public.vehicles on delete cascade not null,
  created_at timestamptz not null default now(),
  unique(user_id, vehicle_id)
);

create table if not exists public.likes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  vehicle_id uuid references public.vehicles on delete cascade not null,
  created_at timestamptz not null default now(),
  unique(user_id, vehicle_id)
);

create table if not exists public.comparisons (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  vehicle_id uuid references public.vehicles on delete cascade not null,
  created_at timestamptz not null default now(),
  unique(user_id, vehicle_id)
);

create table if not exists public.rentals (
  id uuid default uuid_generate_v4() primary key,
  vehicle_id uuid references public.vehicles on delete cascade not null,
  daily_rate numeric not null,
  weekly_discount numeric not null default 0.10,
  monthly_discount numeric not null default 0.22,
  pickup_locations text[] not null default '{"Downtown Showroom","Airport VIP Terminal","Marina Hub"}'
);

create table if not exists public.rental_bookings (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  vehicle_id uuid references public.vehicles on delete cascade not null,
  pickup_location text not null,
  pickup_date date not null,
  return_date date not null,
  plan_type text not null default 'daily',
  addons text[] not null default '{}',
  total_cost numeric not null,
  status text not null default 'confirmed' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  vehicle_id uuid references public.vehicles on delete cascade not null,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now(),
  unique(user_id, vehicle_id)
);

create table if not exists public.notifications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  type text not null,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.admin_roles enable row level security;
alter table public.vehicles enable row level security;
alter table public.favorites enable row level security;
alter table public.likes enable row level security;
alter table public.comparisons enable row level security;
alter table public.rentals enable row level security;
alter table public.rental_bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;

create or replace function public.is_admin(uid uuid)
returns boolean as $$
  select exists (select 1 from public.admin_roles where user_id = uid);
$$ language sql security definer stable;

-- Profiles
create policy "Read own or admin profile" on public.profiles for select using (auth.uid() = id or public.is_admin(auth.uid()));
create policy "Update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Vehicles & Rentals public read, admin write
create policy "Public vehicles read" on public.vehicles for select using (true);
create policy "Admin vehicles insert" on public.vehicles for insert with check (public.is_admin(auth.uid()));
create policy "Admin vehicles update" on public.vehicles for update using (public.is_admin(auth.uid()));
create policy "Admin vehicles delete" on public.vehicles for delete using (public.is_admin(auth.uid()));

create policy "Public rentals read" on public.rentals for select using (true);
create policy "Admin rentals write" on public.rentals for all using (public.is_admin(auth.uid()));

-- Favorites, Likes, Comparisons, Notifications, Bookings, Reviews
create policy "Own favorites" on public.favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Public likes read" on public.likes for select using (true);
create policy "Own likes write" on public.likes for insert with check (auth.uid() = user_id);
create policy "Own likes delete" on public.likes for delete using (auth.uid() = user_id);
create policy "Own comparisons" on public.comparisons for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own bookings read" on public.rental_bookings for select using (auth.uid() = user_id or public.is_admin(auth.uid()));
create policy "Own bookings insert" on public.rental_bookings for insert with check (auth.uid() = user_id);
create policy "Admin bookings update" on public.rental_bookings for update using (auth.uid() = user_id or public.is_admin(auth.uid()));
create policy "Public reviews read" on public.reviews for select using (true);
create policy "Own reviews insert" on public.reviews for insert with check (auth.uid() = user_id);
create policy "Own notifications" on public.notifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Auto profile trigger
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

insert into storage.buckets (id, name, public)
values ('vehicle-images', 'vehicle-images', true)
on conflict (id) do nothing;
