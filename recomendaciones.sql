-- Recomendar libros a quienes sigues.
create table public.recs(
 id bigint generated always as identity primary key,
 from_id uuid not null default auth.uid() references public.profiles on delete cascade,
 to_id uuid not null references public.profiles on delete cascade,
 book_id bigint not null references public.books on delete cascade,
 message text not null default '' check (length(message)<=140),
 created_at timestamptz not null default now(),
 unique(from_id,to_id,book_id), check(from_id<>to_id));
create index recs_to on public.recs(to_id);
create index recs_book on public.recs(book_id);
alter table public.recs enable row level security;
create policy rc_read on public.recs for select to authenticated using (from_id=auth.uid() or to_id=auth.uid());
create policy rc_add on public.recs for insert to authenticated with check (from_id=auth.uid() and not public.is_blocked(to_id)
 and exists(select 1 from public.follows f where f.follower=auth.uid() and f.followed=to_id));
create policy rc_del on public.recs for delete to authenticated using (from_id=auth.uid() or to_id=auth.uid());
revoke all on public.recs from anon,authenticated;
grant select,insert,delete on public.recs to authenticated;
create function public.my_recs() returns table(id bigint, message text, sender text, sender_id uuid, work_key text, title text, author text, cover_id bigint, cover_url text)
language sql stable security definer set search_path='' as
$$ select r.id, r.message, coalesce(nullif(p.name,''),'Alguien que te sigue'), p.id, b.work_key, b.title, b.author, b.cover_id::bigint, b.cover_url
 from public.recs r join public.profiles p on p.id=r.from_id join public.books b on b.id=r.book_id
 where r.to_id=auth.uid() and not public.is_blocked(r.from_id) order by r.created_at desc limit 10 $$;
revoke execute on function public.my_recs() from public, anon;
grant execute on function public.my_recs() to authenticated;
