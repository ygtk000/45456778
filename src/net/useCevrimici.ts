/**
 * Çevrimiçi yönetici: oturum, sicil, bulut kaydının eşitlenmesi, çakışma seçimi, dönem skoru,
 * sürekli rekorlar ve sunucu bildirimleri. Oyunun saf motoruna yalnızca setState ile dokunur.
 */
import type { Session } from '@supabase/supabase-js';
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { DONUMLER, ROZETLER, SONLAR } from '../data/koleksiyon';
import {
  DonemSonucu, KayitOzeti, TemaId, bosKayit, donemPuani, donemSonucuUygula, donemTabani, donemeGirebilir, kampusunSesiUygula,
  kayitOzeti, kilometreTasi, koleksiyonYuzdesi, lig, saglikPaketi,
} from '../engine/cevrimici';
import { deserialize, serialize } from '../engine/save';
import type { GameState } from '../engine/state';
import { applyOffline } from '../engine/step';
import { Donem, Profil, api, cikisYap, girisYap, hataMetni, kayitOl, oturumAl, oturumDinle } from './sunucu';

const META = 'idle-mandal-tycoon/bulut';
const ESITLEME_ARASI = 5 * 60 * 1000;
const DENETIM_ARASI = 20 * 1000;
const SAVE_SURUM = 9;

export interface BulutMeta {
  kullanici?: string;
  revision?: number | null;
  /** Son başarılı yükleme (yerel saat). */
  son?: number;
  kilometre?: string;
  /** Sunucu saati - yerel saat (ms). */
  saatFarki?: number;
  iceAktarilan?: boolean;
  /** Misafir rektöre Nurten Hanım'ın sicil önerisi bir kez gösterilir. */
  oneri?: boolean;
  rekorImza?: string;
}

export function metaOku(): BulutMeta {
  try {
    return JSON.parse(localStorage.getItem(META) ?? '{}') as BulutMeta;
  } catch {
    return {};
  }
}

export function metaYaz(m: Partial<BulutMeta>): BulutMeta {
  const yeni = { ...metaOku(), ...m };
  localStorage.setItem(META, JSON.stringify(yeni));
  return yeni;
}

/* ------------------------------------------------------------------ Saat kilidi */

/** Açılışta hesaplanan düzeltme: yerel saat ileri alınmışsa çevrimdışı süreden düşülecek milisaniye (>= 0). */
let acilisDuzeltmesi = 0;

/**
 * Oyun açılmadan önce sunucu saatini sorar (en çok 2,5 sn). Önceki açılıştaki saat farkıyla karşılaştırılır:
 * yerel saat ileri alındıysa fark küçülür ve aradaki kadar çevrimdışı süre geçersiz sayılır.
 */
export async function saatKilidiHazirla(): Promise<void> {
  try {
    const once = Date.now();
    const sunucu = await Promise.race([
      api.sunucuSaati(),
      new Promise<never>((_, red) => setTimeout(() => red(new Error('zaman aşımı')), 2500)),
    ]);
    const yerel = (once + Date.now()) / 2;
    const fark = Date.parse(sunucu) - yerel;
    const eski = metaOku().saatFarki;
    if (typeof eski === 'number') acilisDuzeltmesi = Math.max(0, eski - fark - 60_000);
    metaYaz({ saatFarki: fark });
  } catch {
    // Sunucuya ulaşılamazsa yerel saat kullanılır; dönem yarışı yine sunucunun saat kilidine tabidir.
  }
}

/** Yüklenen kaydın son görülme anını, saat ileri alındıysa o kadar ileri iter (çevrimdışı kazanç düşer). */
export function saatKilidiUygula(state: GameState, now: number): GameState {
  if (acilisDuzeltmesi <= 0) return state;
  return { ...state, lastSeen: Math.min(now, state.lastSeen + acilisDuzeltmesi) };
}

export function saatKilidiDuzeltmesi(): number {
  return acilisDuzeltmesi;
}

/* ------------------------------------------------------------------ Yönetici */

export type EsitlemeDurumu = 'kapali' | 'calisiyor' | 'tamam' | 'hata';

export interface Cakisma {
  cihaz: KayitOzeti;
  bulut: Partial<KayitOzeti>;
  bulutGuncelleme: string;
}

export interface Cevrimici {
  hazir: boolean;
  oturum: Session | null;
  eposta: string | null;
  profil: Profil | null;
  onayBekliyor: string | null;
  durum: EsitlemeDurumu;
  mesaj: string | null;
  son: number | null;
  revision: number | null;
  cakisma: Cakisma | null;
  donem: Donem | null;
  donemMesaji: string | null;
  saatFarki: number;
  kayitOl: (eposta: string, sifre: string, rumuz: string) => Promise<void>;
  girisYap: (eposta: string, sifre: string) => Promise<void>;
  sicilAc: (rumuz: string) => Promise<void>;
  rumuzDegistir: (rumuz: string) => Promise<void>;
  cikis: () => Promise<void>;
  esitle: () => Promise<void>;
  cakismaSec: (secim: 'bulut' | 'cihaz') => Promise<void>;
  iceAktarildi: () => void;
  profilYenile: () => Promise<void>;
}

/** Rumuz verilmiş yeni kayıt, e-posta onayından sonra ilk girişte sicili açar. */
const BEKLEYEN_RUMUZ = 'idle-mandal-tycoon/bekleyen-rumuz';

export function useCevrimici(state: GameState, setState: (fn: (s: GameState) => GameState) => void): Cevrimici {
  const son = useRef(state);
  son.current = state;
  const [hazir, setHazir] = useState(false);
  const [oturum, setOturum] = useState<Session | null>(null);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [onayBekliyor, setOnayBekliyor] = useState<string | null>(null);
  const [durum, setDurum] = useState<EsitlemeDurumu>('kapali');
  const [mesaj, setMesaj] = useState<string | null>(null);
  const [meta, setMeta] = useState<BulutMeta>(metaOku);
  const [cakisma, setCakisma] = useState<Cakisma | null>(null);
  const [donem, setDonem] = useState<Donem | null>(null);
  const [donemMesaji, setDonemMesaji] = useState<string | null>(null);
  const mesgul = useRef(false);
  const cakismaRef = useRef<Cakisma | null>(null);
  cakismaRef.current = cakisma;
  const profilRef = useRef<Profil | null>(null);
  profilRef.current = profil;

  const metaGuncelle = useCallback((m: Partial<BulutMeta>) => setMeta(metaYaz(m)), []);

  const saatAl = (s: string | undefined) => {
    if (s) metaGuncelle({ saatFarki: Date.parse(s) - Date.now() });
  };

  /** Sunucu bildirimlerini oyuna uygular (dönem sonucu, Kampüsün Sesi). */
  const bildirimleriIsle = useCallback(async () => {
    try {
      await api.gununSesi().catch(() => undefined);
      const liste = await api.donemSonuclari();
      if (!liste?.length) return;
      setState((s) => {
        let n = s;
        const now = Date.now();
        for (const b of liste) {
          if (b.tur === 'donem') n = donemSonucuUygula(n, b.veri as unknown as DonemSonucu, now);
          else if (b.tur === 'kampusun-sesi') n = kampusunSesiUygula(n, now);
        }
        return n;
      });
    } catch {
      // Bildirimler bir sonraki girişte yeniden denenir (teslim edilmeyenler sunucuda bekler).
    }
  }, [setState]);

  /** Dönem: taban alınır, skor yazılır. */
  const donemIsle = useCallback(async () => {
    const s0 = son.current;
    if (!donemeGirebilir(s0)) return;
    try {
      const d = await api.donem();
      setDonem(d);
      saatAl(d.sunucu_saati);
      // Henüz katılmadıysa taban şimdi alınır: puan ve oynama dakikası katılım anından sayılır.
      const s = donemTabani(s0, d.id, d.tema as TemaId, !d.katildi);
      if (s !== s0) setState((x) => donemTabani(x, d.id, d.tema as TemaId, !d.katildi));
      const r = await api.donemSkor(lig(s), donemPuani(s), saglikPaketi(s));
      setDonemMesaji(r.durum === 'ice_aktarilan' ? r.mesaj ?? null : null);
      if (!d.katildi) setDonem({ ...d, katildi: r.durum === 'tamam' });
    } catch {
      // Ağ hatası: bir sonraki turda.
    }
  }, [setState]);

  /** Sürekli tablolar: yalnızca değişince yazılır. */
  const rekorlariYaz = useCallback(async () => {
    const s = son.current;
    if (!donemeGirebilir(s)) return;
    const k = s.koleksiyon;
    const yuzde = koleksiyonYuzdesi(s, ROZETLER.length, SONLAR.length, DONUMLER.length);
    const yazilacak: [string, number, Record<string, unknown>?][] = [['miras', Math.floor(s.miras.toplam), { k: yuzde }]];
    if (k.golgeRekor > 0) yazilacak.push(['golge', Math.floor(k.golgeRekor)]);
    for (const [id, sn] of Object.entries(k.hiz)) if (sn) yazilacak.push([`hiz:${id}`, sn]);
    const imza = JSON.stringify(yazilacak);
    if (imza === metaOku().rekorImza) return;
    try {
      for (const [tur, deger, ek] of yazilacak) await api.rekorYaz(tur, deger, ek);
      metaGuncelle({ rekorImza: imza });
    } catch {
      // sonra
    }
  }, [metaGuncelle]);

  /** Kaydı buluta yükler; sürüm tutmazsa çakışma ekranı açılır. */
  const yukle = useCallback(async (): Promise<void> => {
    if (mesgul.current || cakismaRef.current || !profilRef.current) return;
    mesgul.current = true;
    setDurum('calisiyor');
    try {
      const s = son.current;
      const m = metaOku();
      const r = await api.kayitYukle(JSON.parse(serialize(s)), SAVE_SURUM, m.revision ?? null, kayitOzeti(s), !!m.iceAktarilan);
      saatAl(r.sunucu_saati);
      if (r.durum === 'cakisma') {
        setCakisma({ cihaz: kayitOzeti(s), bulut: r.bulut_ozet, bulutGuncelleme: r.bulut_guncelleme });
        setDurum('tamam');
        return;
      }
      metaGuncelle({ revision: r.revision, son: Date.now(), kilometre: kilometreTasi(s), iceAktarilan: false });
      setDurum('tamam');
      setMesaj(null);
      await donemIsle();
      await rekorlariYaz();
    } catch (e) {
      setDurum('hata');
      setMesaj(hataMetni(e));
    } finally {
      mesgul.current = false;
    }
  }, [donemIsle, rekorlariYaz, metaGuncelle]);

  /** Giriş sonrası: buluttaki kayıtla karşılaştır. */
  const bulutlaBasla = useCallback(async (kullanici: string) => {
    const m = metaOku();
    if (m.kullanici !== kullanici) metaGuncelle({ kullanici, revision: null, rekorImza: undefined });
    try {
      const b = await api.kayitAl();
      if (b) saatAl(b.sunucu_saati);
      const s = son.current;
      const yerelRev = metaOku().revision ?? null;
      if (b && yerelRev !== b.revision) {
        const bulutState = deserialize(JSON.stringify(b.payload));
        if (bulutState && yerelRev === null && bosKayit(s)) {
          setState(() => applyOffline(bulutState, Date.now()).state);
          metaGuncelle({ revision: b.revision, son: Date.now(), kilometre: kilometreTasi(bulutState) });
        } else {
          setCakisma({ cihaz: kayitOzeti(s), bulut: b.ozet, bulutGuncelleme: b.guncelleme });
          return;
        }
      }
      await bildirimleriIsle();
      await yukle();
    } catch (e) {
      setDurum('hata');
      setMesaj(hataMetni(e));
    }
  }, [bildirimleriIsle, yukle, setState, metaGuncelle]);

  /** Oturum açıkken profil ve kayıt akışı. */
  const profilYukle = useCallback(async (s: Session | null) => {
    if (!s) {
      setProfil(null);
      setDurum('kapali');
      return;
    }
    try {
      let p = await api.profil();
      const bekleyen = localStorage.getItem(BEKLEYEN_RUMUZ);
      if (!p && bekleyen) {
        try {
          p = await api.sicilAc(bekleyen);
        } catch (e) {
          setMesaj(hataMetni(e));
        }
        localStorage.removeItem(BEKLEYEN_RUMUZ);
      }
      setProfil(p);
      profilRef.current = p;
      if (p) await bulutlaBasla(s.user.id);
    } catch (e) {
      setDurum('hata');
      setMesaj(hataMetni(e));
    }
  }, [bulutlaBasla]);

  // Açılışta oturumu al ve değişiklikleri dinle.
  useEffect(() => {
    let iptal = false;
    oturumAl()
      .then((s) => {
        if (iptal) return;
        setOturum(s);
        setHazir(true);
        void profilYukle(s);
      })
      .catch(() => setHazir(true));
    const birak = oturumDinle((s) => {
      setOturum((eski) => {
        if ((eski?.user.id ?? null) !== (s?.user.id ?? null)) void profilYukle(s);
        return s;
      });
    });
    return () => {
      iptal = true;
      birak();
    };
  }, [profilYukle]);

  // Periyodik denetim: dönüm noktası değiştiyse hemen, yoksa 5 dakikada bir (oynandıysa).
  useEffect(() => {
    const id = setInterval(() => {
      if (!profilRef.current || cakismaRef.current) return;
      const s = son.current;
      const m = metaOku();
      const tas = kilometreTasi(s);
      const sure = Date.now() - (m.son ?? 0);
      if (tas !== m.kilometre || (sure >= ESITLEME_ARASI && s.lastSeen > (m.son ?? 0))) void yukle();
    }, DENETIM_ARASI);
    return () => clearInterval(id);
  }, [yukle]);

  // Sekme kapanırken/gizlenirken son durum: dönüm noktası bekliyorsa yükle.
  useEffect(() => {
    const f = () => {
      if (document.visibilityState === 'hidden' && profilRef.current && !cakismaRef.current) {
        const m = metaOku();
        if (Date.now() - (m.son ?? 0) > 60_000) void yukle();
      }
    };
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, [yukle]);

  return {
    hazir,
    oturum,
    eposta: oturum?.user.email ?? null,
    profil,
    onayBekliyor,
    durum,
    mesaj,
    son: meta.son ?? null,
    revision: meta.revision ?? null,
    cakisma,
    donem,
    donemMesaji,
    saatFarki: meta.saatFarki ?? 0,
    kayitOl: async (eposta, sifre, rumuz) => {
      localStorage.setItem(BEKLEYEN_RUMUZ, rumuz);
      const r = await kayitOl(eposta, sifre);
      if (!r.oturum) setOnayBekliyor(eposta);
      else {
        setOturum(r.oturum);
        await profilYukle(r.oturum);
      }
    },
    girisYap: async (eposta, sifre) => {
      const s = await girisYap(eposta, sifre);
      setOnayBekliyor(null);
      setOturum(s);
      await profilYukle(s);
    },
    sicilAc: async (rumuz) => {
      const p = await api.sicilAc(rumuz);
      setProfil(p);
      profilRef.current = p;
      if (oturum) await bulutlaBasla(oturum.user.id);
    },
    rumuzDegistir: async (rumuz) => {
      setProfil(await api.rumuzDegistir(rumuz));
    },
    cikis: async () => {
      await yukle().catch(() => undefined);
      await cikisYap();
      setOturum(null);
      setProfil(null);
      profilRef.current = null;
      setCakisma(null);
      setDonem(null);
      setDurum('kapali');
      metaGuncelle({ kullanici: undefined, revision: null, rekorImza: undefined });
    },
    esitle: () => yukle(),
    cakismaSec: async (secim) => {
      const s = son.current;
      setDurum('calisiyor');
      try {
        const b = await api.kayitSec(secim, JSON.parse(serialize(s)), SAVE_SURUM, kayitOzeti(s));
        saatAl(b.sunucu_saati);
        let yeni = s;
        if (secim === 'bulut') {
          const bulutState = deserialize(JSON.stringify(b.payload));
          if (bulutState) {
            yeni = applyOffline(bulutState, Date.now()).state;
            setState(() => yeni);
          }
        }
        metaGuncelle({ revision: b.revision, son: Date.now(), kilometre: kilometreTasi(yeni) });
        setCakisma(null);
        cakismaRef.current = null;
        setDurum('tamam');
        await bildirimleriIsle();
        await donemIsle();
        await rekorlariYaz();
      } catch (e) {
        setDurum('hata');
        setMesaj(hataMetni(e));
      }
    },
    iceAktarildi: () => metaGuncelle({ iceAktarilan: true, kilometre: '' }),
    profilYenile: async () => {
      if (oturum) setProfil(await api.profil());
    },
  };
}
