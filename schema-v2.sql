-- À exécuter après schema.sql
alter table profiles add column if not exists available boolean default true;
create table bookings(id uuid primary key default gen_random_uuid(),profile_id uuid references profiles on delete set null,profile_name text,duration text,amount int,nom text,email text,tel text,ticket text,ticket_price int,code text,status text default 'pending',created_at timestamptz default now());
alter table bookings enable row level security;
create policy ins on bookings for insert with check(status='pending');
create policy adm on bookings for all using(is_admin()) with check(is_admin());
