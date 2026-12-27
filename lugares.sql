-- Dónde se consiguió cada libro. Va en notes: solo lo ve su dueña.
alter table public.notes add column if not exists obtained text not null default '' check (obtained in ('','libreria','biblioteca','prestamo','regalo','digital')),
 add column if not exists store text not null default '' check (length(store)<=60);
