/**
 * Sunucu bağlantısı (Aşama 8): Supabase istemcisi ve mandal_* uzak çağrılarının tipli sarmalayıcıları.
 * Oyun tabloları tarayıcıya kapalıdır; istemci yalnızca bu fonksiyonları çağırır.
 */
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import type { KayitOzeti, Lig } from '../engine/cevrimici';

const URL = 'https://vdsempwzyqcuhhtmmnac.supabase.co';
/** Yayınlanabilir anahtar: tarayıcıda durması için tasarlanmıştır, yetkiler sunucu tarafında. */
const ANAHTAR = 'sb_publishable_bXrSG9N3-DrhYknaDUXjXA_ASCBrsCi';

let istemci: Promise<SupabaseClient> | null = null;

/**
 * İstemci ilk sunucu çağrısında yüklenir: Supabase paketi açılış paketinin yaklaşık yarısıdır,
 * oyunun ilk karesini beklemesin diye ayrı parçaya bölünür.
 */
export function sb(): Promise<SupabaseClient> {
  if (!istemci) {
    istemci = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(URL, ANAHTAR, {
        auth: { persistSession: true, autoRefreshToken: true, storageKey: 'idle-mandal-tycoon/oturum' },
      }),
    );
    istemci.catch(() => { istemci = null; }); // ağ hatasında sonraki çağrı yeniden dener
  }
  return istemci;
}

/** Sunucu saati: açılışta istemci paketini beklemeden düz bir istekle sorulur. */
async function sunucuSaati(): Promise<string> {
  const y = await fetch(`${URL}/rest/v1/rpc/mandal_sunucu_saati`, {
    method: 'POST',
    headers: { apikey: ANAHTAR, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (!y.ok) throw new Error(`sunucu saati: ${y.status}`);
  return (await y.json()) as string;
}

/** Sunucunun Türkçe hata metnini oyuncuya gösterilecek hale getirir. */
export function hataMetni(e: unknown): string {
  const m = (e as { message?: string })?.message ?? String(e);
  if (/Failed to fetch|NetworkError|Load failed|fetch/i.test(m)) return 'Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.';
  if (/Invalid login credentials/i.test(m)) return 'E-posta ya da şifre hatalı.';
  if (/User already registered/i.test(m)) return 'Bu e-posta ile zaten bir sicil var. Giriş yapın.';
  if (/Password should be at least/i.test(m)) return 'Şifre en az 6 karakter olmalı.';
  if (/Email not confirmed/i.test(m)) return 'E-posta adresiniz henüz onaylanmadı. Gelen kutunuza bakın.';
  if (/rate limit|too many/i.test(m)) return 'Çok sık deneme yapıldı. Biraz bekleyin.';
  if (/valid email|invalid.*email|email address/i.test(m)) return 'Geçerli bir e-posta adresi girin.';
  // Sunucu fonksiyonlarının raise exception metinleri zaten Türkçe.
  return m.replace(/^.*?ERROR:\s*/, '');
}

async function rpc<T>(ad: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await (await sb()).rpc(ad, args ?? {});
  if (error) throw new Error(error.message);
  return data as T;
}

/* ------------------------------------------------------------------ Tipler */

export interface Profil {
  id: string;
  nickname: string;
  nickname_changed_at: string;
  pano_muted_until: string | null;
  pano_kalici_sustur: boolean;
  created_at: string;
}

export type YuklemeSonucu =
  | { durum: 'tamam'; revision: number; sunucu_saati: string }
  | { durum: 'cakisma'; revision: number; bulut_ozet: Partial<KayitOzeti>; bulut_guncelleme: string; sunucu_saati: string };

export interface BulutKayit {
  payload: unknown;
  revision: number;
  save_version: number;
  ozet: Partial<KayitOzeti>;
  guncelleme: string;
  yedek_var: boolean;
  sunucu_saati: string;
}

export interface Donem {
  id: number;
  tema: string;
  baslangic: string;
  bitis: string;
  sunucu_saati: string;
  katildi: boolean;
  skor: number | null;
}

export interface TabloSatiri {
  sira: number;
  rumuz: string;
  skor: number;
  ben: boolean;
}

export interface RekorSatiri {
  sira: number;
  rumuz: string;
  deger: number;
  ek?: { k?: number; silt?: string };
  ben: boolean;
}

export interface Bildirim {
  id: number;
  tur: string;
  veri: Record<string, unknown>;
  zaman: string;
}

export type Kategori = 'kantin' | 'yurt' | 'rektorluk' | 'sinav' | 'golge';

export interface Gonderi {
  id: number;
  rumuz: string;
  kategori: Kategori;
  metin: string;
  katilim: number;
  yorum: number;
  gundem: boolean;
  zaman: string;
  ben: boolean;
  katildim: boolean;
}

export interface Yorum {
  id: number;
  rumuz: string;
  metin: string;
  zaman: string;
  ben: boolean;
}

/* ------------------------------------------------------------------ Oturum */

export async function oturumAl(): Promise<Session | null> {
  const { data } = await (await sb()).auth.getSession();
  return data.session;
}

export function oturumDinle(fn: (s: Session | null) => void): () => void {
  let bitti = false;
  let birak = () => { bitti = true; };
  sb().then((c) => {
    if (bitti) return;
    const { data } = c.auth.onAuthStateChange((_olay, s) => fn(s));
    birak = () => data.subscription.unsubscribe();
  }).catch(() => {});
  return () => birak();
}

/** Yeni hesap. E-posta onayı açıksa oturum dönmez (onay bekleniyor). */
export async function kayitOl(eposta: string, sifre: string): Promise<{ oturum: Session | null }> {
  const { data, error } = await (await sb()).auth.signUp({ email: eposta, password: sifre });
  if (error) throw error;
  // Kayıtlı e-postaya tekrar kayıtta Supabase kimlik listesi boş bir kullanıcı döndürür.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error('User already registered');
  }
  return { oturum: data.session };
}

export async function girisYap(eposta: string, sifre: string): Promise<Session> {
  const { data, error } = await (await sb()).auth.signInWithPassword({ email: eposta, password: sifre });
  if (error) throw error;
  return data.session;
}

export async function cikisYap(): Promise<void> {
  await (await sb()).auth.signOut();
}

/* ------------------------------------------------------------------ Uzak çağrılar */

export const api = {
  sunucuSaati,
  profil: () => rpc<Profil | null>('mandal_profil'),
  sicilAc: (rumuz: string) => rpc<Profil>('mandal_sicil_ac', { p_nickname: rumuz }),
  rumuzDegistir: (rumuz: string) => rpc<Profil>('mandal_rumuz_degistir', { p_nickname: rumuz }),

  kayitYukle: (payload: unknown, surum: number, taban: number | null, ozet: KayitOzeti, iceAktarilan: boolean) =>
    rpc<YuklemeSonucu>('mandal_kayit_yukle', {
      p_payload: payload, p_save_version: surum, p_base_revision: taban, p_summary: ozet, p_imported: iceAktarilan,
    }),
  kayitAl: () => rpc<BulutKayit | null>('mandal_kayit_al'),
  kayitSec: (secim: 'bulut' | 'cihaz', payload: unknown, surum: number, ozet: KayitOzeti) =>
    rpc<BulutKayit>('mandal_kayit_sec', { p_secim: secim, p_cihaz_payload: payload, p_save_version: surum, p_summary: ozet }),

  donem: () => rpc<Donem>('mandal_donem'),
  donemSkor: (lig: Lig, skor: number, saglik: Record<string, unknown>) =>
    rpc<{ durum: string; sube?: number; mesaj?: string }>('mandal_donem_skor', { p_league: lig, p_score: skor, p_sanity: saglik }),
  donemTablo: (donem?: number) =>
    rpc<{ sube: number | null; lig?: Lig; satirlar: TabloSatiri[] }>('mandal_donem_tablo', donem ? { p_season: donem } : {}),
  donemSonuclari: () => rpc<Bildirim[]>('mandal_donem_sonuclari'),
  bildirimler: () => rpc<Bildirim[]>('mandal_bildirimler'),

  rekorYaz: (tur: string, deger: number, ek?: Record<string, unknown>) =>
    rpc<void>('mandal_rekor_yaz', { p_type: tur, p_value: deger, p_extra: ek ?? null }),
  rekorTablo: (tur: string, limit = 50) => rpc<RekorSatiri[]>('mandal_rekor_tablo', { p_type: tur, p_limit: limit }),

  gonderiYaz: (kategori: Kategori, metin: string) => rpc<{ id: number }>('mandal_gonderi_yaz', { p_category: kategori, p_body: metin }),
  gonderiler: (limit = 30, once?: number) => rpc<Gonderi[]>('mandal_gonderiler', { p_limit: limit, p_once: once ?? null }),
  yorumYaz: (gonderi: number, metin: string) => rpc<{ id: number }>('mandal_yorum_yaz', { p_post: gonderi, p_body: metin }),
  yorumlar: (gonderi: number) => rpc<Yorum[]>('mandal_yorumlar', { p_post: gonderi }),
  etkilesim: (hedef: 'post' | 'comment', id: number, tur: 'agree' | 'report') =>
    rpc<{ durum: 'tamam' | 'zaten' }>('mandal_etkilesim', { p_target: hedef, p_id: id, p_type: tur }),
  gununSesi: () => rpc<unknown[]>('mandal_gunun_sesi'),
};

/** İstemci tarafı ön denetim (sunucu yine denetler). */
export const RUMUZ_DESENI = /^[A-Za-z0-9_çğıöşüÇĞİÖŞÜ]{3,18}$/;
export const METIN_AZAMI = 140;

/** Telefon, e-posta, TC kimlik ve bağlantı: sunucudakinin aynısı, yazarken uyarmak için. */
export function kisiselVeriVar(m: string): boolean {
  return (
    /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(m) ||
    /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|tr|io|me|ly|gl|co)(\/|\b))/i.test(m) ||
    /[0-9]{10,}/.test(m.replace(/[\s\-.()+]/g, ''))
  );
}
