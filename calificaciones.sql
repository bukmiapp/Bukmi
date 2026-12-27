-- Promedio general por libro: solo cifras, nunca quién calificó.
create function public.book_ratings(keys text[]) returns table(work_key text, average numeric, votes bigint)
language sql stable security definer set search_path='' as
$$ select b.work_key, round(avg(s.rating),1), count(s.rating)
 from public.books b join public.shelves s on s.book_id=b.id
 where b.work_key=any(keys[1:50]) and s.rating is not null group by b.work_key $$;
revoke execute on function public.book_ratings(text[]) from public, anon;
grant execute on function public.book_ratings(text[]) to authenticated;
