-- Cada persona decide si su personalidad lectora se muestra en su perfil público.
alter table public.profiles add column show_type boolean not null default true;
