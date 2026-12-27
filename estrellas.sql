alter table public.shelves drop constraint shelves_rating_check;
alter table public.shelves add constraint shelves_rating_check check (rating between 0.5 and 5);
