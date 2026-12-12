-- Stayroo database. Paste this whole file into Supabase: SQL Editor > New query > Run.
-- Safe to run once on a fresh project.

-- ============ Settings ============
-- Commission: 9% standard, 7% for founding hosts for their first 6 months.
-- Founding offer closes 30 Jun 2027 (placeholder date, change below if needed).
create or replace function public.stayroo_cfg(k text) returns numeric
language sql immutable as $$
  select case k
    when 'fee' then 0.09
    when 'founding_fee' then 0.07
    when 'founding_days' then 182
    when 'first_credit' then 50
    when 'ref_credit' then 25
  end
$$;
create or replace function public.founding_close() returns timestamptz
language sql immutable as $$ select timestamptz '2027-06-30 12:00:00+00' $$;

-- ============ Profiles ============
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default 'Stayroo member' check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles are public" on public.profiles for select using (true);
create policy "edit own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data->>'name'), 60), ''), 'Stayroo member'));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ Listings ============
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles on delete cascade default auth.uid(),
  title text not null check (char_length(title) between 3 and 80),
  type text not null check (type in ('Entire home','Apartment','Cabin','Granny flat','Private room','Motel room','Farm stay','Tiny house')),
  city text not null check (char_length(city) between 1 and 60),
  region text not null default '' check (char_length(region) <= 60),
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  price int not null check (price between 10 and 100000),
  cleaning int not null default 0 check (cleaning between 0 and 10000),
  guests int not null default 2 check (guests between 1 and 30),
  bedrooms int not null default 1 check (bedrooms between 0 and 30),
  beds int not null default 1 check (beds between 1 and 40),
  baths numeric(3,1) not null default 1 check (baths between 0 and 20),
  amenities text[] not null default '{}',
  description text not null default '' check (char_length(description) <= 3000),
  photos text[] not null default '{}' check (cardinality(photos) <= 10),
  active boolean not null default true,
  founding_until timestamptz,
  hue int not null default floor(random() * 360),
  created_at timestamptz not null default now()
);
create index listings_host on public.listings (host_id);
alter table public.listings enable row level security;
create policy "see live listings or your own" on public.listings for select using (active or host_id = auth.uid());
create policy "hosts add listings" on public.listings for insert with check (host_id = auth.uid());
create policy "hosts edit own listings" on public.listings for update using (host_id = auth.uid()) with check (host_id = auth.uid());
create policy "hosts delete own listings" on public.listings for delete using (host_id = auth.uid());

-- Founding host period is set by the database, never by the browser.
create or replace function public.listing_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare existing timestamptz; has_any boolean;
begin
  if tg_op = 'INSERT' then
    has_any := exists (select 1 from listings where host_id = new.host_id);
    select max(founding_until) into existing from listings where host_id = new.host_id;
    if has_any then
      new.founding_until := existing;
    elsif now() < founding_close() then
      new.founding_until := now() + make_interval(days => stayroo_cfg('founding_days')::int);
    else
      new.founding_until := null;
    end if;
    new.created_at := now();
    if (select count(*) from listings where host_id = new.host_id) >= 50 then
      raise exception 'Listing limit reached';
    end if;
  else
    new.founding_until := old.founding_until;
    new.host_id := old.host_id;
    new.created_at := old.created_at;
  end if;
  return new;
end $$;
create trigger listings_guard before insert or update on public.listings
  for each row execute function public.listing_guard();

-- ============ Booking requests ============
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.listings on delete set null,
  listing_title text not null,
  host_id uuid not null references public.profiles on delete cascade,
  guest_id uuid not null references public.profiles on delete cascade,
  check_in date not null,
  check_out date not null,
  guests int not null,
  nights int not null,
  nightly int not null,
  cleaning int not null,
  sub int not null,
  first_credit int not null default 0,
  ref_credit int not null default 0,
  total int not null,
  fee numeric(4,3) not null,
  message text not null default '',
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  check (check_out > check_in)
);
create index requests_guest on public.requests (guest_id);
create index requests_host on public.requests (host_id);
create index requests_listing on public.requests (listing_id, status);
alter table public.requests enable row level security;
create policy "guests and hosts see their requests" on public.requests for select
  using (guest_id = auth.uid() or host_id = auth.uid());
-- No insert/update policies: changes go through the functions below.

-- Confirmed dates only (no guest details), so anyone can see what's free.
create or replace function public.booked_dates()
returns table (listing_id uuid, check_in date, check_out date)
language sql stable security definer set search_path = public as $$
  select listing_id, check_in, check_out from requests
  where status = 'accepted' and check_out >= current_date
$$;

-- ============ Wishlists ============
create table public.wishlists (
  user_id uuid not null references public.profiles on delete cascade default auth.uid(),
  listing_id uuid not null references public.listings on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);
alter table public.wishlists enable row level security;
create policy "own wishlist" on public.wishlists for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ============ Referrals ============
create table public.referrals (
  referee uuid primary key references public.profiles on delete cascade,
  referrer uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  check (referee <> referrer)
);
alter table public.referrals enable row level security;
create policy "see own referrals" on public.referrals for select using (referee = auth.uid() or referrer = auth.uid());

-- A new member claims the invite they arrived with. Only works before their first booking or listing.
create or replace function public.claim_referral(code uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null or code is null or code = me then return false; end if;
  if not exists (select 1 from profiles where id = code) then return false; end if;
  if exists (select 1 from referrals where referee = me) then return false; end if;
  if exists (select 1 from requests where guest_id = me) or exists (select 1 from listings where host_id = me) then return false; end if;
  insert into referrals (referee, referrer) values (me, code);
  return true;
end $$;

-- ============ Credits ============
create or replace function public.credits_for(u uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  fu_id uuid; fu_title text; stayed boolean; inv int; got int; earned int; spent int; firstc int;
begin
  select id, listing_title into fu_id, fu_title from requests
    where guest_id = u and first_credit > 0 and status in ('pending','accepted') limit 1;
  stayed := exists (select 1 from requests where guest_id = u and status = 'accepted');
  -- A friend counts once they've sent a booking request or listed a place.
  select count(*) into inv from referrals r where r.referrer = u
    and (exists (select 1 from requests q where q.guest_id = r.referee)
      or exists (select 1 from listings l where l.host_id = r.referee));
  got := case when exists (select 1 from referrals where referee = u) then 1 else 0 end;
  earned := (inv + got) * stayroo_cfg('ref_credit')::int;
  select coalesce(sum(ref_credit), 0) into spent from requests where guest_id = u and status in ('pending','accepted');
  firstc := case when fu_id is null and not stayed then stayroo_cfg('first_credit')::int else 0 end;
  return jsonb_build_object(
    'first', firstc,
    'first_used_title', fu_title,
    'stayed', stayed,
    'invited', inv,
    'got', got = 1,
    'earned', earned,
    'ref', greatest(0, earned - spent)
  );
end $$;

create or replace function public.my_credits() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null then null else credits_for(auth.uid()) end
$$;

-- ============ Send a booking request ============
create or replace function public.request_booking(p_listing uuid, p_in date, p_out date, p_guests int, p_message text)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid(); l listings%rowtype; n int; s int; c jsonb; f int; r int; rid uuid;
begin
  if me is null then raise exception 'Please sign in first'; end if;
  select * into l from listings where id = p_listing and active;
  if not found then raise exception 'This stay is not available'; end if;
  if l.host_id = me then raise exception 'You can''t book your own place'; end if;
  n := p_out - p_in;
  if n < 1 or n > 90 then raise exception 'Pick between 1 and 90 nights'; end if;
  if p_in < (now() at time zone 'Australia/Sydney')::date then raise exception 'Check-in can''t be in the past'; end if;
  if p_guests < 1 or p_guests > l.guests then raise exception 'Too many guests for this place'; end if;
  if exists (select 1 from requests where listing_id = l.id and status = 'accepted'
             and check_in < p_out and p_in < check_out) then
    raise exception 'Those dates overlap a confirmed booking';
  end if;
  if (select count(*) from requests where guest_id = me and status = 'pending') >= 10 then
    raise exception 'You have too many requests waiting. Cancel some first.';
  end if;
  s := l.price * n + l.cleaning;
  c := credits_for(me);
  f := least((c->>'first')::int, s);
  r := least((c->>'ref')::int, s - f);
  insert into requests (listing_id, listing_title, host_id, guest_id, check_in, check_out, guests, nights,
    nightly, cleaning, sub, first_credit, ref_credit, total, fee, message)
  values (l.id, l.title, l.host_id, me, p_in, p_out, p_guests, n, l.price, l.cleaning, s, f, r, s - f - r,
    case when l.founding_until > now() then stayroo_cfg('founding_fee') else stayroo_cfg('fee') end,
    left(coalesce(p_message, ''), 1000))
  returning id into rid;
  return rid;
end $$;

-- ============ Accept / decline / cancel ============
create or replace function public.set_request_status(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); q requests%rowtype;
begin
  select * into q from requests where id = p_id for update;
  if not found then raise exception 'Request not found'; end if;
  if p_status in ('accepted','declined') then
    if q.host_id <> me then raise exception 'Only the host can do that'; end if;
    if q.status <> 'pending' then raise exception 'This request has already been answered'; end if;
    if p_status = 'accepted' and exists (select 1 from requests where listing_id = q.listing_id and status = 'accepted'
         and id <> q.id and check_in < q.check_out and q.check_in < check_out) then
      raise exception 'You already accepted a booking for some of these dates';
    end if;
  elsif p_status = 'cancelled' then
    if q.guest_id <> me then raise exception 'Only the guest can cancel'; end if;
    if q.status not in ('pending','accepted') then raise exception 'This request can''t be cancelled'; end if;
    if q.check_in < (now() at time zone 'Australia/Sydney')::date then raise exception 'This stay has already started'; end if;
  else
    raise exception 'Unknown status';
  end if;
  update requests set status = p_status, updated_at = now() where id = p_id;
  -- Accepting declines other pending requests for the same dates.
  if p_status = 'accepted' then
    update requests set status = 'declined', updated_at = now()
      where listing_id = q.listing_id and status = 'pending' and id <> q.id
        and check_in < q.check_out and q.check_in < check_out;
  end if;
end $$;

revoke all on function public.credits_for(uuid) from public, anon, authenticated;
grant execute on function public.my_credits(), public.request_booking(uuid, date, date, int, text),
  public.set_request_status(uuid, text), public.claim_referral(uuid) to authenticated;
grant execute on function public.booked_dates() to anon, authenticated;

-- ============ Photo storage ============
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-photos', 'listing-photos', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy "upload own photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own photos" on storage.objects for delete to authenticated
  using (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = auth.uid()::text);
