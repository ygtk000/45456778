-- Idle Mandal Tycoon, Aşama 8: sunucu.
-- Bütün tablolar ayrı `mandal` şemasında durur, API'ye açılmaz; projenin mevcut tablolarına dokunulmaz.
-- İstemci yalnızca public.mandal_* SECURITY DEFINER fonksiyonlarını çağırır. Kimlik: Supabase Auth (e-posta + şifre).

create schema if not exists mandal;
revoke all on schema mandal from public, anon, authenticated;

-- ---------------------------------------------------------------- Kurallar

create table mandal.kurallar (anahtar text primary key, deger text not null);
insert into mandal.kurallar (anahtar, deger) values
  ('ALLOW_REGISTRATION_BEFORE_RECTORATE', 'true'),
  ('REQUIRE_RECTORATE_FOR_PANO', 'true'),
  ('NICKNAME_COOLDOWN_DAYS', '7'),
  ('SEASON_DURATION_HOURS', '120'),
  ('SEASON_BUCKET_MAX_PLAYERS', '40'),
  ('POST_MAX_LENGTH', '140'),
  ('POST_COOLDOWN_MINUTES', '60'),
  ('COMMENT_MAX_LENGTH', '140'),
  ('COMMENT_RATE_LIMIT_SECONDS', '5'),
  ('PROFANITY_FILTER_ENABLED', 'false'),
  ('PII_AND_URL_FILTER_ENABLED', 'true'),
  ('AUTO_HIDE_REPORT_THRESHOLD', '3')
on conflict do nothing;

create or replace function mandal.kural(k text) returns text language sql stable as
$$ select deger from mandal.kurallar where anahtar = k $$;

-- ---------------------------------------------------------------- Tablolar

create table mandal.users (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null,
  nickname_changed_at timestamptz not null default now(),
  is_shadowbanned boolean not null default false,
  is_admin boolean not null default false,
  pano_strike_count int not null default 0,
  pano_muted_until timestamptz,
  created_at timestamptz not null default now()
);
create unique index users_nickname_lower on mandal.users (lower(nickname));

create table mandal.cloud_saves (
  user_id uuid primary key references mandal.users (id) on delete cascade,
  save_version int not null,
  revision int not null default 1,
  payload_json jsonb not null,
  backup_payload_json jsonb,
  backup_until timestamptz,
  summary_meta jsonb not null default '{}'::jsonb,
  -- Saat kilidi: son eşitlemenin sunucu zamanı. İçe aktarılan kayıt bir sonraki döneme kadar yarışmaz.
  imported_season int,
  updated_at timestamptz not null default now()
);

create table mandal.seasons (
  id int primary key,
  theme_key text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null
);

create table mandal.season_buckets (
  id bigserial primary key,
  season_id int not null references mandal.seasons (id),
  league text not null check (league in ('rektorluk', 'vakif', 'holding', 'ucyol')),
  player_count int not null default 0
);
create index season_buckets_acik on mandal.season_buckets (season_id, league, player_count);

create table mandal.season_entries (
  bucket_id bigint not null references mandal.season_buckets (id),
  user_id uuid not null references mandal.users (id) on delete cascade,
  season_id int not null references mandal.seasons (id),
  score_value double precision not null default 0,
  sanity_payload jsonb not null default '{}'::jsonb,
  reward_claimed boolean not null default false,
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (season_id, user_id)
);
create index season_entries_bucket on mandal.season_entries (bucket_id, score_value desc);

create table mandal.global_records (
  user_id uuid not null references mandal.users (id) on delete cascade,
  record_type text not null,
  value double precision not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, record_type)
);
create index global_records_tablo on mandal.global_records (record_type, value);

create table mandal.campus_posts (
  id bigserial primary key,
  user_id uuid not null references mandal.users (id) on delete cascade,
  category text not null check (category in ('kantin', 'yurt', 'rektorluk', 'sinav', 'golge')),
  body text not null,
  agree_count int not null default 0,
  comment_count int not null default 0,
  commenter_count int not null default 0,
  report_count int not null default 0,
  is_hidden boolean not null default false,
  rewarded_on date,
  created_at timestamptz not null default now()
);
create index campus_posts_yeni on mandal.campus_posts (created_at desc) where not is_hidden;

create table mandal.post_comments (
  id bigserial primary key,
  post_id bigint not null references mandal.campus_posts (id) on delete cascade,
  user_id uuid not null references mandal.users (id) on delete cascade,
  body text not null,
  report_count int not null default 0,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index post_comments_post on mandal.post_comments (post_id, created_at);

create table mandal.post_interactions (
  target_type text not null check (target_type in ('post', 'comment')),
  target_id bigint not null,
  user_id uuid not null references mandal.users (id) on delete cascade,
  type text not null check (type in ('agree', 'report')),
  created_at timestamptz not null default now(),
  primary key (target_type, target_id, user_id, type)
);

-- Oyuncuya teslim edilecek dönem ve pano bildirimleri (Nurten Hanım okur).
create table mandal.notices (
  id bigserial primary key,
  user_id uuid not null references mandal.users (id) on delete cascade,
  kind text not null,
  payload jsonb not null default '{}'::jsonb,
  delivered boolean not null default false,
  created_at timestamptz not null default now()
);
create index notices_bekleyen on mandal.notices (user_id) where not delivered;

alter table mandal.users enable row level security;
alter table mandal.cloud_saves enable row level security;
alter table mandal.seasons enable row level security;
alter table mandal.season_buckets enable row level security;
alter table mandal.season_entries enable row level security;
alter table mandal.global_records enable row level security;
alter table mandal.campus_posts enable row level security;
alter table mandal.post_comments enable row level security;
alter table mandal.post_interactions enable row level security;
alter table mandal.notices enable row level security;
alter table mandal.kurallar enable row level security;

-- ---------------------------------------------------------------- Yardımcılar

create or replace function mandal.ben() returns uuid language plpgsql stable as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'oturum yok' using errcode = '28000'; end if;
  return u;
end $$;

create or replace function mandal.profil_gerekli() returns mandal.users language plpgsql stable as $$
declare r mandal.users;
begin
  select * into r from mandal.users where id = mandal.ben();
  if not found then raise exception 'sicil yok' using errcode = 'P0002'; end if;
  return r;
end $$;

create or replace function mandal.rumuz_gecerli(n text) returns boolean language sql immutable as
$$ select n ~ '^[A-Za-z0-9_çğıöşüÇĞİÖŞÜ]{3,18}$' $$;

-- Kişisel bilgi ve bağlantı süzgeci: telefon, e-posta, TCKN (11 hane), URL.
create or replace function mandal.pii_var(t text) returns boolean language sql immutable as $$
  select
    t ~* '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}'
    or t ~* '(https?://|www\.|[a-z0-9-]+\.(com|net|org|tr|io|me|ly|gl|co)(/|\b))'
    or regexp_replace(t, '[\s\-\.()+]', '', 'g') ~ '[0-9]{10,}'
$$;

-- Dönem takvimi: 2026-01-05 00:00 (Türkiye) başlangıçlı, 120 saatlik ardışık dönemler.
create or replace function mandal.donem_no(t timestamptz default now()) returns int language sql stable as $$
  select floor(extract(epoch from (t - timestamptz '2026-01-05 00:00+03')) / (mandal.kural('SEASON_DURATION_HOURS')::int * 3600))::int
$$;

create or replace function mandal.donem_tema(n int) returns text language sql immutable as $$
  select (array['miras-maratonu','mesai-haftasi','temiz-el','kampus-ekonomisi','golge-operasyonu','arge-inovasyon'])[(((n % 6) + 6) % 6) + 1]
$$;

create or replace function mandal.donem_hazirla(n int) returns mandal.seasons language plpgsql as $$
declare r mandal.seasons; h int := mandal.kural('SEASON_DURATION_HOURS')::int;
begin
  select * into r from mandal.seasons where id = n;
  if found then return r; end if;
  insert into mandal.seasons (id, theme_key, starts_at, ends_at)
  values (n, mandal.donem_tema(n),
          timestamptz '2026-01-05 00:00+03' + make_interval(hours => n * h),
          timestamptz '2026-01-05 00:00+03' + make_interval(hours => (n + 1) * h))
  on conflict (id) do nothing;
  select * into r from mandal.seasons where id = n;
  return r;
end $$;

-- Sıralamada gösterilecek kayıtlar: gölgeli oyuncu yalnızca kendini görür.
create or replace function mandal.gorunur(sahibi uuid) returns boolean language sql stable as $$
  select sahibi = auth.uid() or not coalesce((select is_shadowbanned from mandal.users where id = sahibi), false)
$$;

-- ---------------------------------------------------------------- Sicil

create or replace function public.mandal_sunucu_saati() returns timestamptz
language sql stable security definer set search_path = '' as $$ select now() $$;

create or replace function public.mandal_kurallar() returns jsonb
language sql stable security definer set search_path = '' as
$$ select jsonb_object_agg(anahtar, deger) from mandal.kurallar $$;

create or replace function public.mandal_profil() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r mandal.users;
begin
  select * into r from mandal.users where id = mandal.ben();
  if not found then return null; end if;
  return jsonb_build_object(
    'id', r.id, 'nickname', r.nickname, 'nickname_changed_at', r.nickname_changed_at,
    'pano_muted_until', r.pano_muted_until, 'pano_kalici_sustur', r.pano_strike_count >= 4, 'created_at', r.created_at);
end $$;

create or replace function public.mandal_sicil_ac(p_nickname text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not mandal.rumuz_gecerli(p_nickname) then raise exception 'rumuz 3-18 harf, rakam ya da alt çizgi olmalı'; end if;
  if exists (select 1 from mandal.users where lower(nickname) = lower(p_nickname) and id <> mandal.ben()) then
    raise exception 'bu rumuz alınmış';
  end if;
  insert into mandal.users (id, nickname) values (mandal.ben(), p_nickname) on conflict (id) do nothing;
  return public.mandal_profil();
end $$;

create or replace function public.mandal_rumuz_degistir(p_nickname text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r mandal.users := mandal.profil_gerekli();
begin
  if not mandal.rumuz_gecerli(p_nickname) then raise exception 'rumuz 3-18 harf, rakam ya da alt çizgi olmalı'; end if;
  if r.nickname_changed_at > now() - make_interval(days => mandal.kural('NICKNAME_COOLDOWN_DAYS')::int) then
    raise exception 'rumuz % tarihine kadar değiştirilemez', r.nickname_changed_at + make_interval(days => mandal.kural('NICKNAME_COOLDOWN_DAYS')::int);
  end if;
  if exists (select 1 from mandal.users where lower(nickname) = lower(p_nickname) and id <> r.id) then raise exception 'bu rumuz alınmış'; end if;
  update mandal.users set nickname = p_nickname, nickname_changed_at = now() where id = r.id;
  return public.mandal_profil();
end $$;

-- ---------------------------------------------------------------- Bulut kaydı

-- Kaydı yükler. p_base_revision istemcinin son bildiği sürüm; sunucudakinden farklıysa üzerine yazılmaz,
-- iki tarafın özeti döner ve oyuncu seçer. p_imported: dosyadan içe aktarılan kayıt bu dönem yarışmaz.
create or replace function public.mandal_kayit_yukle(
  p_payload jsonb, p_save_version int, p_base_revision int, p_summary jsonb, p_imported boolean default false
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r mandal.users := mandal.profil_gerekli(); s mandal.cloud_saves;
begin
  select * into s from mandal.cloud_saves where user_id = r.id for update;
  if not found then
    insert into mandal.cloud_saves (user_id, save_version, revision, payload_json, summary_meta, imported_season)
    values (r.id, p_save_version, 1, p_payload, coalesce(p_summary, '{}'), case when p_imported then mandal.donem_no() end);
    return jsonb_build_object('durum', 'tamam', 'revision', 1, 'sunucu_saati', now());
  end if;
  if p_base_revision is distinct from s.revision then
    return jsonb_build_object('durum', 'cakisma', 'revision', s.revision, 'bulut_ozet', s.summary_meta,
                              'bulut_guncelleme', s.updated_at, 'sunucu_saati', now());
  end if;
  update mandal.cloud_saves set
    save_version = p_save_version, revision = s.revision + 1, payload_json = p_payload,
    summary_meta = coalesce(p_summary, '{}'), updated_at = now(),
    imported_season = case when p_imported then mandal.donem_no() else imported_season end
  where user_id = r.id;
  return jsonb_build_object('durum', 'tamam', 'revision', s.revision + 1, 'sunucu_saati', now());
end $$;

create or replace function public.mandal_kayit_al() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s mandal.cloud_saves;
begin
  select * into s from mandal.cloud_saves where user_id = mandal.ben();
  if not found then return null; end if;
  return jsonb_build_object('payload', s.payload_json, 'revision', s.revision, 'save_version', s.save_version,
    'ozet', s.summary_meta, 'guncelleme', s.updated_at, 'yedek_var', s.backup_payload_json is not null and s.backup_until > now(),
    'sunucu_saati', now());
end $$;

-- Çakışma çözümü. 'bulut': bulut kaydı kalır, cihazdaki 7 gün yedek olur. 'cihaz': cihazdaki yazılır, bulut 7 gün yedek olur.
create or replace function public.mandal_kayit_sec(p_secim text, p_cihaz_payload jsonb, p_save_version int, p_summary jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare s mandal.cloud_saves;
begin
  select * into s from mandal.cloud_saves where user_id = mandal.ben() for update;
  if not found then raise exception 'bulut kaydı yok'; end if;
  if p_secim = 'bulut' then
    update mandal.cloud_saves set backup_payload_json = p_cihaz_payload, backup_until = now() + interval '7 days' where user_id = s.user_id;
    return public.mandal_kayit_al();
  elsif p_secim = 'cihaz' then
    update mandal.cloud_saves set backup_payload_json = s.payload_json, backup_until = now() + interval '7 days',
      payload_json = p_cihaz_payload, save_version = p_save_version, summary_meta = coalesce(p_summary, '{}'),
      revision = s.revision + 1, updated_at = now()
    where user_id = s.user_id;
    return public.mandal_kayit_al();
  end if;
  raise exception 'seçim bulut ya da cihaz olmalı';
end $$;

-- ---------------------------------------------------------------- Dönemler

create or replace function public.mandal_donem() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d mandal.seasons := mandal.donem_hazirla(mandal.donem_no()); e mandal.season_entries;
begin
  select * into e from mandal.season_entries where season_id = d.id and user_id = auth.uid();
  return jsonb_build_object('id', d.id, 'tema', d.theme_key, 'baslangic', d.starts_at, 'bitis', d.ends_at,
    'sunucu_saati', now(), 'katildi', e.user_id is not null, 'skor', e.score_value);
end $$;

-- Dönem skorunu yazar. İlk yazışta lig belirlenir ve 40 kişilik bir şubeye yerleştirilir.
-- Sağlık denetimi: skor kümülatif sayaçtır, geri gidemez; gerçek geçen süreye göre makul olmayan artışta oyuncu sessizce gölgelenir.
create or replace function public.mandal_donem_skor(p_league text, p_score double precision, p_sanity jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  r mandal.users := mandal.profil_gerekli();
  d mandal.seasons := mandal.donem_hazirla(mandal.donem_no());
  e mandal.season_entries; b bigint; kayit mandal.cloud_saves;
  gecen_dk double precision; bildirilen_dk double precision;
begin
  if p_league not in ('rektorluk', 'vakif', 'holding', 'ucyol') then raise exception 'geçersiz lig'; end if;
  if p_score is null or p_score < 0 or p_score = 'NaN'::float8 or p_score = 'Infinity'::float8 then raise exception 'geçersiz skor'; end if;
  select * into kayit from mandal.cloud_saves where user_id = r.id;
  if kayit.imported_season = d.id then
    return jsonb_build_object('durum', 'ice_aktarilan', 'mesaj', 'İçe aktarılan kayıt bir sonraki dönemden itibaren yarışır.');
  end if;
  select * into e from mandal.season_entries where season_id = d.id and user_id = r.id for update;
  if not found then
    select id into b from mandal.season_buckets
      where season_id = d.id and league = p_league and player_count < mandal.kural('SEASON_BUCKET_MAX_PLAYERS')::int
      order by id limit 1 for update;
    if b is null then
      insert into mandal.season_buckets (season_id, league) values (d.id, p_league) returning id into b;
    end if;
    update mandal.season_buckets set player_count = player_count + 1 where id = b;
    insert into mandal.season_entries (bucket_id, user_id, season_id, score_value, sanity_payload)
    values (b, r.id, d.id, p_score, coalesce(p_sanity, '{}'));
    return jsonb_build_object('durum', 'tamam', 'sube', b);
  end if;
  if p_score < e.score_value then return jsonb_build_object('durum', 'tamam', 'sube', e.bucket_id); end if;
  -- Saat kilidi: istemcinin bildirdiği oynama dakikası, katılımdan beri geçen gerçek süreyi aşamaz.
  gecen_dk := extract(epoch from (now() - e.joined_at)) / 60 + 5;
  bildirilen_dk := coalesce((p_sanity ->> 'gecen_dakika')::double precision, 0);
  if bildirilen_dk > gecen_dk * 1.1 or coalesce((p_sanity ->> 'minigame')::int, 0) > gecen_dk * 2 then
    update mandal.users set is_shadowbanned = true where id = r.id;
  end if;
  update mandal.season_entries set score_value = p_score, sanity_payload = coalesce(p_sanity, '{}'), updated_at = now()
  where season_id = d.id and user_id = r.id;
  return jsonb_build_object('durum', 'tamam', 'sube', e.bucket_id);
end $$;

-- Şube tablosu (bu dönem ya da verilen dönem).
create or replace function public.mandal_donem_tablo(p_season int default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid int := coalesce(p_season, mandal.donem_no()); b bigint; lig text;
begin
  select e.bucket_id, sb.league into b, lig from mandal.season_entries e join mandal.season_buckets sb on sb.id = e.bucket_id
  where e.season_id = sid and e.user_id = auth.uid();
  if b is null then return jsonb_build_object('sube', null, 'satirlar', '[]'::jsonb); end if;
  return jsonb_build_object('sube', b, 'lig', lig, 'satirlar', coalesce((
    select jsonb_agg(jsonb_build_object('sira', sira, 'rumuz', nickname, 'skor', score_value, 'ben', user_id = auth.uid()) order by sira)
    from (
      select e.user_id, u.nickname, e.score_value, row_number() over (order by e.score_value desc, e.joined_at) as sira
      from mandal.season_entries e join mandal.users u on u.id = e.user_id
      where e.bucket_id = b and mandal.gorunur(e.user_id)
    ) t), '[]'::jsonb));
end $$;

-- Geçen dönemlerin sonuçlarını hesaplar ve oyuncunun bildirimlerine yazar (bir kez). Girişte çağrılır.
create or replace function public.mandal_donem_sonuclari() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  r mandal.users := mandal.profil_gerekli();
  e record; n int; sira int; yuzde double precision; kazandi_silt boolean; kazandi_bonus boolean;
begin
  for e in
    select se.* from mandal.season_entries se join mandal.seasons s on s.id = se.season_id
    where se.user_id = r.id and not se.reward_claimed and s.ends_at <= now()
    order by se.season_id
  loop
    select count(*) into n from mandal.season_entries x where x.bucket_id = e.bucket_id and not coalesce((select is_shadowbanned from mandal.users where id = x.user_id), false);
    select count(*) + 1 into sira from mandal.season_entries x
      where x.bucket_id = e.bucket_id and x.score_value > e.score_value
        and not coalesce((select is_shadowbanned from mandal.users where id = x.user_id), false);
    yuzde := sira::double precision / greatest(n, 1);
    kazandi_silt := not r.is_shadowbanned and (yuzde <= 0.10 or sira <= 3);
    kazandi_bonus := not r.is_shadowbanned and yuzde <= 0.25;
    insert into mandal.notices (user_id, kind, payload) values (r.id, 'donem', jsonb_build_object(
      'donem', e.season_id, 'tema', (select theme_key from mandal.seasons where id = e.season_id),
      'sira', sira, 'kisi', n, 'yuzde', yuzde, 'silt', kazandi_silt, 'sayginlik_bonusu', kazandi_bonus, 'birinci', sira = 1));
    update mandal.season_entries set reward_claimed = true where season_id = e.season_id and user_id = r.id;
  end loop;
  return public.mandal_bildirimler();
end $$;

create or replace function public.mandal_bildirimler() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sonuc jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'tur', kind, 'veri', payload, 'zaman', created_at) order by id), '[]'::jsonb)
  into sonuc from mandal.notices where user_id = mandal.ben() and not delivered;
  update mandal.notices set delivered = true where user_id = mandal.ben() and not delivered;
  return sonuc;
end $$;

-- ---------------------------------------------------------------- Sürekli tablolar

-- record_type: miras (toplam MP + koleksiyon yüzdesi), golge (tek hayatta aklanan), hiz:<meydan id> (saniye, küçük iyi).
create or replace function public.mandal_rekor_yaz(p_type text, p_value double precision) returns void
language plpgsql security definer set search_path = '' as $$
declare r mandal.users := mandal.profil_gerekli(); kucuk_iyi boolean := p_type like 'hiz:%';
begin
  if p_type !~ '^(miras|golge|hiz:[a-z-]{2,30})$' then raise exception 'geçersiz rekor türü'; end if;
  if p_value is null or p_value < 0 or p_value = 'NaN'::float8 or p_value = 'Infinity'::float8 then raise exception 'geçersiz değer'; end if;
  insert into mandal.global_records (user_id, record_type, value) values (r.id, p_type, p_value)
  on conflict (user_id, record_type) do update set value = excluded.value, updated_at = now()
  where (kucuk_iyi and excluded.value < mandal.global_records.value) or (not kucuk_iyi and excluded.value > mandal.global_records.value);
end $$;

create or replace function public.mandal_rekor_tablo(p_type text, p_limit int default 50) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('sira', sira, 'rumuz', nickname, 'deger', value, 'ben', user_id = auth.uid()) order by sira), '[]'::jsonb)
  from (
    select g.user_id, u.nickname, g.value,
      row_number() over (order by case when p_type like 'hiz:%' then g.value else -g.value end, g.updated_at) as sira
    from mandal.global_records g join mandal.users u on u.id = g.user_id
    where g.record_type = p_type and mandal.gorunur(g.user_id)
  ) t where sira <= least(greatest(p_limit, 1), 200)
$$;

-- ---------------------------------------------------------------- Ayazağa Panosu

create or replace function mandal.pano_yazabilir(r mandal.users) returns void language plpgsql stable as $$
declare k mandal.cloud_saves;
begin
  if r.pano_strike_count >= 4 then raise exception 'panoya yazma kalıcı olarak kapalı'; end if;
  if r.pano_muted_until > now() then raise exception 'panoya % tarihine kadar yazılamaz', r.pano_muted_until; end if;
  if mandal.kural('REQUIRE_RECTORATE_FOR_PANO') = 'true' then
    select * into k from mandal.cloud_saves where user_id = r.id;
    if not coalesce((k.summary_meta ->> 'rektor')::boolean, false) then raise exception 'panoya yazmak için rektör olmalısınız'; end if;
  end if;
end $$;

create or replace function mandal.metin_denetle(t text, azami int) returns text language plpgsql stable as $$
declare m text := btrim(coalesce(t, ''));
begin
  if length(m) = 0 then raise exception 'boş metin'; end if;
  if length(m) > azami then raise exception 'en çok % karakter', azami; end if;
  if mandal.kural('PII_AND_URL_FILTER_ENABLED') = 'true' and mandal.pii_var(m) then
    raise exception 'telefon, e-posta, kimlik numarası ya da bağlantı paylaşılamaz';
  end if;
  return m;
end $$;

create or replace function public.mandal_gonderi_yaz(p_category text, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r mandal.users := mandal.profil_gerekli(); m text; yeni bigint;
begin
  perform mandal.pano_yazabilir(r);
  if p_category not in ('kantin', 'yurt', 'rektorluk', 'sinav', 'golge') then raise exception 'kategori seçilmeli'; end if;
  m := mandal.metin_denetle(p_body, mandal.kural('POST_MAX_LENGTH')::int);
  if exists (select 1 from mandal.campus_posts where user_id = r.id
             and created_at > now() - make_interval(mins => mandal.kural('POST_COOLDOWN_MINUTES')::int)) then
    raise exception 'saatte bir gönderi';
  end if;
  insert into mandal.campus_posts (user_id, category, body) values (r.id, p_category, m) returning id into yeni;
  return jsonb_build_object('id', yeni);
end $$;

-- Son gönderiler. Gölgeli oyuncunun gönderisini yalnız kendisi görür.
create or replace function public.mandal_gonderiler(p_limit int default 30, p_once bigint default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id, 'rumuz', u.nickname, 'kategori', p.category, 'metin', p.body, 'katilim', p.agree_count,
    'yorum', p.comment_count, 'gundem', p.commenter_count >= 10, 'zaman', p.created_at, 'ben', p.user_id = auth.uid(),
    'katildim', exists (select 1 from mandal.post_interactions i where i.target_type = 'post' and i.target_id = p.id and i.user_id = auth.uid() and i.type = 'agree')
  ) order by p.id desc), '[]'::jsonb)
  from (
    select * from mandal.campus_posts
    where not is_hidden and (p_once is null or id < p_once) and mandal.gorunur(user_id)
    order by id desc limit least(greatest(p_limit, 1), 100)
  ) p join mandal.users u on u.id = p.user_id
$$;

create or replace function public.mandal_yorum_yaz(p_post bigint, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r mandal.users := mandal.profil_gerekli(); m text; yeni bigint; ilk boolean;
begin
  perform mandal.pano_yazabilir(r);
  if not exists (select 1 from mandal.campus_posts where id = p_post and not is_hidden) then raise exception 'gönderi yok'; end if;
  m := mandal.metin_denetle(p_body, mandal.kural('COMMENT_MAX_LENGTH')::int);
  if exists (select 1 from mandal.post_comments where user_id = r.id
             and created_at > now() - make_interval(secs => mandal.kural('COMMENT_RATE_LIMIT_SECONDS')::int)) then
    raise exception 'biraz yavaş';
  end if;
  ilk := not exists (select 1 from mandal.post_comments where post_id = p_post and user_id = r.id);
  insert into mandal.post_comments (post_id, user_id, body) values (p_post, r.id, m) returning id into yeni;
  update mandal.campus_posts set comment_count = comment_count + 1,
    commenter_count = commenter_count + case when ilk and user_id <> r.id then 1 else 0 end
  where id = p_post;
  return jsonb_build_object('id', yeni);
end $$;

create or replace function public.mandal_yorumlar(p_post bigint) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'rumuz', u.nickname, 'metin', c.body, 'zaman', c.created_at,
    'ben', c.user_id = auth.uid()) order by c.id), '[]'::jsonb)
  from mandal.post_comments c join mandal.users u on u.id = c.user_id
  where c.post_id = p_post and not c.is_hidden and mandal.gorunur(c.user_id)
$$;

-- Katılıyorum ya da Bildir. Eşik aşılan içerik gizlenir; sahibinin gizlenen içerik sayısı 2'de 48 saat, 4'te kalıcı susturma.
create or replace function public.mandal_etkilesim(p_target text, p_id bigint, p_type text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r mandal.users := mandal.profil_gerekli(); sahibi uuid; raporlar int; esik int := mandal.kural('AUTO_HIDE_REPORT_THRESHOLD')::int;
begin
  if p_target not in ('post', 'comment') or p_type not in ('agree', 'report') then raise exception 'geçersiz etkileşim'; end if;
  if p_target = 'comment' and p_type = 'agree' then raise exception 'yorumlara katılım yok'; end if;
  if p_target = 'post' then select user_id into sahibi from mandal.campus_posts where id = p_id;
  else select user_id into sahibi from mandal.post_comments where id = p_id; end if;
  if sahibi is null then raise exception 'içerik yok'; end if;
  if sahibi = r.id then raise exception 'kendi içeriğinize olmaz'; end if;
  insert into mandal.post_interactions (target_type, target_id, user_id, type) values (p_target, p_id, r.id, p_type)
  on conflict do nothing;
  if not found then return jsonb_build_object('durum', 'zaten'); end if;
  if p_type = 'agree' then
    update mandal.campus_posts set agree_count = agree_count + 1 where id = p_id;
    return jsonb_build_object('durum', 'tamam');
  end if;
  -- Gölgeli oyuncunun bildirimi sayılmaz.
  if r.is_shadowbanned then return jsonb_build_object('durum', 'tamam'); end if;
  if p_target = 'post' then
    update mandal.campus_posts set report_count = report_count + 1 where id = p_id returning report_count into raporlar;
    if raporlar = esik then update mandal.campus_posts set is_hidden = true where id = p_id; end if;
  else
    update mandal.post_comments set report_count = report_count + 1 where id = p_id returning report_count into raporlar;
    if raporlar = esik then update mandal.post_comments set is_hidden = true where id = p_id; end if;
  end if;
  if raporlar = esik then
    update mandal.users set pano_strike_count = pano_strike_count + 1,
      pano_muted_until = case when pano_strike_count + 1 = 2 then now() + interval '48 hours' else pano_muted_until end
    where id = sahibi;
  end if;
  return jsonb_build_object('durum', 'tamam');
end $$;

-- Günün en iyi üç gönderisi (katılım + farklı yorumcu). Herhangi bir oyuncu dünü kapatabilir; ödül bir kez verilir.
create or replace function public.mandal_gunun_sesi() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare dun date := (now() at time zone 'Europe/Istanbul')::date - 1; p record;
begin
  perform mandal.ben();
  if not exists (select 1 from mandal.campus_posts where rewarded_on = dun) then
    for p in
      select id, user_id from mandal.campus_posts
      where (created_at at time zone 'Europe/Istanbul')::date = dun and not is_hidden and mandal.gorunur(user_id)
        and not coalesce((select is_shadowbanned from mandal.users where id = user_id), false)
      order by agree_count + commenter_count desc, id limit 3
    loop
      update mandal.campus_posts set rewarded_on = dun where id = p.id;
      insert into mandal.notices (user_id, kind, payload) values (p.user_id, 'kampusun-sesi', jsonb_build_object('gonderi', p.id, 'gun', dun));
    end loop;
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'rumuz', u.nickname, 'metin', c.body, 'katilim', c.agree_count))
    from mandal.campus_posts c join mandal.users u on u.id = c.user_id where c.rewarded_on = dun), '[]'::jsonb);
end $$;

-- Yönetici silme.
create or replace function public.mandal_admin_sil(p_target text, p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare r mandal.users := mandal.profil_gerekli();
begin
  if not r.is_admin then raise exception 'yetki yok'; end if;
  if p_target = 'post' then delete from mandal.campus_posts where id = p_id;
  elsif p_target = 'comment' then delete from mandal.post_comments where id = p_id;
  else raise exception 'geçersiz hedef'; end if;
end $$;

-- ---------------------------------------------------------------- Yetkiler

revoke all on all functions in schema mandal from public, anon, authenticated;
do $$
declare f text;
begin
  for f in
    select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'mandal\_%'
  loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
-- Sunucu saati ve kurallar oturumsuz da okunabilir (saat kilidi ve form doğrulaması için).
grant execute on function public.mandal_sunucu_saati() to anon;
grant execute on function public.mandal_kurallar() to anon;

-- Yardımcı fonksiyonların search_path'i sabitlenir (bütün adlar şemayla yazıldığı için boş yol yeterli).
do $$
declare f text;
begin
  for f in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'mandal'
  loop execute format('alter function %s set search_path = %L', f, ''); end loop;
end $$;
