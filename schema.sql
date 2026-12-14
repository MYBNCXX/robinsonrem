-- Remplace TON_EMAIL, puis crée ce compte dans Authentication > Users
create table profiles(id uuid primary key default gen_random_uuid(),name text not null,info text,photo text,photos text[] default '{}',created_at timestamptz default now());
create table durations(id uuid primary key default gen_random_uuid(),name text not null,price int not null);
create table tickets(id uuid primary key default gen_random_uuid(),name text not null,price int not null);
create table reviews(id uuid primary key default gen_random_uuid(),profile_id uuid references profiles on delete cascade,author text check(length(author)<=50),rating int check(rating between 1 and 5),body text check(length(body)<=600),created_at timestamptz default now());
create function is_admin() returns boolean language sql stable as $$ select coalesce(auth.jwt()->>'email','')='TON_EMAIL' $$;
do $$ declare t text; begin foreach t in array array['profiles','durations','tickets','reviews'] loop
 execute format('alter table %I enable row level security',t);
 execute format('create policy r on %I for select using(true)',t);
 execute format('create policy a on %I for all using(is_admin()) with check(is_admin())',t);
end loop; end $$;
create policy add_review on reviews for insert with check(true);
insert into storage.buckets(id,name,public) values('photos','photos',true);
create policy up on storage.objects for insert with check(bucket_id='photos' and is_admin());
