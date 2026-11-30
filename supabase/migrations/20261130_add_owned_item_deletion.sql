create or replace function public.delete_my_lost_item(
  p_item_id text,
  p_edit_token text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  deleted_photos jsonb;
begin
  if p_item_id is null or length(p_item_id) not between 1 and 40
    or p_edit_token is null or length(p_edit_token) not between 40 and 100 then
    raise exception '管理憑證無效，請從此瀏覽器的「我的上傳」重新操作'
      using errcode = '42501';
  end if;

  delete from public.lost_items as item
  using public.lost_item_edit_keys as edit_key
  where item.id = p_item_id
    and edit_key.item_id = item.id
    and edit_key.token_hash = pg_catalog.encode(
      pg_catalog.sha256(pg_catalog.convert_to(p_edit_token, 'UTF8')),
      'hex'
    )
  returning item.photos into deleted_photos;

  if deleted_photos is null then
    raise exception '找不到此筆資料的有效管理憑證或通報已不存在'
      using errcode = 'P0002';
  end if;

  return deleted_photos;
end;
$$;

grant execute on function public.get_my_lost_items(jsonb) to service_role;

revoke all on function public.delete_my_lost_item(text, text)
  from public, anon, authenticated;
grant execute on function public.delete_my_lost_item(text, text)
  to service_role;

notify pgrst, 'reload schema';
