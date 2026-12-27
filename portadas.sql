alter table public.books add column cover_url text
 check (cover_url is null or (length(cover_url)<=600 and cover_url ~ '^https://(books\.google\.com|[a-z0-9-]+\.mzstatic\.com)/'));
