-- Las fotos pasan a tener un solo texto, la descripción. Los títulos que ya existían
-- quedan como primera línea.
alter table public.photos drop constraint photos_description_check;
alter table public.photos add constraint photos_description_check
  check (char_length(description) <= 2200);

update public.photos
  set description = concat_ws(E'\n', nullif(title, ''), nullif(description, ''));

drop function public.save_photo(uuid, text, text, text[], uuid[], text, text, integer, integer);
alter table public.photos drop column title;

-- Guarda una foto y sus gatos en una sola operación. Respeta los permisos de quien llama.
create function public.save_photo(
  p_id uuid, p_description text, p_tags text[], p_cat_ids uuid[],
  p_path text default null, p_thumb_path text default null,
  p_width integer default null, p_height integer default null
) returns void
language plpgsql security invoker set search_path = ''
as $$
begin
  if not public.is_owner() then
    raise exception 'not_owner' using errcode = '42501';
  end if;

  update public.photos set description = p_description, tags = p_tags where id = p_id;
  if not found then
    insert into public.photos (id, description, tags, path, thumb_path, width, height)
    values (p_id, p_description, p_tags, p_path, p_thumb_path, p_width, p_height);
  end if;

  delete from public.photo_cats where photo_id = p_id;
  insert into public.photo_cats (photo_id, cat_id)
    select p_id, cat_id from unnest(p_cat_ids) as cat_id;
end;
$$;

revoke execute on function public.save_photo from public, anon;
grant execute on function public.save_photo to authenticated;

notify pgrst, 'reload schema';
