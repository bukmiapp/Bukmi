alter table public.profiles add column avatar text not null default ''
 check (avatar='' or avatar like id::text||'/%');
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('avatars','avatars',false,1048576,array['image/jpeg']);
create policy a_own on storage.objects for all to authenticated
 using (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text)
 with check (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy a_public on storage.objects for select to authenticated
 using (bucket_id='avatars' and exists(select 1 from public.profiles p where p.is_public and p.avatar=objects.name));
