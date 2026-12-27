alter table public.books add column cover_url text
 check (cover_url is null or (length(cover_url)<=600 and cover_url ~ '^https://(books\.google\.com|[a-z0-9-]+\.mzstatic\.com)/'));

-- También portadas de la tienda oficial de Cote López (sus libros no están en los catálogos).
alter table public.books drop constraint if exists books_cover_url_check;
alter table public.books add constraint books_cover_url_check check (cover_url is null or (length(cover_url)<=600 and cover_url ~ '^https://((books\.google\.com|[a-z0-9-]+\.mzstatic\.com)/|clobycotelopez\.cl/cdn/)'));
