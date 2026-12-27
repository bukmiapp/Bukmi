-- Club de lectura en el perfil.
alter table public.profiles add column in_club boolean not null default false, add column club text not null default '' check (length(club)<=60);
