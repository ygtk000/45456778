/** Hikâyeli prologun ortak tipleri. Bölüm, sahne ve seçim tipleri sonraki adımda buraya eklenecek. */

/** Bir sınav anının sonuç kademesi; hikâyenin hangi dala sapacağını belirler. */
export type Kademe = 'parlak' | 'yeterli' | 'zayif';

/** Sınav anı türleri; her bölümün kendi beceri sınavı vardır. */
export type SinavTur = 'hafiza' | 'cokluSecim' | 'sicaklik' | 'savunma' | 'eslestir' | 'sirala' | 'mevzuat' | 'butce';
