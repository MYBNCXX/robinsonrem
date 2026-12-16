-- À exécuter après schema.sql et schema-v2.sql
alter table profiles add column if not exists featured boolean default false, add column if not exists category text, add column if not exists city text, add column if not exists whatsapp text;
alter table reviews add column if not exists approved boolean default false;
update reviews set approved=true;
drop policy r on reviews; create policy r on reviews for select using(approved or is_admin());
drop policy add_review on reviews; create policy add_review on reviews for insert with check(approved=false);
alter table bookings add column if not exists slot_date date, add column if not exists slot_time text;
create unique index if not exists one_booking_per_slot on bookings(profile_id,slot_date,slot_time) where status<>'no';
create function taken_slots(pid uuid) returns table(d date,t text) language sql security definer stable set search_path=public as $$ select slot_date,slot_time from bookings where profile_id=pid and status<>'no' and slot_date is not null $$;
