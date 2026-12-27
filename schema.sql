create table public.profiles(
 id uuid primary key references auth.users on delete cascade,
 username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
 name text not null default '' check (length(name)<=60),
 bio text not null default '' check (length(bio)<=300),
 country text not null default '' check (length(country)<=60),
 city text not null default '' check (length(city)<=60),
 genres text not null default '' check (length(genres)<=200),
 goal int not null default 12 check (goal between 1 and 1000),
 is_public boolean not null default false);
create table public.books(
 id bigint generated always as identity primary key,
 work_key text not null unique check (length(work_key)<=300),
 title text not null check (length(title) between 1 and 300),
 author text not null default '' check (length(author)<=200),
 cover_id bigint, pages int check (pages between 1 and 20000));
create table public.shelves(
 user_id uuid not null default auth.uid() references public.profiles on delete cascade,
 book_id bigint not null references public.books,
 status text not null default 'quiero' check (status in ('quiero','leyendo','leido','abandonado')),
 page int not null default 0 check (page>=0), pages int check (pages between 1 and 20000),
 started date, finished date,
 rating numeric(2,1) check (rating between 0.5 and 5 and rating*2=floor(rating*2)),
 favorite boolean not null default false,
 review text not null default '' check (length(review)<=3000),
 primary key(user_id,book_id));
create table public.notes(
 user_id uuid not null default auth.uid(), book_id bigint not null,
 body text not null default '' check (length(body)<=5000),
 primary key(user_id,book_id),
 foreign key(user_id,book_id) references public.shelves on delete cascade);

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.shelves enable row level security;
alter table public.notes enable row level security;
create policy p_read on public.profiles for select to authenticated using (is_public or id=auth.uid());
create policy p_upd on public.profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid());
create policy b_read on public.books for select to authenticated using (true);
create policy b_add on public.books for insert to authenticated with check (true);
create policy s_read on public.shelves for select to authenticated using
 (user_id=auth.uid() or exists(select 1 from public.profiles p where p.id=user_id and p.is_public));
create policy s_own on public.shelves for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy n_own on public.notes for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
grant select,update on public.profiles to authenticated;
grant select,insert on public.books to authenticated;
grant select,insert,update,delete on public.shelves,public.notes to authenticated;

create function public.new_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id,username,name,country)
 values(new.id, coalesce(lower(new.raw_user_meta_data->>'username'), 'lector_'||substr(replace(new.id::text,'-',''),1,12)),
  left(coalesce(new.raw_user_meta_data->>'name',new.raw_user_meta_data->>'full_name',''),60), left(coalesce(new.raw_user_meta_data->>'country',''),60));
 return new;
end $$;
create trigger on_new_user after insert on auth.users for each row execute function public.new_user();

create function public.username_free(u text) returns boolean language sql security definer set search_path='' as
$$ select not exists(select 1 from public.profiles where username=lower(u)) $$;
-- Solo cifras, nunca quién: incluye también perfiles privados.
create function public.book_stats(b bigint) returns table(reading bigint, finished bigint, wanted bigint, average numeric)
language sql security definer set search_path='' as
$$ select count(*) filter (where status='leyendo'), count(*) filter (where status='leido'),
 count(*) filter (where status='quiero'), round(avg(rating),1) from public.shelves where book_id=b $$;
create function public.delete_me() returns void language sql security definer set search_path='' as
$$ delete from auth.users where id=auth.uid() $$;
revoke execute on function public.book_stats(bigint), public.delete_me() from public, anon;
grant execute on function public.book_stats(bigint), public.delete_me() to authenticated;
grant execute on function public.username_free(text) to anon, authenticated;
