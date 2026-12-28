/**
 * Ses paneli: Müzik ve Efekt için ayrı aç/kapa ve düzey. Ayarlar tarayıcıda (localStorage) tutulur,
 * kayıt dosyasına girmez. Düzey çubuğu pahlı dilimlerden oluşur (düz form kaydırıcısı yerine).
 */
import { efekt, useSesAyar, type SesAyar } from '../ses';
import { useMod, type Mod } from './tema';
import { Ikon, type IkonAdi } from './Ikon';

const DILIM = 10;

function Duzey({ deger, etkin, etiket, onDegis }: { deger: number; etkin: boolean; etiket: string; onDegis: (v: number) => void }) {
  const n = Math.round(deger * DILIM);
  const tus = (e: KeyboardEvent) => {
    const hedef =
      e.key === 'ArrowRight' || e.key === 'ArrowUp' ? n + 1
      : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? n - 1
      : e.key === 'Home' ? 0
      : e.key === 'End' ? DILIM
      : null;
    if (hedef === null) return;
    e.preventDefault();
    onDegis(Math.max(0, Math.min(DILIM, hedef)) / DILIM);
  };
  return (
    <div
      class={`ses-duzey ${etkin ? '' : 'sonuk'}`}
      role="slider"
      tabIndex={0}
      aria-label={`${etiket} düzeyi`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={n * 10}
      aria-valuetext={`%${n * 10}`}
      onKeyDown={tus}
    >
      {Array.from({ length: DILIM }, (_, i) => (
        <span
          key={i}
          class={`dilim ${i < n ? 'dolu' : ''}`}
          style={{ height: `${40 + i * 6}%` }}
          aria-hidden="true"
          onClick={() => onDegis((i + 1 === n ? i : i + 1) / DILIM)}
        />
      ))}
      <b aria-hidden="true">%{n * 10}</b>
    </div>
  );
}

function Satir({ ikon, ad, acik, duzey, onAcik, onDuzey }: { ikon: IkonAdi; ad: string; acik: boolean; duzey: number; onAcik: (v: boolean) => void; onDuzey: (v: number) => void }) {
  return (
    <div class={`ses-satir ${acik ? 'acik' : ''}`}>
      <div class="ses-ust">
        <span class="ses-tas">
          <Ikon ad={ikon} boyut={20} />
        </span>
        <strong>{ad}</strong>
        <button class={`ses-anahtar ${acik ? 'acik' : ''}`} role="switch" aria-checked={acik} aria-label={ad} data-ses onClick={() => onAcik(!acik)}>
          <span>{acik ? 'Açık' : 'Kapalı'}</span>
          <i />
        </button>
      </div>
      <Duzey deger={duzey} etkin={acik} etiket={ad} onDegis={onDuzey} />
    </div>
  );
}

const MODLAR: { id: Mod; ad: string }[] = [
  { id: 'sistem', ad: 'Telefon gibi' },
  { id: 'acik', ad: 'Açık' },
  { id: 'koyu', ad: 'Koyu' },
];

function Gorunum() {
  const [mod, setMod] = useMod();
  return (
    <div class="gorunum" role="radiogroup" aria-label="Görünüm">
      <strong>Görünüm</strong>
      <div class="gorunum-sec">
        {MODLAR.map((m) => (
          <button key={m.id} role="radio" aria-checked={mod === m.id} class={mod === m.id ? 'secili' : ''} onClick={() => setMod(m.id)}>
            {m.ad}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SesAyarlari() {
  const [a, ayarla] = useSesAyar();
  // Efekt düzeyi ya da anahtarı değişince yeni düzeyde kısa bir örnek çalar.
  const efektAyarla = (k: Partial<SesAyar>) => {
    ayarla(k);
    efekt('secim');
  };
  return (
    <div class="ses-ayar">
      <Gorunum />
      <Satir ikon="muzik" ad="Müzik" acik={a.muzik} duzey={a.muzikDuzey} onAcik={(v) => ayarla({ muzik: v })} onDuzey={(v) => ayarla({ muzikDuzey: v, muzik: v > 0 ? true : a.muzik })} />
      <Satir ikon="ses" ad="Efektler" acik={a.efekt} duzey={a.efektDuzey} onAcik={(v) => efektAyarla({ efekt: v })} onDuzey={(v) => efektAyarla({ efektDuzey: v, efekt: v > 0 ? true : a.efekt })} />
      <p class="ses-not">Ayarlar bu cihazda saklanır. Sekme arka plana geçince ses durur.</p>
    </div>
  );
}
