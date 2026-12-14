-- Miras ve Koleksiyon tablosu: rumuzun yanında koleksiyon yüzdesi çerçevesi için ek bilgi.
alter table mandal.global_records add column if not exists extra jsonb not null default '{}'::jsonb;

drop function if exists public.mandal_rekor_yaz(text, double precision);
create or replace function public.mandal_rekor_yaz(p_type text, p_value double precision, p_extra jsonb default null) returns void
language plpgsql security definer set search_path = '' as $$
declare r mandal.users := mandal.profil_gerekli(); kucuk_iyi boolean := p_type like 'hiz:%';
begin
  if p_type !~ '^(miras|golge|hiz:[a-z-]{2,30})$' then raise exception 'geçersiz rekor türü'; end if;
  if p_value is null or p_value < 0 or p_value = 'NaN'::float8 or p_value = 'Infinity'::float8 then raise exception 'geçersiz değer'; end if;
  if p_extra is not null and length(p_extra::text) > 200 then raise exception 'ek bilgi çok uzun'; end if;
  insert into mandal.global_records (user_id, record_type, value, extra) values (r.id, p_type, p_value, coalesce(p_extra, '{}'))
  on conflict (user_id, record_type) do update set
    value = case when (kucuk_iyi and excluded.value < mandal.global_records.value)
                   or (not kucuk_iyi and excluded.value > mandal.global_records.value)
                 then excluded.value else mandal.global_records.value end,
    extra = case when p_extra is null then mandal.global_records.extra else excluded.extra end,
    updated_at = now();
end $$;

create or replace function public.mandal_rekor_tablo(p_type text, p_limit int default 50) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('sira', sira, 'rumuz', nickname, 'deger', value, 'ek', extra, 'ben', user_id = auth.uid()) order by sira), '[]'::jsonb)
  from (
    select g.user_id, u.nickname, g.value, g.extra,
      row_number() over (order by case when p_type like 'hiz:%' then g.value else -g.value end, g.updated_at) as sira
    from mandal.global_records g join mandal.users u on u.id = g.user_id
    where g.record_type = p_type and mandal.gorunur(g.user_id)
  ) t where sira <= least(greatest(p_limit, 1), 200)
$$;

revoke all on function public.mandal_rekor_yaz(text, double precision, jsonb) from public, anon;
grant execute on function public.mandal_rekor_yaz(text, double precision, jsonb) to authenticated;
revoke all on function public.mandal_rekor_tablo(text, int) from public, anon;
grant execute on function public.mandal_rekor_tablo(text, int) to authenticated;

-- Ayazağa Panosu misafirlere de görünür (yazmak sicil ister).
grant execute on function public.mandal_gonderiler(int, bigint) to anon;
grant execute on function public.mandal_yorumlar(bigint) to anon;
