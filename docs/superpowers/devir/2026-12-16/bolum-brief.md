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

