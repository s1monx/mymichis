-- MyMichis: todo el mundo puede ver; solo quien administra el sitio puede escribir.

-- Administra el sitio la primera cuenta que se crea en Auth. Cualquier cuenta
-- posterior puede existir, pero no puede subir, editar ni borrar nada.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null references auth.users (id) on delete cascade
);

create function private.claim_ownership() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into private.owner (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create trigger claim_ownership after insert on auth.users
  for each row execute function private.claim_ownership();

create function public.is_owner() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from private.owner where user_id = (select auth.uid()));
$$;

-- Tablas
create table public.cats (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40 and name = btrim(name)),
  coat text not null check (coat in (
    'atigrado', 'naranja', 'negro', 'blanco', 'gris', 'esmoquin', 'calico', 'siames'
  )),
  created_at timestamptz not null default now()
);
create unique index cats_name_unique on public.cats (lower(name));

create table public.photos (
  id uuid primary key,
  title text not null default '' check (char_length(title) <= 120),
  description text not null default '' check (char_length(description) <= 1000),
  tags text[] not null default '{}',
  path text not null check (path like id::text || '/%'),
  thumb_path text not null check (thumb_path like id::text || '/%'),
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  created_at timestamptz not null default now()
);
create index photos_recent on public.photos (created_at desc, id);

create table public.photo_cats (
  photo_id uuid not null references public.photos (id) on delete cascade,
  cat_id uuid not null references public.cats (id) on delete cascade,
  primary key (photo_id, cat_id)
);
create index photo_cats_cat on public.photo_cats (cat_id);

-- Guarda una foto y sus gatos en una sola operación. Respeta los permisos de quien llama.
create function public.save_photo(
  p_id uuid, p_title text, p_description text, p_tags text[], p_cat_ids uuid[],
  p_path text default null, p_thumb_path text default null,
  p_width integer default null, p_height integer default null
) returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.is_owner() then
    raise exception 'not_owner' using errcode = '42501';
  end if;

  update public.photos
    set title = p_title, description = p_description, tags = p_tags
    where id = p_id;
  if not found then
    insert into public.photos (id, title, description, tags, path, thumb_path, width, height)
    values (p_id, p_title, p_description, p_tags, p_path, p_thumb_path, p_width, p_height);
  end if;

  delete from public.photo_cats where photo_id = p_id;
  insert into public.photo_cats (photo_id, cat_id)
    select p_id, cat_id from unnest(p_cat_ids) as cat_id;
end;
$$;

-- Permisos
alter table public.cats enable row level security;
alter table public.photos enable row level security;
alter table public.photo_cats enable row level security;

revoke all on public.cats, public.photos, public.photo_cats from anon, authenticated;
grant select on public.cats, public.photos, public.photo_cats to anon, authenticated;
grant insert, update, delete on public.cats, public.photos, public.photo_cats to authenticated;

revoke execute on function public.save_photo from public, anon;
grant execute on function public.save_photo to authenticated;

create policy "Lectura pública" on public.cats for select to anon, authenticated using (true);
create policy "Lectura pública" on public.photos for select to anon, authenticated using (true);
create policy "Lectura pública" on public.photo_cats for select to anon, authenticated using (true);

create policy "Escribe quien administra" on public.cats for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "Escribe quien administra" on public.photos for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "Escribe quien administra" on public.photo_cats for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

-- Archivos: el bucket es público para ver, privado para escribir.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/webp', 'image/jpeg']);

create policy "Archivos: escribe quien administra" on storage.objects for all to authenticated
  using (bucket_id = 'photos' and (select public.is_owner()))
  with check (bucket_id = 'photos' and (select public.is_owner()));
