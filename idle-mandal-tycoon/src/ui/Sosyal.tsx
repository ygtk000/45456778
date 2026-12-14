import { useEffect, useState } from 'preact/hooks';
import { donemeGirebilir } from '../engine/cevrimici';
import type { GameState } from '../engine/state';
import { Gonderi, Kategori, METIN_AZAMI, Yorum, api, hataMetni, kisiselVeriVar } from '../net/sunucu';
import type { Cevrimici } from '../net/useCevrimici';

function ago(now: number, at: number): string {
  const m = Math.max(0, Math.floor((now - at) / 60_000));
  if (m < 1) return 'şimdi';
  if (m < 60) return `${m} dk`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h} sa` : `${Math.floor(h / 24)} g`;
}

export const KATEGORI_ADI: Record<Kategori, string> = {
  kantin: 'Kantin',
  yurt: 'Yurt',
  rektorluk: 'Rektörlük',
  sinav: 'Sınav',
  golge: 'Gölge',
};

/** Kaç sistem gönderisinde bir oyuncu gönderisi araya girer (4-5, gönderiye göre değişir). */
function aralik(i: number): number {
  return 4 + (i % 2);
}

/** Kampüsün kısa gönderi akışı: sistem gönderileri ve araya serpiştirilmiş Ayazağa Panosu. */
export function Sosyal({ state, now, c, onSicil }: { state: GameState; now: number; c?: Cevrimici; onSicil?: () => void }) {
  const [pano, setPano] = useState<Gonderi[]>([]);
  const [yenile, setYenile] = useState(0);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    let iptal = false;
    api
      .gonderiler(30)
      .then((g) => !iptal && (setPano(g), setHata(null)))
      .catch((e) => !iptal && setHata(hataMetni(e)));
    return () => {
      iptal = true;
    };
  }, [yenile, c?.profil?.id]);

  const guncelle = (id: number, f: (g: Gonderi) => Gonderi) => setPano((l) => l.map((g) => (g.id === id ? f(g) : g)));

  // Sistem akışı ile pano gönderilerini harmanla.
  const ogeler: ({ tur: 'sistem'; p: GameState['feed'][number] } | { tur: 'pano'; g: Gonderi })[] = [];
  let pi = 0;
  let sayac = 0;
  for (const p of state.feed) {
    ogeler.push({ tur: 'sistem', p });
    sayac++;
    if (pi < pano.length && sayac >= aralik(pi)) {
      ogeler.push({ tur: 'pano', g: pano[pi++] });
      sayac = 0;
    }
  }
  // İlk gönderiler sistem akışından önce gelmesin diye yalnızca akış kısa kaldıysa sona eklenir.
  if (state.feed.length < 8) while (pi < pano.length && pi < 3) ogeler.push({ tur: 'pano', g: pano[pi++] });

  return (
    <>
      {c && <PanoYaz state={state} c={c} onSicil={onSicil} onYazildi={() => setYenile((x) => x + 1)} />}
      {hata && c?.profil && <p class="sicil-hata">{hata}</p>}
      {!ogeler.length ? (
        <p class="bos">Akış sessiz. Kampüs henüz uyanmadı.</p>
      ) : (
        <ul class="akis">
          {ogeler.map((o) =>
            o.tur === 'sistem' ? (
              <li key={o.p.uid}>
                <div class="gonderen">
                  <strong>{o.p.name}</strong> <span>{o.p.handle} · {ago(now, o.p.at)}</span>
                </div>
                <p>{o.p.text}</p>
                <div class="begeni">{o.p.likes} beğeni</div>
              </li>
            ) : (
              <PanoGonderi key={`p${o.g.id}`} g={o.g} c={c} onGuncelle={(f) => guncelle(o.g.id, f)} onGizle={() => setPano((l) => l.filter((x) => x.id !== o.g.id))} />
            ),
          )}
        </ul>
      )}
    </>
  );
}

function panoEngeli(state: GameState, c: Cevrimici): string | null {
  if (!c.profil) return 'Panoya yazmak için sicil kaydı gerekir.';
  if (!donemeGirebilir(state)) return 'Panoya rektör olunca yazılır.';
  if (c.profil.pano_kalici_sustur) return 'Panoya yazma izniniz kalıcı olarak kaldırıldı.';
  if (c.profil.pano_muted_until && Date.parse(c.profil.pano_muted_until) > Date.now()) {
    return `Panoya ${new Date(c.profil.pano_muted_until).toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })} tarihine kadar yazamazsınız.`;
  }
  return null;
}

function PanoYaz({ state, c, onSicil, onYazildi }: { state: GameState; c: Cevrimici; onSicil?: () => void; onYazildi: () => void }) {
  const [acik, setAcik] = useState(false);
  const [kategori, setKategori] = useState<Kategori | null>(null);
  const [metin, setMetin] = useState('');
  const [hata, setHata] = useState<string | null>(null);
  const [bekle, setBekle] = useState(false);
  const engel = panoEngeli(state, c);
  if (engel) {
    return (
      <div class="pano-yaz kapali">
        <span class="pano-etiket">Öğrenci Panosu</span>
        <p>{engel}</p>
        {!c.profil && onSicil && <button class="ikincil-dugme" onClick={onSicil}>Sicil kartı</button>}
      </div>
    );
  }
  if (!acik) {
    return (
      <button class="pano-yaz-ac" onClick={() => setAcik(true)}>
        <span class="pano-etiket">Öğrenci Panosu</span>
        <span>Panoya bir şey yaz</span>
      </button>
    );
  }
  const pii = kisiselVeriVar(metin);
  const gonder = async () => {
    if (!kategori) return;
    setBekle(true);
    setHata(null);
    try {
      await api.gonderiYaz(kategori, metin.trim());
      setMetin('');
      setKategori(null);
      setAcik(false);
      onYazildi();
    } catch (e) {
      setHata(hataMetni(e));
    } finally {
      setBekle(false);
    }
  };
  return (
    <div class="pano-yaz">
      <span class="pano-etiket">Öğrenci Panosu · @{c.profil!.nickname}</span>
      <div class="kategori-cipleri">
        {(Object.keys(KATEGORI_ADI) as Kategori[]).map((k) => (
          <button key={k} class={`kategori kategori-${k} ${kategori === k ? 'secili' : ''}`} onClick={() => setKategori(k)}>
            {KATEGORI_ADI[k]}
          </button>
        ))}
      </div>
      <textarea maxLength={METIN_AZAMI} rows={3} value={metin} onInput={(e) => setMetin(e.currentTarget.value)} placeholder="Kampüste neler oluyor?" />
      <div class="pano-yaz-alt">
        <small class={metin.length > METIN_AZAMI - 15 ? 'az-kaldi' : ''}>{metin.length}/{METIN_AZAMI}</small>
        <button class="ikincil-dugme" onClick={() => setAcik(false)}>Vazgeç</button>
        <button class="fiyat" disabled={bekle || !kategori || !metin.trim() || pii} onClick={gonder}>Gönder</button>
      </div>
      {pii && <p class="sicil-hata">Telefon, e-posta, kimlik numarası ya da bağlantı paylaşılamaz.</p>}
      {!kategori && metin && <p class="sicil-not">Bir kategori seçin.</p>}
      {hata && <p class="sicil-hata">{hata}</p>}
      <p class="sicil-not">Saatte bir gönderi. Üç bildirim alan yazı gizlenir.</p>
    </div>
  );
}

function PanoGonderi({ g, c, onGuncelle, onGizle }: { g: Gonderi; c?: Cevrimici; onGuncelle: (f: (g: Gonderi) => Gonderi) => void; onGizle: () => void }) {
  const [cekmece, setCekmece] = useState(false);
  const [bildirOnay, setBildirOnay] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const uye = !!c?.profil;
  const katil = async () => {
    if (!uye || g.ben || g.katildim) return;
    onGuncelle((x) => ({ ...x, katildim: true, katilim: x.katilim + 1 }));
    try {
      await api.etkilesim('post', g.id, 'agree');
    } catch (e) {
      setHata(hataMetni(e));
    }
  };
  const bildir = async () => {
    if (!bildirOnay) return setBildirOnay(true);
    try {
      await api.etkilesim('post', g.id, 'report');
      onGizle();
    } catch (e) {
      setHata(hataMetni(e));
    }
  };
  return (
    <li class={`pano-gonderi ${g.gundem ? 'gundem' : ''}`}>
      <div class="pano-cipler">
        <span class="pano-etiket">Öğrenci Panosu</span>
        <span class={`kategori kategori-${g.kategori}`}>{KATEGORI_ADI[g.kategori]}</span>
        {g.gundem && <span class="gundem-cip">Gündem</span>}
      </div>
      <div class="gonderen">
        <strong>@{g.rumuz}</strong> <span>{ago(Date.now(), Date.parse(g.zaman))}</span>
      </div>
      <p>{g.metin}</p>
      <div class="pano-eylem">
        <button class={`katil ${g.katildim ? 'secili' : ''}`} disabled={!uye || g.ben} onClick={katil}>
          Katılıyorum <b>{g.katilim}</b>
        </button>
        {uye && !g.ben && (
          <button class={`bildir ${bildirOnay ? 'onay' : ''}`} onClick={bildir}>
            {bildirOnay ? 'Emin misiniz?' : 'Bildir'}
          </button>
        )}
      </div>
      <button class={`yorum-serit ${cekmece ? 'acik' : ''}`} onClick={() => setCekmece(!cekmece)}>
        {g.yorum ? `${g.yorum} yorum` : 'Yorum yaz'}
      </button>
      {cekmece && <Yorumlar g={g} c={c} onYeni={() => onGuncelle((x) => ({ ...x, yorum: x.yorum + 1 }))} />}
      {hata && <p class="sicil-hata">{hata}</p>}
    </li>
  );
}

function Yorumlar({ g, c, onYeni }: { g: Gonderi; c?: Cevrimici; onYeni: () => void }) {
  const [liste, setListe] = useState<Yorum[] | null>(null);
  const [metin, setMetin] = useState('');
  const [hata, setHata] = useState<string | null>(null);
  const [bildirilen, setBildirilen] = useState<Set<number>>(new Set());
  const yukle = () => api.yorumlar(g.id).then(setListe).catch((e) => setHata(hataMetni(e)));
  useEffect(() => {
    void yukle();
  }, [g.id]);
  const yazabilir = !!c?.profil && !c.profil.pano_kalici_sustur;
  const pii = kisiselVeriVar(metin);
  const gonder = async () => {
    setHata(null);
    try {
      await api.yorumYaz(g.id, metin.trim());
      setMetin('');
      onYeni();
      await yukle();
    } catch (e) {
      setHata(hataMetni(e));
    }
  };
  const bildir = async (id: number) => {
    try {
      await api.etkilesim('comment', id, 'report');
      setBildirilen((s) => new Set(s).add(id));
    } catch (e) {
      setHata(hataMetni(e));
    }
  };
  return (
    <div class="cekmece">
      {liste === null ? (
        <p class="bos">Yorumlar yükleniyor</p>
      ) : !liste.length ? (
        <p class="bos">Henüz yorum yok.</p>
      ) : (
        <ul class="yorumlar">
          {liste.filter((y) => !bildirilen.has(y.id)).map((y) => (
            <li key={y.id}>
              <strong>@{y.rumuz}</strong> <span>{ago(Date.now(), Date.parse(y.zaman))}</span>
              <p>{y.metin}</p>
              {c?.profil && !y.ben && <button class="bildir kucuk" onClick={() => bildir(y.id)}>Bildir</button>}
            </li>
          ))}
        </ul>
      )}
      {yazabilir && (
        <div class="yorum-yaz">
          <input maxLength={METIN_AZAMI} value={metin} onInput={(e) => setMetin(e.currentTarget.value)} onKeyDown={(e) => e.key === 'Enter' && metin.trim() && !pii && void gonder()} placeholder="Yorum yaz" />
          <button class="fiyat" disabled={!metin.trim() || pii} onClick={gonder}>Yaz</button>
        </div>
      )}
      {pii && <p class="sicil-hata">Telefon, e-posta, kimlik numarası ya da bağlantı paylaşılamaz.</p>}
      {hata && <p class="sicil-hata">{hata}</p>}
    </div>
  );
}
