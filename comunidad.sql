-- Comunidad: seguir, bloquear y denunciar.
create table public.follows(
 follower uuid not null default auth.uid() references public.profiles on delete cascade,
 followed uuid not null references public.profiles on delete cascade,
 created_at timestamptz not null default now(),
 primary key(follower,followed), check(follower<>followed));
create table public.blocks(
 blocker uuid not null default auth.uid() references public.profiles on delete cascade,
 blocked uuid not null references public.profiles on delete cascade,
 primary key(blocker,blocked), check(blocker<>blocked));
create table public.reports(
 id bigint generated always as identity primary key,
 reporter uuid not null default auth.uid() references public.profiles on delete cascade,
 reported uuid not null references public.profiles on delete cascade,
 reason text not null check (length(reason) between 3 and 500),
 created_at timestamptz not null default now(),
 unique(reporter,reported));
create index follows_followed on public.follows(followed);
create index blocks_blocked on public.blocks(blocked);
create index reports_reported on public.reports(reported);
alter table public.follows enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;

create function public.is_blocked(other uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.blocks where (blocker=auth.uid() and blocked=other) or (blocker=other and blocked=auth.uid())) $$;

drop policy p_read on public.profiles;
create policy p_read on public.profiles for select to authenticated
 using (id=auth.uid() or (is_public and not public.is_blocked(id)));

create policy f_read on public.follows for select to authenticated using (follower=auth.uid() or followed=auth.uid());
create policy f_add on public.follows for insert to authenticated with check
 (follower=auth.uid() and exists(select 1 from public.profiles p where p.id=followed and p.is_public));
create policy f_del on public.follows for delete to authenticated using (follower=auth.uid() or followed=auth.uid());
create policy bl_own on public.blocks for all to authenticated using (blocker=auth.uid()) with check (blocker=auth.uid());
create policy r_add on public.reports for insert to authenticated with check (reporter=auth.uid());
revoke all on public.follows,public.blocks,public.reports from anon,authenticated;
grant select,insert,delete on public.follows,public.blocks to authenticated;
grant insert on public.reports to authenticated;

-- Al bloquear se cortan los seguimientos en ambos sentidos.
create function public.on_block() returns trigger language plpgsql security definer set search_path='' as $$
begin
 delete from public.follows where (follower=new.blocker and followed=new.blocked) or (follower=new.blocked and followed=new.blocker);
 return new;
end $$;
create trigger after_block after insert on public.blocks for each row execute function public.on_block();

-- Cifras de seguidores: solo de tu perfil o de perfiles públicos visibles.
create function public.social_counts(u uuid) returns table(followers bigint, following bigint)
language sql stable security definer set search_path='' as
$$ select (select count(*) from public.follows where followed=u), (select count(*) from public.follows where follower=u)
 where u=auth.uid() or (not public.is_blocked(u) and exists(select 1 from public.profiles where id=u and is_public)) $$;
-- Para poder desbloquear: nombres de quienes tú bloqueaste.
create function public.my_blocks() returns table(id uuid, username text) language sql stable security definer set search_path='' as
$$ select p.id, p.username from public.blocks b join public.profiles p on p.id=b.blocked where b.blocker=auth.uid() $$;
revoke execute on function public.is_blocked(uuid), public.social_counts(uuid), public.my_blocks(), public.on_block() from public, anon, authenticated;
grant execute on function public.is_blocked(uuid), public.social_counts(uuid), public.my_blocks() to authenticated;
