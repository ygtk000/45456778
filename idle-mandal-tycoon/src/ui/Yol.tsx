import { CHAPTERS } from '../data/prolog';
import { RECTOR_CHAPTER } from '../data/rektor';
import { ROZETLER } from '../data/koleksiyon';
import { HOLDING_ESIK } from '../data/holding';
import { VAKIF_ESIK } from '../data/vakif';
import { YOL_ESIK, YOL_IDLERI } from '../data/yol';
import { isRector } from '../engine/game';
import { tanisildi } from '../engine/golge';
import { herhangiAcik } from '../engine/isletme';
import { meydanAcik } from '../engine/koleksiyon';
import { rozetSayisi } from '../engine/bonus';
import type { GameState } from '../engine/state';
import { Chibi } from './Chibi';
import { Ikon, IkonAdi } from './Ikon';

interface Adim {
  id: string;
  ad: string;
  ikon: IkonAdi;
  /** Ne açar (bir satır). */
  ne: string;
  /** Nasıl açılır. */
  sart: string;
  tamam: boolean;
}

/** Oyunun bütün haritası: her adım bir kez açılınca açık sayılır (katman sıfırlamaları geri almaz). */
function adimlar(state: GameState): Adim[] {
  const y = state.yol;
  const holding = state.holding.sayi > 0 || state.holding.toplam > 0 || y.sayi > 0;
  const vakif = state.vakif.sayi > 0 || state.vakif.toplam > 0 || holding;
  const miras = state.miras.toplam > 0 || vakif;
  const rektor = isRector(state) || miras;
  return [
    { id: 'isletme', ad: 'İşletmeler', ikon: 'portfoy', ne: 'Kantin, arsa, çiftlik: TL ile ikinci bir ekonomi', sart: 'Rektörken portföyden ilk işletmeyi aç', tamam: herhangiAcik(state) || miras },
    { id: 'golge', ad: 'Gölge hat', ikon: 'tuccar', ne: 'Tüccar, kara kasa, riskli işler ve denetim', sart: 'Bir işletme açınca kapıyı biri çalar', tamam: tanisildi(state) || state.miras.golgeAcik },
    { id: 'miras', ad: 'Yeni hayat', ikon: 'miras', ne: 'Miras Puanı, kalıcı ağaç, hayaletler', sart: 'Rektörken Miras Puanı biriktir', tamam: miras },
    { id: 'meydan', ad: 'Meydan okumalar', ikon: 'yildiz', ne: 'Kurallı hayatlar, kalıcı ödüller', sart: 'İlk Miras Puanından sonra açılır', tamam: meydanAcik(state) },
    { id: 'vakif', ad: 'Vakıf', ikon: 'vakif', ne: 'Burs fonu, bursiyerler, mezunlar, emekli hayaletler', sart: `Bir dönemde ${VAKIF_ESIK} MP biriktir`, tamam: vakif },
    { id: 'holding', ad: 'Holding', ikon: 'holding', ne: 'Dört yeni şirket, birleşmeler, yönetim kurulu', sart: `Bir dönemde ${HOLDING_ESIK} VP biriktir`, tamam: holding },
    { id: 'yol', ad: 'Üç yol', ikon: 'catal', ne: 'Uluslararası, Bilim Devleti ya da Gölge İmparatorluğu', sart: `Bir dönemde ${YOL_ESIK} Hisse biriktir`, tamam: y.sayi > 0 },
    { id: 'final', ad: 'Yol finali', ikon: 'nisan', ne: 'Yolun hikâye finali, aydınlık ya da karanlık', sart: 'Bir yolun sekiz projesini bitir', tamam: YOL_IDLERI.some((i) => y.final[i]) },
    { id: 'sonsuz', ad: 'Sonsuz mod', ikon: 'dongu', ne: 'Bitmeyen projeler, büyüyen yol seviyesi', sart: 'Bir yolun finalinden sonra', tamam: YOL_IDLERI.some((i) => (y.sonsuz[i] ?? 0) > 0) },
    { id: 'koleksiyon', ad: 'Bütün koleksiyon', ikon: 'rozet', ne: `${rozetSayisi(state)}/${ROZETLER.length} rozet`, sart: 'Bütün rozetleri topla', tamam: rozetSayisi(state) >= ROZETLER.length },
  ].map((a) => ({ ...a, tamam: a.tamam && (a.id === 'isletme' || a.id === 'golge' ? rektor : true) })) as Adim[];
}

/** Hayat yolu: Eskişehir'den rektörlüğe evreler, sonra oyunun bütün haritası (kilitliler şartıyla). */
export function Yol({ state }: { state: GameState }) {
  const evreler = [...CHAPTERS.map((c) => ({ id: c.id, title: c.title, stage: c.stage })), { id: RECTOR_CHAPTER.id, title: RECTOR_CHAPTER.title, stage: RECTOR_CHAPTER.stage }];
  const harita = adimlar(state);
  const sira = harita.findIndex((a) => !a.tamam);
  const rektor = isRector(state) || state.miras.toplam > 0;
  return (
    <>
      <ol class="hayat-yolu">
        {evreler.map((c, i) => {
          const durum = rektor || i < state.chapter ? 'bitti' : i === state.chapter ? 'simdi' : 'gelecek';
          const simdi = i === state.chapter;
          return (
            <li key={c.id} class={`durak durak-${simdi ? 'simdi' : durum}`}>
              <span class="durak-yuz">
                <Chibi stage={c.stage} size={52} animated={false} face />
              </span>
              <span class="durak-ad">{c.title}</span>
              {simdi && <span class="durak-etiket">Şimdi</span>}
            </li>
          );
        })}
      </ol>
      <h3 class="panel-ara">Rektörlükten sonra</h3>
      <ol class="yol-haritasi">
        {harita.map((a, i) => {
          const durum = a.tamam ? 'acik' : i === sira ? 'sirada' : 'kilitli';
          return (
            <li key={a.id} class={`harita-adim harita-${durum}`}>
              <span class="harita-ikon">
                <Ikon ad={durum === 'kilitli' ? 'kilit' : a.ikon} boyut={18} />
              </span>
              <span class="harita-metin">
                <strong>{a.ad}</strong>
                <small>{a.tamam ? a.ne : a.sart}</small>
              </span>
              <span class="harita-etiket">{durum === 'acik' ? 'Açık' : durum === 'sirada' ? 'Sırada' : 'Kilitli'}</span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
