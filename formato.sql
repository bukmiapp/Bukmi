-- En qué formato se leyó cada libro.
alter table public.shelves add column format text not null default '' check (format in ('','papel','digital','audio'));
