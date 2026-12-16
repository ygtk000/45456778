/**
 * Hikâye Bilgi ödülleri (hikâye defteri 7.2 / 7.3). Motor sahne, sınav ve kapanış ödülünü buradan öder;
 * yazar yalnız iz kapısı (`iz`, $S) ve karanlık seçenek (`karanlik`, $D) değerlerini `etki.bilgi`ye yazar.
 *
 * G = bölümün eski hedefi ("yeterli" yolun toplamı):
 * - sahne: 0,04 G, kapanış dışında girilen her sahnede
 * - sinav: ana sınav kademesine göre 0,80 / 0,30 / 0 G
 * - kapanis: ana sınavın kademesine göre (parlak, yeterli) 0,15 G · zayıf 0,05 G
 * - iz: 0,05 G ($S) · karanlik: 0,20 G ($D)
 */
import type { Kademe } from './tipler';

export interface BilgiOdul {
  sahne: number;
  sinav: Record<Kademe, number>;
  kapanis: { iyi: number; zayif: number };
  /** Ödül ve kapanış kademesini belirleyen ana sınav. */
  anaSinav: string;
  /** Ana sınavın yerine geçen tekrar sınavı: kaydı varsa kapanış ödülü onun kademesine göre (lise.sinav2). */
  tekrarSinav?: string;
  /** Ana sınav dışındaki ödüllü sınavlar (tekrar sınavı ve küçük sınavlar). */
  ekSinav?: Record<string, Record<Kademe, number>>;
  /** Yazarın seçeneklere yazdığı değerler: iz kapısı ($S) ve karanlık seçenek ($D). */
  iz: number;
  karanlik: number;
}

export const BILGI_ODUL: Record<string, BilgiOdul> = {
  eskisehir: {
    sahne: 5, sinav: { parlak: 96, yeterli: 36, zayif: 0 }, kapanis: { iyi: 18, zayif: 6 },
    anaSinav: 'eskisehir.radyo', iz: 6, karanlik: 24,
  },
  lise: {
    sahne: 120, sinav: { parlak: 2400, yeterli: 900, zayif: 0 }, kapanis: { iyi: 450, zayif: 150 },
    anaSinav: 'lise.sinav', tekrarSinav: 'lise.sinav2',
    // Tekrar sınavı en çok "yeterli" öder: parlak 0,30 G, yeterli 0,15 G.
    ekSinav: { 'lise.sinav2': { parlak: 900, yeterli: 450, zayif: 0 } },
    iz: 150, karanlik: 600,
  },
  odtu: {
    sahne: 3200, sinav: { parlak: 64000, yeterli: 24000, zayif: 0 }, kapanis: { iyi: 12000, zayif: 4000 },
    anaSinav: 'odtu.isil_islem', iz: 4000, karanlik: 16000,
  },
  newcastle: {
    sahne: 8e4, sinav: { parlak: 1.6e6, yeterli: 6e5, zayif: 0 }, kapanis: { iyi: 3e5, zayif: 1e5 },
    anaSinav: 'newcastle.savunma',
    // İlk ateşleme küçük sınavdır: 0,05 G / 0,02 G / 0.
    ekSinav: { 'newcastle.atesleme': { parlak: 1e5, yeterli: 4e4, zayif: 0 } },
    iz: 1e5, karanlik: 4e5,
  },
  docentlik: {
    sahne: 2e6, sinav: { parlak: 4e7, yeterli: 1.5e7, zayif: 0 }, kapanis: { iyi: 7.5e6, zayif: 2.5e6 },
    anaSinav: 'docentlik.hakem', iz: 2.5e6, karanlik: 1e7,
  },
  sabanci: {
    sahne: 4.8e7, sinav: { parlak: 9.6e8, yeterli: 3.6e8, zayif: 0 }, kapanis: { iyi: 1.8e8, zayif: 6e7 },
    anaSinav: 'sabanci.kriz', iz: 6e7, karanlik: 2.4e8,
  },
  yok: {
    sahne: 1.2e9, sinav: { parlak: 2.4e10, yeterli: 9e9, zayif: 0 }, kapanis: { iyi: 4.5e9, zayif: 1.5e9 },
    anaSinav: 'yok.mevzuat', iz: 1.5e9, karanlik: 6e9,
  },
  tubitak: {
    sahne: 3.2e10, sinav: { parlak: 6.4e11, yeterli: 2.4e11, zayif: 0 }, kapanis: { iyi: 1.2e11, zayif: 4e10 },
    anaSinav: 'tubitak.butce', iz: 4e10, karanlik: 1.6e11,
  },
};
