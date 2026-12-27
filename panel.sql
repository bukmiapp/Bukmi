-- Cifras para la dueña de la app. Ver la función admin_stats en la migración de Supabase.
create or replace function public.admin_stats() returns json language plpgsql stable security definer set search_path='' as $$
declare today timestamptz := date_trunc('day', now() at time zone 'America/Santiago') at time zone 'America/Santiago';
begin
 if auth.uid() is distinct from '69ebf910-4119-415d-b2b6-e63afcce0041'::uuid then raise exception 'No autorizado'; end if;
 return json_build_object(
  'accounts',(select count(*) from auth.users),
  'today',(select count(*) from auth.users where created_at>=today),
  'week',(select count(*) from auth.users where created_at>=today-interval '6 days'),
  'saved',(select count(*) from public.shelves),
  'read',(select count(*) from public.shelves where status='leido'),
  'with_books',(select count(distinct user_id) from public.shelves),
  'active',(select count(distinct user_id) from auth.sessions where greatest(updated_at, refreshed_at at time zone 'UTC')>=now()-interval '7 days'),
  'top',(select coalesce(json_agg(t),'[]'::json) from (select min(b.title) as title, count(distinct s.user_id) as readers
     from public.shelves s join public.books b on b.id=s.book_id group by lower(trim(b.title)) having count(distinct s.user_id)>=2 order by 2 desc, 1 limit 5) t));
end $$;
revoke execute on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
