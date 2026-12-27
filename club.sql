-- Club de lectura en el perfil.
alter table public.profiles add column in_club boolean not null default false, add column club text not null default '' check (length(club)<=60);

-- Insignia de fundadora de club (la declara cada persona).
alter table public.profiles add column if not exists club_founder boolean not null default false;
