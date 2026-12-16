# Hikâyeli Prolog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Çocukluktan rektörlüğe giden tıklamalı prologu; seçimli sahne zinciri, kişilik izleri, tanıdıklar ve sınav anlarıyla dallanan, tek oturumluk (1–2 saat) bir hikâyeye çevirmek.

**Architecture:** Sahneler `src/data/hikaye/<bolum>.ts` dosyalarında saf veri. Saf motor `src/engine/hikaye.ts` sıradaki sahneyi seçer, seçimleri ve sınav sonuçlarını uygular, bölümü bitirir ve prolog sonunda "kariyer birikimi"ni (rektörlüğün Bilgi temeli) hesaplar. Sınav anlarının puanlaması `src/engine/sinav.ts`, arayüzü `src/ui/SinavAni.tsx`. Hikâye ekranı `src/ui/Hikaye.tsx`. Prologda tıklama ekonomisi ve prolog yükseltmeleri kalkar.

**Tech Stack:** Preact, TypeScript, Vite 8, Vitest 5, break_infinity Decimal. Yeni bağımlılık yok.

**Spec:** `docs/superpowers/specs/2026-12-14-hikayeli-prolog-design.md`

## Global Constraints

- Hiçbir yerde "kurgudur" tipi ibare yok; hukuki çekince yapılmaz. Hasan gerçek adıyla. Hasan dışındaki tekrar eden kişiler kurgusal, gerçek kişi adı yok; kurumlar gerçek adıyla.
- Ton: resmi dil + ironi. Bir sahne sayfası 2–4 cümle (telefonda bir ekran).
- Arayüz: keskin modern kabuk, sıcak TFT-chibi sahne; düz web formu yok, emoji yok.
- Duraklar sabit: Eskişehir → Lise → ODTÜ Metalurji → Newcastle (seramik doktorası) → Doçentlik/Profesörlük → Sabancı rektör yardımcılığı → YÖK → TÜBİTAK → İTÜ rektörlüğü. `CHAPTERS` dizisinin sırası, `id`, `title`, `stage` değerleri aynı kalır.
- Bölüm başına bir oyunda 8–12 sahne görülür; bölümde 18–30 sahne yazılır; kapanış sahnesi en az 3 varyant; en az 3 anlamlı seçim ve en az 1 sınav anı.
- Kariyer birikimi: ortalama yol ≈ bugünkü botun rektörlüğe varıştaki Bilgi/sn, tık gücü ve eldeki Bilgi (Task 1 ölçümü); en iyi yol ≤ 2×, en zayıf yol ≥ 0,5×.
- Prolog tek başına MP getirmez (MP_BILGI_ESIK 14 korunur).
- Prolog seçimleri `karar` sayacına sayılmaz.
- Yayın: sekiz bölüm, kayıt taşıma ve denge ölçümü bitince tek seferde `main`'e. Eski/yeni prolog karışık modu yazılmaz. Çalışma dalı `claude/determined-pasteur-jtui6o`.
- Commit mesajları şu iki satırla biter:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
  `Claude-Session: https://claude.ai/code/session_012Lx7qgwtdSwsfU8dVsRBLX`
- Doğrulama komutları: `npx tsc --noEmit -p .`, `npx vitest run`, `npm run build`.

## Review Focus

1. **Prolog ortasında kapatıp açma / çevrimdışı dönüş:** oyuncu bir sahnenin ortasında ya da sınav anında çıkarsa, açınca aynı sahnenin başına döner; sınav anı yarıda kaldıysa yeniden başlar (sonuç kaydedilmemiş). Test: Task 3.
2. **Hiçbir seçeneği açık olmayan sahne:** izler/bayraklar yüzünden bütün seçenekleri kilitli kalan sahne oyuncuyu kilitler. Her sahnede koşulsuz en az bir seçenek ya da "Devam" bulunmalı. Test: Task 4 doğrulayıcısı.
3. **Vakıf/holding/yol sıfırlamasından sonra prologu geçme:** `miras.hayat` 1'e dönse de kayıtlı yol varsa "Prologu geç" görünür. Test: Task 3.
4. **Eski kayıt prolog ortasında, yükseltmeleri alınmış:** taşınınca prolog yükseltmeleri silinir, Bilgi kalır, rektörlük ekonomisi iki kez sayılmaz. Test: Task 2.
5. **Meydan okuma sürerken karanlık seçim:** Temiz el sürerken vicdanı 0'ın altına indirecek seçenekte uyarı etiketi görünür ve seçilirse meydan okuma bugünkü kuralla bozulur. Test: Task 5.

---

## Dosya yapısı

| Dosya | Sorumluluk |
|---|---|
| `src/data/hikaye/tipler.ts` (yeni) | Sahne, seçenek, koşul, etki, sınav, tanıdık, yol kaydı tipleri |
| `src/data/hikaye/tanidiklar.ts` (yeni) | Tanıdık kadrosu ve rektörlükteki kartları |
| `src/data/hikaye/<bolum>.ts` (8 yeni) | Her bölümün sahneleri: `eskisehir`, `lise`, `odtu`, `newcastle`, `docentlik`, `sabanci`, `yok`, `tubitak` |
| `src/data/hikaye/index.ts` (yeni) | `BOLUM_SAHNELERI: Record<string, BolumHikaye>` |
| `src/data/hikaye/sinav.ts` (yeni) | Sınav anı içerikleri (lise soru havuzu, jüri soruları, hakem eşleşmeleri, gündem, mevzuat, projeler) |
| `src/engine/hikaye.ts` (yeni) | Saf hikâye motoru |
| `src/engine/sinav.ts` (yeni) | Sınav anlarının saf puanlaması ve kademe |
| `src/engine/hikaye.test.ts`, `src/engine/sinav.test.ts`, `src/data/hikaye/hikaye.test.ts` (yeni) | Motor, puanlama ve bütün grafiklerin doğrulanması |
| `src/ui/Hikaye.tsx` (yeni) | Sahne kartı, seçenekler, bölüm kapısı, bölüm sonu özeti, prologu geç |
| `src/ui/SinavAni.tsx` (yeni) | Sekiz sınav anı bileşeni |
| `src/engine/state.ts`, `src/engine/save.ts` | Yeni alanlar, SAVE_VERSION 10, taşıma |
| `src/engine/game.ts`, `src/engine/bonus.ts` | Kariyer birikimi `rates()`'e; `prologCarpani` kalkar; Kestirme yolun yeni anlamı |
| `src/data/prolog.ts` | Prolog bölümlerinin `upgrades` dizileri boşalır; `goal` kullanılmaz |
| `src/engine/miras.ts`, `src/data/miras.ts` | Hayat kartları kalkar; hayalet tipi izlerden |
| `src/engine/onizleme.ts`, `src/data/onizleme.ts` | Tetik kalkar; önizlemeler sahne olur |
| `src/engine/rektor.ts` | Tanıdık kartları olay havuzuna |
| `src/App.tsx`, `src/ui/Kumanda.tsx`, `src/ui/Miras.tsx`, `src/ui/UcYol.tsx` | Prologda hikâye ekranı; ana eylem ve yükseltme rafı yalnızca rektörlükte; Hayat defteri |
| `tools/denge/oyuncu.ts` | Hikâye botu |

---

### Task 1: Taban ölçümü (bugünkü prolog sonu)

**Files:**
- Modify: `tools/denge/oyuncu.ts` (rektörlüğe varış anında kayıt)
- Create: `design/balance/2026-12-14-prolog-taban.md`

**Interfaces:**
- Produces: `PROLOG_TABAN_HEDEF` değerleri (Task 3 `src/data/hikaye/tipler.ts` içinde sabit olarak kullanır): `{ bilgiSn: number; tik: number; bilgi: number }` (çarpansız ham değerler: `owned` prolog yükseltmelerinden gelen `perSecond`, `perClick`, ve rektörlüğe geçişteki `state.bilgi`).

- [ ] **Step 1:** `oynat()` içinde `isRector(s)` ilk kez true olduğunda (hayat başına bir kez) `Sonuc`'a `{ hayat, gercekSaat, bilgiSn, tik, bilgi }` satırı ekle. Ham değerleri prolog yükseltmelerinden hesapla: `CHAPTERS.flatMap(c => c.upgrades)` üzerinden `amount * owned`.
- [ ] **Step 2:** Çalıştır: `GUN=20 TOHUM=2 ETIKET=prolog-taban npx vitest run -c tools/denge/vitest.config.ts`. Beklenen: `tools/denge/cikti/prolog-taban.jsonl` oluşur.
- [ ] **Step 3:** Arketip başına 1. hayat ve 2.+ hayat medyanlarını `design/balance/2026-12-14-prolog-taban.md`'ye yaz (tablo: arketip × {süre, bilgiSn, tik, bilgi}). Ortalama arketip 1. hayat medyanı `PROLOG_TABAN_HEDEF` olur.
- [ ] **Step 4:** Commit ("Prolog sonu taban ölçümü").

---

### Task 2: Tipler, durum ve kayıt taşıma

**Files:**
- Create: `src/data/hikaye/tipler.ts`
- Modify: `src/engine/state.ts`, `src/engine/save.ts`, `src/data/prolog.ts`
- Test: `src/engine/hikaye.test.ts` (taşıma bölümü)

**Interfaces:**
- Produces (`src/data/hikaye/tipler.ts`):
  ```ts
  export type IzId = 'merak' | 'disiplin' | 'cevre' | 'hirs';
  export type Kademe = 'parlak' | 'yeterli' | 'zayif';
  export type TanidikId = 'cocukluk' | 'ogretmen' | 'labArkadasi' | 'danisman' | 'rakip' | 'mutevelli' | 'burokrat' | 'gencArastirmaci';
  export type SinavTur = 'hafiza' | 'cokluSecim' | 'sicaklik' | 'savunma' | 'eslestir' | 'sirala' | 'mevzuat' | 'butce';
  export interface Kosul { iz?: Partial<Record<IzId, number>>; izEnCok?: Partial<Record<IzId, number>>; bayrak?: string[]; bayrakYok?: string[]; tanidik?: Partial<Record<TanidikId, number>>; kademe?: { sinav: string; kademe: Kademe[] }; vicdanEnAz?: number; vicdanEnCok?: number; hayatEnAz?: number }
  export interface Etki { iz?: Partial<Record<IzId, number>>; bayrak?: string[]; tanidik?: Partial<Record<TanidikId, number>>; vicdan?: number; bilgi?: number; sevilirlik?: number; sayginlik?: number; tl?: number }
  export interface Secenek { id: string; metin: string; kosul?: Kosul; etki?: Etki; sonuc?: string; sonraki: string }
  export interface Sahne { id: string; kisi?: TanidikId | 'hasan' | string; ruh?: 'mutlu' | 'gururlu' | 'saskin' | 'yorgun'; sayfalar: string[]; kosul?: Kosul; secenekler?: Secenek[]; sinav?: { id: string; tur: SinavTur; parametre: Record<string, unknown>; sonraki: Record<Kademe, string> }; sonraki?: string; cikis?: boolean; ani?: string }
  export interface BolumHikaye { bolum: string; giris: string; sahneler: Sahne[]; /** kapanış sahnesi id'leri, koşula göre ilk uyan seçilir */ kapanis: string[] }
  export interface YolKaydi { secim: Record<string, string>; kademe: Record<string, Kademe> }
  export interface HikayeState { sahne: string | null; iz: Record<IzId, number>; bayrak: string[]; tanidik: Partial<Record<TanidikId, number>>; yol: YolKaydi; bolumBilgi: number; birikim: { bilgiSn: number; tik: number }; geciliyor: boolean }
  export interface HikayeKalici { gorulen: Record<string, true>; kapanis: Record<string, true>; tanidik: Partial<Record<TanidikId, true>>; sonYol: YolKaydi | null }
  ```
  Bir `Sahne`, `secenekler`, `sinav` ya da `sonraki`'den tam olarak birini taşır (`cikis: true` olanlar `sonraki`siz olabilir).
- Produces (`state.ts`): `GameState.hikaye: HikayeState`, `KoleksiyonState.hikaye: HikayeKalici`, `Hayalet.yol?: YolKaydi`, `yeniHikaye(): HikayeState`, `yeniHikayeKalici(): HikayeKalici`, `SAVE_VERSION = 10`.

- [ ] **Step 1: Failing tests** (`src/engine/hikaye.test.ts`, describe "kayıt"):
  - `newGame(0).hikaye` → `{ sahne: null, iz: {merak:0,disiplin:0,cevre:0,hirs:0}, bayrak: [], tanidik: {}, yol: {secim:{},kademe:{}}, bolumBilgi: 0, birikim: {bilgiSn:0,tik:0}, geciliyor: false }`.
  - Serialize/deserialize gidiş-dönüşü `hikaye` ve `koleksiyon.hikaye`yi korur.
  - v9 kaydı, `chapter: 2`, `owned: { 'soru-bankasi': 3, etut: 2, 'islak-imza': 0 }`, `bilgi: '5000'`, `hayat.kartlar: { eskisehir: 'egitim', lise: 'karanlik' }` → taşınınca `chapter === 2`, `owned['soru-bankasi']` ve `owned.etut` yok, `bilgi.eq(5000)`, `hikaye.sahne === null`, `hikaye.iz.merak === 1`, `hikaye.birikim` = `ortalamaBirikim(2)` (Task 3), vicdan değişmez.
  - v9 kaydı rektörlükte (`chapter: CHAPTERS.length`) → `owned` aynen kalır, `hikaye.birikim` sıfır.
- [ ] **Step 2:** `npx vitest run src/engine/hikaye.test.ts` → FAIL.
- [ ] **Step 3:** Tipleri, state alanlarını, `SAVE_VERSION = 10` ve `save.ts` taşımasını yaz. Kart → iz çevirisi: egitim → merak +1, mentor → cevre +1, sans → hirs +1, karanlik → değişiklik yok (vicdan zaten uygulanmış). `src/data/prolog.ts`: prolog bölümlerinin `upgrades: []` olur, `goal` alanı ve `intro/outro` kalır (artık kullanılmaz ama tip bozulmasın; `ChapterDef.goal` opsiyonel yapılabilir).
- [ ] **Step 4:** Testler PASS; `npx tsc --noEmit -p .` temiz (bozulan eski testler Task 3'te ele alınır; bu adımda yalnızca derleme hataları düzeltilir).
- [ ] **Step 5:** Commit.

---

### Task 3: Hikâye motoru

**Files:**
- Create: `src/engine/hikaye.ts`
- Modify: `src/engine/game.ts`, `src/engine/bonus.ts`, `src/data/miras.ts` (Kestirme yol açıklaması), `src/engine/step.ts` (onizlemeTetik çağrısı kalkar)
- Test: `src/engine/hikaye.test.ts`; eski testler: `engine.test.ts`, `cekirdek.test.ts`, `tempo.test.ts`, `miras.test.ts`

**Interfaces:**
- Consumes: Task 2 tipleri; `BOLUM_SAHNELERI` (Task 4 oluşturur; bu task test fikstürü olarak kendi küçük `BolumHikaye`'sini motor fonksiyonlarına parametreyle verir).
- Produces (`src/engine/hikaye.ts`):
  ```ts
  export function kosulTutar(state: GameState, k?: Kosul): boolean
  export function aktifSahne(state: GameState, bolum?: BolumHikaye): Sahne | null
  export function hikayeBaslat(state: GameState, bolum?: BolumHikaye): GameState   // sahne = giris
  export function acikSecenekler(state: GameState, s: Sahne): Secenek[]
  export function secimYap(state: GameState, secenekId: string, bolum?: BolumHikaye): GameState
  export function devam(state: GameState, bolum?: BolumHikaye): GameState          // secenek/sinav'sız sahne
  export function sinavBitir(state: GameState, kademe: Kademe, bolum?: BolumHikaye): GameState
  export function bolumBitir(state: GameState): GameState                         // cikis sahnesinde: chapter+1, gorulen/kapanis kaydı; son bölümde prologBitir
  export function prologBitir(state: GameState): GameState                        // birikim kesinleşir, statlar, sonYol, rektorluk başlar
  export function kariyerBirikimi(state: GameState): { bilgiSn: number; tik: number; bilgi: number }
  export function ortalamaBirikim(bolumSayisi: number): { bilgiSn: number; tik: number }
  export function gecilebilir(state: GameState): boolean                          // koleksiyon.hikaye.sonYol !== null && !isRector
  export function prologuGec(state: GameState): GameState                         // kalan bölümleri sonYol'a göre oynar
  export function gorulduMu(state: GameState, sahneId: string): boolean
  export function hayatDefteri(state: GameState): { bolum: string; gorulen: number; toplam: number; kapanis: number; kapanisToplam: number }[]
  ```
  Sahne kimlikleri bütün bölümlerde tekildir; kimlik önüne bölüm adı konur (`eskisehir.radyo`).

- [ ] **Step 1: Failing tests** (fikstür: 6 sahnelik bir bölüm: giriş → seçim (A: merak+1, B: disiplin+1 ve bayrak "maç") → sınav (parlak/yeterli/zayıf üç ayrı sahneye) → kapanış varyantları (merak≥1 olan, bayrak "maç" olan, koşulsuz)):
  - `hikayeBaslat` sonra `aktifSahne().id === giris`.
  - Kilitli seçenek `acikSecenekler`'de yok; `secimYap` kilitli ya da bilinmeyen id'de state'i aynen döndürür.
  - `secimYap` etkileri uygular (iz, bayrak, tanıdık, vicdan, Bilgi `bilgi` + `hayat.bilgi`ye, sevilirlik/saygınlık `clampStat`, tl) ve `hikaye.yol.secim[sahneId] = secenekId` yazar; `karar` sayacı değişmez.
  - `sinavBitir('zayif')` zayıf dalına gider ve `yol.kademe[sinavId] = 'zayif'`.
  - Kapanış: `kapanis` listesinden koşulu tutan ilk varyant seçilir.
  - `bolumBitir` sonra `state.chapter` +1, `koleksiyon.hikaye.gorulen` bu oyunda görülen sahneleri içerir, `kapanis[...]` yazılır; çıkış olmayan sahnede çağrılırsa state aynen.
  - `prologBitir`: `isRector` true; `rates(state).perSecond` kariyer birikimini içerir; `sonYol` bu hayatın yolu; `hayat.rektorBas` bugünkü kurala göre.
  - `kariyerBirikimi`: kademe dağılımı hep "yeterli" ve izler 0 → `PROLOG_TABAN_HEDEF` ±%10; hepsi "parlak" + izler yüksek → ≤ 2×; hepsi "zayif" → ≥ 0,5×.
  - Yeniden açılış (Review Focus 1): `hikaye.sahne` sınav sahnesindeyken serialize/deserialize → aynı sahne, `yol.kademe`'de o sınav yok.
  - `gecilebilir`: `sonYol` null → false; vakıf sonrası (`miras.hayat = 1`, `sonYol` dolu) → true (Review Focus 3).
  - `prologuGec`: bölüm başından çağrılınca sonuç izleri/bayrakları/kademeleri, aynı yolu elle oynamakla aynı; `gorulen` değişmez. Kayıtlı seçim kilitliyse ilk açık seçenek; kademe kaydı yoksa "yeterli".
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Motoru yaz. `kariyerBirikimi` formülü: `taban × kademeCarpani × izCarpani`, kademe çarpanı parlak 1,35 / yeterli 1 / zayıf 0,7 (bölümlerin geometrik ortalaması), iz çarpanı `1 + 0,02 × min(10, merak)` (bilgiSn) ve `1 + 0,02 × min(10, disiplin)` (tik); sonra 0,5×–2× aralığına sıkıştır. `rates()` `perSecond`'a `hikaye.birikim.bilgiSn`, `perClick`'e `hikaye.birikim.tik` ekler. `prologCarpani`, `PROLOG_KISALMA`, `PROLOG_TABAN` kalkar. Kestirme yol yeni anlamı: "Kariyer birikimi +%8" (seviye başına; aynı `maks/bedel/buyume`; `AGAC_ETKI.kestirme` 0,08 kalır). Başlangıç statları: `prologBitir`'de sevilirlik `+ min(10, cevre)`, saygınlık `+ min(10, hirs)`.
- [ ] **Step 4:** Eski testleri yeni modele göre güncelle: tıklayarak bölüm bitiren testler `hikayeBaslat` + `prologuGec`/fikstür yoluyla ilerler; `prologCarpani` testleri silinir; `tempo.test.ts` prolog süresi varsayımı kaldırılır.
- [ ] **Step 5:** `npx vitest run` PASS, tsc temiz.
- [ ] **Step 6:** Commit.

---

### Task 4: Bölüm grafiği doğrulayıcısı

**Files:**
- Create: `src/data/hikaye/index.ts`, `src/data/hikaye/hikaye.test.ts`

**Interfaces:**
- Consumes: Task 3 motoru.
- Produces: `BOLUM_SAHNELERI: Record<string, BolumHikaye>` (her `CHAPTERS` prolog bölümü için bir girdi; içerik görevleri gelene kadar giriş → çıkış iki sahnelik yer tutucu), `export function butunYollar(b: BolumHikaye, baslangic: GameState, sinir = 20000): { yollar: number; ulasilan: Set<string>; takilan: string[] }`.

- [ ] **Step 1: Failing tests** — her bölüm için:
  - Her sahne kimliği tekil ve `${bolum}.` ile başlar; her `sonraki`/`sinav.sonraki` var olan bir sahneyi gösterir.
  - Her sahne ya `cikis`, ya `sonraki`, ya `sinav`, ya da en az bir koşulsuz seçenek taşır (Review Focus 2).
  - `butunYollar`: üç farklı başlangıç iz profiliyle (nötr, merak 5, hirs 5 + vicdan −3) her yol çıkışa varır (`takilan` boş); her sahne en az bir yoldan erişilir; her kapanış varyantı en az bir yoldan seçilir.
  - Görülen sahne sayısı her yolda 8–12; bölümdeki sahne sayısı 18–30; seçimli sahne en az 3; sınav en az 1; kapanış en az 3. (Yer tutucular bu ölçülerden muaf: `ICERIK_HAZIR` listesinde olmayan bölüm atlanır; içerik görevi bölümünü listeye ekler.)
  - Sayfa başına en çok 320 karakter.
- [ ] **Step 2:** FAIL → **Step 3:** `butunYollar` (DFS; her seçimde açık seçenekleri, her sınavda üç kademeyi dallandırır; `sinir` aşılınca durur) ve yer tutucuları yaz → **Step 4:** PASS → **Step 5:** Commit.

---

### Task 5: Oyunun geri kalanına bağlantılar

**Files:**
- Modify: `src/engine/miras.ts`, `src/data/miras.ts`, `src/engine/onizleme.ts`, `src/data/onizleme.ts`, `src/engine/step.ts`, `src/engine/rektor.ts`, `src/data/rektor.ts`, `src/engine/koleksiyon.ts`
- Create: `src/data/hikaye/tanidiklar.ts`
- Test: `src/engine/hikaye.test.ts` (describe "bağlantılar"), `src/engine/miras.test.ts`

**Interfaces:**
- Consumes: Task 3.
- Produces: `TANIDIKLAR: Record<TanidikId, { ad: string; unvan: string; bolum: string; kartlar: (EventDef & { kosul: Kosul })[] }>`; `hayaletTipi(state)` yeni kural; `secenekUyarisi(state, s: Secenek): string | null`.

- [ ] **Step 1: Failing tests:**
  - `hayaletTipi`: vicdan −4 → 'golge'; iz {merak 3, cevre 2} → 'hoca'; {cevre 3} → 'rehber'; {hirs 3} → 'talihli'; {disiplin 3} → 'oncu'; hepsi 0 → 'oncu'; eşitlik {merak 2, cevre 2} → 'hoca'.
  - `yeniHayalet` `yol` alanına bu hayatın `hikaye.yol`unu yazar.
  - `kararGerekli` ve `kartSec` kalktı (import edilemez); `HAYAT_KARARLARI` verisi kalkar.
  - `onizlemeTetik` artık yok; `step` prologda `bekleyen`e `onizleme:` eklemez.
  - Tanıdık kartları: `hikaye.tanidik.ogretmen = 2` ve rektörlükte `world()` gelen kutusu havuzu `ogretmen` kartlarını içerebilir; `tanidik.ogretmen` tanımsızken içermez. (Kartlar `kosul` taşır; havuz filtresi `kosulTutar` kullanır.) Tanıdık ilişkisi ve bayraklar prolog bitince `hikaye` alanında kalır (yeni hayatta sıfırlanır).
  - `secenekUyarisi`: `hayat.meydan = 'temiz-el'`, vicdan 0, seçenek `etki.vicdan = -1` → `"Temiz el bozulur"`; meydan yokken null (Review Focus 5). Seçilince `koleksiyonAdim` bugünkü kuralla `meydanBozuk = true` yapar.
  - Nurten Hanım giriş cümlesi: `rektorGirisi(state): string[]` iz/bayrak varyantı döndürür (en az 4 varyant: meraklı, çevreli, hırslı, karanlık).
- [ ] **Step 2:** FAIL → **Step 3:** Yaz. Önizlemelerin metni ve skor türleri ilgili bölümün sahnelerine Task 8–15'te taşınır; burada yalnızca tetik ve `bekleyen` akışı kaldırılır, Anılar'daki önizleme kayıtları (`onizleme:<id>` anahtarları) okunmaya devam eder. → **Step 4:** PASS → **Step 5:** Commit.

---

### Task 6: Sınav anları — puanlama

**Files:**
- Create: `src/engine/sinav.ts`, `src/engine/sinav.test.ts`, `src/data/hikaye/sinav.ts`

**Interfaces:**
- Produces:
  ```ts
  export function disiplinCarpani(state: GameState): number   // 1 + 0.06 × min(10, disiplin): süreyi ya da toleransı büyütür
  export function kademe(oran: number): Kademe                  // ≥ 0.8 parlak, ≥ 0.45 yeterli, değilse zayif
  export function hafizaOran(dogruUzunluk: number, hedef: number): number
  export function cokluSecimOran(dogru: number, yanlis: number, toplam: number): number   // net = dogru − yanlis/4
  export function sicaklikOran(hedef: number, tolerans: number, olculen: number[]): number
  export function savunmaOran(cevaplar: { dogru: boolean; sure: number }[], sureSiniri: number): number
  export function eslestirOran(dogru: number, toplam: number): number
  export function siralaOran(dogruSira: string[], verilen: string[]): number   // Kendall tau, 0–1'e ölçekli
  export function mevzuatOran(dogruIsaret: number, yanlisIsaret: number, toplamCeliski: number): number
  export function butceOran(kalite: number[], dagitim: number[]): number       // Σ kalite×pay / en iyi dağıtımın değeri
  ```
  `src/data/hikaye/sinav.ts`: lise soru havuzu (en az 40 gerçek cevaplı soru: matematik, fizik, Türkçe), Newcastle jüri soruları (en az 12, üçer şık), doçentlik hakem eşleşmeleri (en az 10), Sabancı gündem maddeleri (en az 3 set × 6), YÖK mevzuat taslakları (en az 2 taslak, her birinde 4 çelişki), TÜBİTAK projeleri (en az 3 set × 6, gizli kalite + ipucu özetleri), Eskişehir hafıza parçaları, ODTÜ sıcaklık hedefleri.
- [ ] **Step 1: Failing tests:** her oran fonksiyonu için en az bir sınır değeri ve bir ara değer (örn. `cokluSecimOran(20, 0, 20) === 1`, `cokluSecimOran(10, 8, 20) === 0.4`, `kademe(0.8) === 'parlak'`, `kademe(0.44) === 'zayif'`, `siralaOran(['a','b','c'], ['a','b','c']) === 1`, ters sıra 0, `butceOran` en iyi dağıtımda 1); soru havuzlarında her sorunun tek doğru şıkkı var; `disiplinCarpani` disiplin 10'da 1,6.
- [ ] **Step 2–5:** FAIL → yaz → PASS → Commit.

---

### Task 7: Hikâye ekranı ve sınav arayüzü

**Files:**
- Create: `src/ui/Hikaye.tsx`, `src/ui/SinavAni.tsx`
- Modify: `src/App.tsx`, `src/ui/Kumanda.tsx`, `src/ui/Miras.tsx` (HayatKarari kalkar), `src/style.css`

**Interfaces:**
- Consumes: Task 3, 5, 6.
- Produces: `<Hikaye state setState />` (prologda sahnenin alt yarısını kaplar), `<SinavAni tur parametre disiplin onBitir={(k: Kademe) => void} />`.

Davranış (spec 5.1–5.5): bölüm kapısı kartı (bölüm adı, yer, yıl); sayfa sayfa metin, dokununca ilerler; konuşan kişinin adı ve portresi (portre yoksa baş harfli yer tutucu çerçeve); seçenek düğmeleri, kilitli seçenek gösterilmez, uyarılı seçenekte uyarı etiketi; seçimden sonra sonuç cümlesi ve iz etiketi ("Merak +"); görülmüş sahnede "Hatırlıyorsun" ile toptan atlama, görülmemişte "Yeni" etiketi; hayalet işareti ("<Tip> hayaletin burada «…» demişti", en son hayaletin `yol`undan); sınav anı tam ekran panel; bölüm sonu "Hayat defteri" özeti (kararlar, sınav kademesi, tanışılan kişiler, kazanılan Bilgi); prolog başında ve her bölüm kapısında `gecilebilir` ise "Bu hayatı geçen hayatın yolundan yaşa" düğmesi. Alt çubukta sahne ilerlemesi: mevcut eğik çizgili altın çubuk, "Sahne n / m" (m = bu yoldaki tahmini sahne sayısı; `butunYollar` medyanı yerine sabit 10 kabul edilebilir). Prologda Kumanda'nın ana eylem düğmesi, bölüm hedefi ve yükseltme rafı görünmez; Bilgi sayacı görünür. Arka plana dokunma prologda Bilgi vermez. Eski `SceneModal` intro/outro akışı prolog için kalkar (rektörlük girişi `rektorGirisi` ile kalır).

- [ ] **Step 1:** Bileşenleri yaz; yer tutucu bölümlerle (Task 4) uçtan uca prolog → rektörlük geçişi çalışır.
- [ ] **Step 2:** `npm run build` ve `npx vite preview --port 4179`; Playwright ile (deviceScaleFactor 1) yeni oyun: bölüm kapısı, bir seçim, sonuç etiketi, bölüm sonu özeti ekran görüntüleri. Beklenen: düz form görünümü yok, metin kartı telefonda tek ekran.
- [ ] **Step 3:** `npx vitest run` PASS. Commit.

---

### Task 8–15: Bölüm içerikleri (her bölüm bir task)

Sıra: 8 Eskişehir, 9 Lise, 10 ODTÜ, 11 Newcastle, 12 Doçentlik, 13 Sabancı, 14 YÖK, 15 TÜBİTAK.

**Files (her biri):** `src/data/hikaye/<bolum>.ts`; `src/data/hikaye/index.ts` (`ICERIK_HAZIR`'a ekle); `src/data/hikaye/tanidiklar.ts` (o bölümde tanışılan kişinin 1–3 rektörlük kartı).

**Interfaces:** Consumes Task 2 tipleri, Task 6 sınav türleri ve içerikleri, Task 5 `TANIDIKLAR`.

Her bölümün içerik gereksinimi (spec 6.1–6.4):
- 18–30 sahne, oyunda 8–12 görülür; en az 3 seçimli sahne; en az 1 sınav anı (tür spec 6.3 tablosundaki); en az 3 kapanış varyantı (izlere göre).
- İzlerin dördü de bölümde en az bir kez etkilenir; en az bir karanlık seçenek (vicdan −1) ile o bölüme ait `HAYAT_KARARLARI` temalarının dördü (eğitim, mentor, şans, karanlık) dallara dönüşür. Eski kart metinleri (`src/data/miras.ts` git geçmişi) tohumdur.
- Disiplin önceki sahnelerde sınav anını gerçekten etkiler: bölümde disiplini artıran bir hazırlık seçimi sınavdan önce gelir.
- Bölümün tanıdığıyla en az 2 sahne; önceki bölümlerin tanıdıklarından en az biri, ilişki değerine göre değişen bir sahneyle geri döner (Eskişehir hariç).
- Bilgi: bölüm boyunca seçim ve sınav ödülleri toplamı, eski `goal` mertebesinde (yeterli yolda ≈ goal; parlak ≈ 1,5×; zayıf ≈ 0,6×).
- Önizlemeler: ODTÜ (`odtu-dm`), Newcastle (`newcastle-firin`, sıcaklık sınavına dönüşür), TÜBİTAK (`tubitak-makale`) sahne olur; `ani` alanı eski Anılar anahtarını korur.
- Gerçek duraklar TASARIM.md kaynaklarıyla uyumlu; çocukluk ve anılar kurgusal.

- [ ] **Step 1:** `ICERIK_HAZIR`'a bölümü ekle → `npx vitest run src/data/hikaye/hikaye.test.ts` FAIL (yer tutucu ölçülere uymaz).
- [ ] **Step 2:** Sahneleri yaz.
- [ ] **Step 3:** Doğrulayıcı PASS; `npx vitest run` PASS.
- [ ] **Step 4:** Önizlemede bölümü bir kez baştan sona oyna (Playwright ya da elle): seçim, sınav, kapanış. Ekran görüntüsü kontrolü.
- [ ] **Step 5:** Commit ("Hikâyeli prolog: <Bölüm>").

---

### Task 16: Hayat defteri koleksiyonu

**Files:** Modify `src/ui/UcYol.tsx` (koleksiyon ekranı), `src/engine/cevrimici.ts` (`koleksiyonYuzdesi`), `src/engine/koleksiyon.ts`; Test: `src/engine/hikaye.test.ts`.

- [ ] **Step 1: Failing test:** `koleksiyonYuzdesi` görülen sahne ve kapanış oranını da sayar (hiç görülmemiş → bugünkü değer değişmez; tüm hikâye görüldüyse +); `hayatDefteri` bölüm başına doğru sayılar.
- [ ] **Step 2–3:** Yaz; koleksiyon ekranına "Hayat defteri" başlığı: bölüm başına görülen sahne yüzdesi, kapanış varyantları, tanınan kişiler. Eski `donum:` anahtarları korunur ve sayılmaya devam eder.
- [ ] **Step 4:** PASS, ekran görüntüsü, Commit.

---

### Task 17: Hikâye botu ve denge

**Files:** Modify `tools/denge/oyuncu.ts`, `tools/denge/ilerleme.sim.ts`; Modify `src/engine/hikaye.ts` (yalnızca kariyer birikimi sabitleri); Create `design/balance/2026-12-14-hikayeli-prolog.md`; Modify `design/balance/tuning-changelog.md`.

- [ ] **Step 1:** Bot prologu `aktifSahne`/`acikSecenekler`/`secimYap`/`devam`/`sinavBitir`/`bolumBitir` ile oynar. Seçim politikası tohumlu rastgele. Kademe olasılıkları: rahat {parlak .1, yeterli .7, zayif .2}, ortalama {.3, .6, .1}, tutkulu {.6, .35, .05}. Okuma süresi: sahne başına 25 sn, sınav 60 sn. 2.+ hayatlarda %50 olasılıkla `prologuGec`.
- [ ] **Step 2:** `GUN=120 TOHUM=2 ETIKET=hikaye npx vitest run -c tools/denge/vitest.config.ts`.
- [ ] **Step 3:** Kontrol: rektörlüğe varış Bilgi/sn, tık, Bilgi Task 1 tabanının 0,5–2× bandında (arketip medyanları); ilk vakıf ve ilk holding günü Task 1'deki taban koşusuna göre ±%15. Değilse yalnızca `kariyerBirikimi` sabitlerini ayarla ve yeniden koş.
- [ ] **Step 4:** Raporu ve changelog girdisini yaz (seed, commit, arketip tablosu). Commit.

---

### Task 18: Görseller, belgeler, yayın

**Files:** Modify `GORSEL-PROMPTLARI.md` (8 tanıdık portresi; chibi stil, mevcut prompt kalıbında), `OYUN-OZETI.md` (§5 Prolog yeniden; hayat kararı kartları maddesi kalkar; Kestirme yol yeni anlamı), `TASARIM.md` (prolog bölümü), `ASAMA-*` içinde prolog hedeflerine atıflar.

- [ ] **Step 1:** Belgeleri güncelle.
- [ ] **Step 2:** Tam doğrulama: `npx tsc --noEmit -p .`, `npx vitest run`, `npm run build`; Playwright ile yeni oyun → 1. bölüm uçtan uca, bir sınav anı, bir bölüm sonu, rektörlüğe geçiş (hızlı yol: `prologuGec` olan bir kayıtla) ekran görüntüleri; eski v9 kaydı (prolog ortası ve rektörlük) yüklenip açılıyor.
- [ ] **Step 3:** Commit, `git push -u origin claude/determined-pasteur-jtui6o`, `git push origin HEAD:main`, Actions çalışmasının `success` bittiğini doğrula.
