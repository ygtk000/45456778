# Geliştirme Planı

Kapsam tam (bkz. `TASARIM.md`): sekiz işletme, dört rebirth katmanı, minigame'ler, sosyal medya ve leaderboard ilk sürümde olacak. Bu plan işi **sırayla oynanabilir dilimlere** böler; her aşama sonunda oyun açılır ve test edilir. Sıra, bir aşamanın bir öncekine bağımlı olmasına göre seçildi.

## Teknoloji kararı
Preact + Vite + TypeScript. Sebep: küçük çıktı boyutu (PWA için önemli), React'e benzer bilinen bir yazım, derleme ve test araçları hazır. Büyük sayılar için `break_infinity.js`. Testler için Vitest. PWA için `vite-plugin-pwa`.

## Aşamalar

| Aşama | Kapsam | Bitince oynanabilen |
|---|---|---|
| **0. İskele** | Proje, derleme, PWA, kayıt/yükleme, tick motoru, çevrimdışı ilerleme, testler | Boş ekran, sayaç çalışır, kapanıp açınca ilerler |
| **1. Çekirdek** | Kaynaklar, tıklama eylemi, otomasyon, ana ekran (masa + üst bar), chibi yer tutucu, prolog bölüm 1–2 | İlk 10 dakika |
| **2. Prolog ve rektörlük** | Prolog 8 bölüm, chibi 8 evre, rektörlük gelen kutusu/DM/takvim, statlar, sosyal medya akışı (şablonlar) | İlk günün tamamı |
| **3. İlk 3 işletme** | Kantin, arsa, çiftlik, sinerjiler, evrak/imza ve kantin minigame'leri, bekleme ve pencere sistemi | Rektörlükten sonrası |
| **4. Rebirth (Katman 1)** | Hayat kararı kartları, kalıcı puan ağacı, hayalet yöneticiler, prolog kısalması | İlk rebirth döngüsü |
| **5. Gölge hat** | Riskli işler, aklama zinciri, denetim/baskın, vicdan, öğrenci tepkileri ve bildirimler | Riskli yol |
| **6. Katman 2–3** | Vakıf, Holding, 4 yeni işletme, şirket satın alma, yönetim kurulu kartları, yeni minigame'ler | Orta oyun |
| **7. Katman 4 ve miras** | Üç yol, meydan okuma koşuları, miras koleksiyonu, hikâye sonları, uç oyun | Tam oyun (yerel) |
| **8. Sunucu** | Leaderboard, sezon, oyuncu gönderileri, filtre, skor sınır kontrolü | Çevrimiçi özellikler |
| **9. Cila** | Ses ve müzik, final chibi çizimleri, denge, erişilebilirlik, performans | Yayına hazır |

## Durum
- **Aşama 0:** bitti.
- **Aşama 1:** bitti. Masa ekranı, üst bar, chibi yer tutucu (8 evre), prolog bölüm 1–2 (Eskişehir, Lise), yükseltmeler, hikâye sahneleri, bölüm geçişi, kayıt geçişi (sürüm 1 → 2). 21 test geçiyor.
- **Aşama 2:** bitti. Prolog 8 bölüm, chibi 9 görünüm (8 evre + rektör, statlara göre ifade), rektörlük (gelen kutusu, öğrenci DM'leri, süreli takvim), sevilirlik ve saygınlık (çarpan, kilit eşikleri, birbirini dengeleyen seçimler), özel kalem müdürü bildirimleri, kampüs akışı (şablonlu, tekrarsız, olaylara tepki veren), dolan depo ve çevrimdışı olaylar. Kayıt sürümü 3. 45 test geçiyor.
- **Aşama 3:** bitti (görseller hariç). TL, kantin (4 istasyonlu darboğaz, saat dalgaları, kuyruk, menü ve tarif Ar-Ge'si, şubeler), arsa (6 mahalle, piyasa endeksi, 4 bina, kira kasası, e-tahsilat, mahalle geliştirme), çiftlik (gerçek zamanlı mevsimler, 6 ekin, kümes ve ahır, yem, silo, pazar, Ar-Ge), sinerjiler (tedarik, ticari bina = şube, kampüs statları), iki minigame (evrak yarışı, kantin servis; bekleme ve pencere), mekân şeridi, portföy (rektör masasındaki dizüstü), işletme panelleri. Kayıt sürümü 4. 79 test geçiyor. İşletme sahneleri Gemini görselleriyle (Hasan iş kıyafetiyle tezgâhının arkasında, odadaki eşyalar panelleri açar).
- **Aşama 4:** tamamlandı. Miras Puanı ile yeni hayat (sıfırlanan/kalan ayrımı), prolog kısalması, ikinci hayattan itibaren her bölüm sonunda dört hayat kararı kartı, biten hayattan doğan tipli hayaletler (görev yerleri, otomasyon, gelir ve minigame etkileri), dört dallı kalıcı ağaç (Gölge dalı kilitli, Aşama 5'te açılır), kayıt v5. 104 test. Arayüz kabuğu keskin-modern dile geçti (pahlı köşeler, ince altın çizgi, koyu cam). Ayrıntı: ASAMA-4.md.
- **Aşama 5:** tamamlandı. Gölge hat: Tüccar (rektör + işletme sahibi olunca gelir), süreli kirli işler (yatırım, getiri, batma riski), işletme başına riskli seçenek, kara kasa, işletme cirosu üzerinden saatlik kapasiteli aklama, denetim göstergesi (50/80 uyarı, 100'de baskın), baskın cezaları (el koyma, itibar, hayalet kilidi, skandal gönderileri), vicdan (odaya düşen gölge, gündemin tonu, burs bağışı), Gölge dalı Tüccar'la ilk işte açılır. Kayıt v6. 120 test. Ayrıntı: ASAMA-5.md.
- **Aşama 6:** tamamlandı. Dört yeni işletme: yurt (bloklar, kat, ücret ve adil ücret, akademik takvim, memnuniyet ve şikâyet/övgü gönderileri, hizmetler), seramik (fırın sıcaklığı ve ürün toleransı, kalite, yakıt, beş ürün, sözleşmeli siparişler, uzaya ısı kalkanı), teknokent (sektörlü girişimler, aşama yatırımı, mühendis ataması, başarı ve batma, patent ve telif, çıkış değeri, günlük), uzay (dört üretim hattı, 3 saatlik fırlatma pencereleri ve hava, başarı olasılığı, uydu geliri). Vakıf katmanı (VP: Miras'ı ve ağacı sıfırlar, hayaletler emekli gücüne döner; bursiyerler, dört alan ve mezun etkileri, fon, bağış ve kampanyalar, mütevelli ağacı). Holding katmanı (Hisse: vakfı sıfırlar; yönetim ağacı, TL ile satın alınan holding şirketleri, altı birleşme, 4 saatte bir yönetim kurulu kart seçimi). İki yeni minigame (bağış kampanyası, kurul pazarlığı). Her yeni işletmeye riskli seçenek ve hayalet görevi. Rafta dörtten fazla düğme "Daha" çekmecesine gider; mekân şeridi kaydırılır. Kayıt v7. 149 test. Ayrıntı: ASAMA-6.md. Dört yeni oda Gemini görselleriyle (Hasan tezgâhın arkasında, eşyalar panelleri açar).
- **Aşama 7:** tamamlandı. Üç yol katmanı (Nişan: holdingi sıfırlar; Uluslararası, Bilim Devleti, Gölge İmparatorluğu; şartlı yollar, seviye pasifleri, 15 düğümlü Nişan ağacı, yol başına sekiz süreli proje ve eşyaları, vicdana göre aydınlık ya da karanlık final, finalden sonra sonsuz mod). Üç yeni minigame (rektörler zirvesi, hakem masası, gece vardiyası). Sekiz hikâye sonu (statlar ve vicdan hikâyeyi çatallar), dört meydan okuma (kurallı hayatlar, kalıcı ödüller), 27 rozet (her biri kalıcı +%2), dönüm noktası sahneleri, sahne kuyruğu, Koleksiyon paneli (rozet, son, eşya, anı, meydan; anılar yeniden okunur). Hayat yolu paneli bütün oyunun haritasını açık, sırada ve kilitli olarak gösterir. Kayıt v8. 182 test. Ayrıntı: ASAMA-7.md.
- **Çekirdek iyileştirmeler (Bölüm 2):** tamamlandı. Prolog 30–60 dakika ve üç 15 saniyelik önizleme (ODTÜ mesajı, Newcastle ateşlemesi, TÜBİTAK hakem masası); gerçek zaman pencereleri kilit değil ×2 ödül (gecede yarı risk); yurt yaz okulu Ar-Ge'si; MP çeşitlilik çarpanı (1 işletme ×1,0, 2 ×1,4, 3 ×1,9) ve ilk kez eşik ve son bonusu; baskında 12 saatlik müfettiş incelemesi; kirli vicdanın vakıf kampanyasına etkisi; Gölge yolu için vitrin şartı (saygınlık 60); Fırın Nöbeti ve Parsel İhalesi minigame'leri; haftalık Kayıt Haftası ve TEKNOFEST Haftası (kalıcı eşya ve pasif); "İki kahve mi, altı mı?" ve "Gece çaycısı" dönümleri; 02:30 ve soğuk sandviç gönderileri. Kayıt sürümü 9.
- **Aşama 8:** sırada. Sunucu (Supabase, `mandal` şeması): sicil kaydı ve bulut kaydı, 5 günlük dönemler ve dört sıralama tablosu, Ayazağa Panosu.

## Çalışma kuralları
- Her aşamada önce **motor ve veri**, sonra arayüz.
- Sayısal denge değerleri tek bir veri dosyasında tutulur (kolay ayar).
- Metin içeriği (hikâye, gönderi, DM, kart) kodun dışında veri dosyalarındadır.
- Kayıt formatı sürümlüdür; her değişiklikte geçiş (migration) yazılır.
- Leaderboard aşamasında (8) kullanıcıya hatırlatma yapılır.
