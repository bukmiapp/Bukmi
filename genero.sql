alter table public.shelves add column genre text not null default '' check (length(genre)<=30);
