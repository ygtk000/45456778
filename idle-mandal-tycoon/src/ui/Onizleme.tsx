/**
 * Prolog önizlemesi: rektörlükte açılacak bir işin 15 saniyelik, bir kerelik tadımı.
 * Giriş → oyun (süreli) → sonuç. Süre biterse en düşük sonuç sayılır.
 */
import { useEffect, useState } from 'preact/hooks';
import Decimal from 'break_infinity.js';
import type { OnizlemeDef } from '../data/onizleme';
import { onizlemeOdulu, sicaklikSkoru } from '../engine/onizleme';
import { formatNumber } from '../engine/format';
import { Chibi } from './Chibi';

interface Props {
  def: OnizlemeDef;
  stage: number;
  onBitir: (skor: number) => void;
}

export function Onizleme({ def, stage, onBitir }: Props) {
  const [evre, setEvre] = useState<'giris' | 'oyun' | 'sonuc'>('giris');
  const [kalan, setKalan] = useState(def.sure);
  const [skor, setSkor] = useState(0);
  const [cevap, setCevap] = useState('');
  const [t, setT] = useState(1100);
  // Seçenekler karışık sırada: doğru cevap hep ilk sırada durmasın.
  const [secenekler] = useState(() => [...(def.secenekler ?? [])].sort(() => Math.random() - 0.5));

  useEffect(() => {
    if (evre !== 'oyun') return;
    const id = window.setInterval(() => setKalan((k) => Math.max(0, +(k - 0.1).toFixed(1))), 100);
    return () => window.clearInterval(id);
  }, [evre]);

  const bitir = (s: number, metin: string) => {
    setSkor(s);
    setCevap(metin);
    setEvre('sonuc');
  };

  useEffect(() => {
    if (evre !== 'oyun' || kalan > 0) return;
    if (def.tur === 'sicaklik') {
      const s = sicaklikSkoru(def, t);
      bitir(s, sicaklikCevap(s));
    } else {
      const en = [...(def.secenekler ?? [])].sort((a, b) => a.skor - b.skor)[0];
      bitir(en?.skor ?? 0, `Süre doldu. ${en?.cevap ?? ''}`);
    }
  }, [kalan <= 0, evre]);

  return (
    <div class="modal" role="dialog" aria-modal="true" aria-label={def.ad}>
      <div class="modal-kart onizleme-kart">
        <div class="modal-hasan">
          <Chibi stage={stage} size={130} />
        </div>
        <h2 class="serit serit-buyuk">{def.ad}</h2>
        <span class="onizleme-etiket">Önizleme · {def.sure} sn · bir kez</span>
        {evre === 'giris' && (
          <>
            <p class="modal-metin">{def.giris}</p>
            <p class="onizleme-ileride">{def.ileride}</p>
            <button class="altin-dugme" onClick={() => setEvre('oyun')}>
              Başla
            </button>
          </>
        )}
        {evre === 'oyun' && (
          <>
            <div class="oyun-sure" aria-label="Kalan süre">
              <div style={{ width: `${(kalan / def.sure) * 100}%` }} />
              <span>{Math.ceil(kalan)} sn</span>
            </div>
            {def.tur === 'secim' ? (
              <div class="onizleme-secim">
                <article class="onizleme-mesaj">
                  <small>{def.icerik?.kimden}</small>
                  <p>{def.icerik?.metin}</p>
                </article>
                {secenekler.map((s) => (
                  <button class="onizleme-secenek" onClick={() => bitir(s.skor, s.cevap)}>
                    {s.metin}
                  </button>
                ))}
              </div>
            ) : (
              <div class="onizleme-firin">
                <div class="onizleme-kadran" style={{ '--isi': `${((t - 800) / 1000) * 100}%` }}>
                  <strong>{t} °C</strong>
                </div>
                <input
                  type="range"
                  min={800}
                  max={1800}
                  step={10}
                  value={t}
                  aria-label="Fırın sıcaklığı"
                  onInput={(e) => setT(+(e.target as HTMLInputElement).value)}
                />
                <button
                  class="altin-dugme"
                  onClick={() => {
                    const s = sicaklikSkoru(def, t);
                    bitir(s, sicaklikCevap(s));
                  }}
                >
                  Ateşle
                </button>
              </div>
            )}
          </>
        )}
        {evre === 'sonuc' && (
          <>
            <p class="modal-metin">{cevap}</p>
            <p class="oyun-odul">+{formatNumber(new Decimal(onizlemeOdulu(def, skor)))} Bilgi</p>
            <button class="altin-dugme" onClick={() => onBitir(skor)}>
              Anılara yaz
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function sicaklikCevap(s: number): string {
  if (s >= 0.85) return 'Numune pürüzsüz çıktı. Teknisyen çayını bıraktı: "Lovely."';
  if (s >= 0.4) return 'Numunede ince bir çatlak. Teknisyen omuz silkti: "Not bad."';
  return 'Numune ikiye ayrıldı. Teknisyen yeni bir çay koydu. Uzun bir gece olacak.';
}
