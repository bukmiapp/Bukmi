-- Nivel spicy (0 a 3 ajíes) que marca cada lectora.
alter table public.shelves add column if not exists spicy smallint not null default 0 check (spicy between 0 and 3);
create or replace function public.book_spice(b bigint) returns table(average numeric, votes bigint)
language sql stable security definer set search_path='' as
$$ select round(avg(spicy),1), count(*) from public.shelves where book_id=b and spicy>0 $$;
revoke execute on function public.book_spice(bigint) from public, anon;
grant execute on function public.book_spice(bigint) to authenticated;
