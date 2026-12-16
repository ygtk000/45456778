# SDD ledger — plan: docs/superpowers/plans/2026-12-14-hikayeli-prolog.md
Spec: docs/superpowers/specs/2026-12-14-hikayeli-prolog-design.md
Branch: claude/determined-pasteur-jtui6o (no worktree; dev branch, not main)

## Pre-flight scan
| Tasks | Shared file/interface | Finding |
|---|---|---|
| 1 ↔ 2 | PROLOG_TABAN_HEDEF | T1 says constant lives in tipler.ts, but T2 creates tipler.ts. Ruling below (R1) |
| 2 ↔ 3 | ortalamaBirikim | T2 test consumes ortalamaBirikim (T3). Ruling R2 |
| 3 ↔ 4 | src/data/hikaye/index.ts, BOLUM_SAHNELERI | T3 motor defaults need BOLUM_SAHNELERI, T4 creates it. Ruling R3 |
| 1 ↔ 17 | taban vakıf/holding günleri | T17 compares vakıf/holding days to T1 run, but T1 runs 20 days. Ruling R4 |
| 3 ↔ 5 | old tests, kartSec | T3 updates old tests; T5 removes kartSec/kararGerekli. Consistent (T5 after T3) |
| 4 ↔ 8–15 | ICERIK_HAZIR | consistent |
| 5 ↔ 8–15 | tanidiklar.ts | consistent (T5 creates, content adds cards) |
| 6 ↔ 7, 8–15 | sinav.ts türleri | consistent |
| 7 ↔ 16 | UcYol koleksiyon | consistent |
| each task self | — | T2 test expects ortalamaBirikim (R2); others self-consistent |

Ruling R1: T1 only measures and writes the report; T2 adds `PROLOG_TABAN_HEDEF` to tipler.ts using T1 report's ortalama 1. hayat medyanı — T2 can't exist before T1's numbers — cost if wrong: a constant edit.
Ruling R2: T2 implements `ortalamaBirikim(bolumSayisi)` in src/engine/hikaye.ts (= PROLOG_TABAN_HEDEF bilgiSn/tik × bolumSayisi/8); T3 keeps/uses it — avoids forward dependency — cost: small.
Ruling R3: T3 creates src/data/hikaye/index.ts with two-scene placeholders per prolog chapter and BOLUM_SAHNELERI; T4 adds ICERIK_HAZIR + validator — motor needs the registry — cost: none.
Ruling R4: T1 runs GUN=120 TOHUM=2 and also records first vakıf/holding day per archetype — T17 needs it — cost: longer sim (~minutes).

## Tasks
Ruling R5: Task 6 runs in parallel with Task 1 in an isolated worktree (user asked for parallel agents). To avoid forward deps on Task 2: Task 6 creates src/data/hikaye/tipler.ts containing ONLY `Kademe` and `SinavTur` exactly as plan T2 spells them (T2 extends the file), and `disiplinCarpani` takes `(disiplin: number)` instead of `(state)` — callers pass state.hikaye.iz.disiplin later — cost: one-line signature difference vs plan.
Ruling R6: Chapters 8–15 run in parallel waves in worktrees after T7; T8 (Eskişehir) first alone as the template; a shared "hikâye defteri" (characters/flags bible) is written before the waves — cost: one extra doc step.
Task 1: implementer DONE_WITH_CONCERNS (bf7a42c). PROLOG_TABAN_HEDEF (ortalama 1. hayat) = { bilgiSn: 21455237688, tik: 787633219, bilgi: 2218795949084 } (tik includes base 1); prolog 1. hayat ~8 h ortalama; first vakıf 22/20/10, holding ~115/83/76 days. Review dispatched.
Ruling R7: vitest picks up tests inside .claude/worktrees (duplicated suite). Task 2 adds `exclude` for `.claude/**` to the vitest test config; `.claude/worktrees/` added to .git/info/exclude — cost: none.
Task 1: complete (commits fb8891d..bf7a42c, review clean)
Task 2: implementer DONE (c98d55e); 7 tests skipped for Task 3; review dispatched
Task 2: complete (commits bf7a42c..c98d55e, review clean; minors carried to Task 3: hikayeBirlestir type checks for iz/birikim/records; miras.test mentor sayginlik check to restore)
Task 6: implementer DONE (d6d82a9 on worktree-agent-a61ee612a8a0be846, base e8341b7); review dispatched
Task 6: review Needs fixes — I1 Newcastle longest option always correct + 0,1,2 key rotation; I2 lise key skewed to B/C; I3 siralaOran rewards partial/duplicate; I4 butceOran degenerate (plan formula).
Ruling R8 (I4, plan-mandated formula): butceOran gets per-project cap 40% of budget; score = Σ q·p / best achievable under the cap (greedy fill by quality) — spec says "dağıt", a single-project optimum defeats it — cost: small formula change.
Task 6: minor (deferred→folded into round 1 since cheap): disiplinCarpani NaN guard; savunmaOran non-finite sure = wrong; Sabancı g2 order ambiguity; 4140 temper note; y2 9↔10 lex specialis; Newcastle English terms → Türkçe (English in parens); y2 "Doktor öğretim üyesi" → "Yardımcı doçent" (YÖK chapter predates 2018).
Task 3: implementer DONE_WITH_CONCERNS (7cd553d): Kısa yol → +5% birikim; start Bilgi uses kademe×√(merak·disiplin); migrated mid-prolog saves get birikim during story; review dispatched
Task 3: review Approved; I1 Kısa yol scope.
Ruling R9 (T3 I1): Keep Kısa yol = +5% kariyer birikimi per level — spec §7.3 retires prolog-target shortening; leaving a vakıf node inert would be a dead purchase; same direction as Kestirme — cost if wrong: one data line.
Ruling R10 (T3 m1): the 0.5–2× band is the path band, applied before permanent tree bonuses (Kestirme, Kısa yol) — tree bonuses are progression by design — cost: none; Task 4 adds an MP=0 test with Kestirme 8 + Kısa yol max.
Task 3: minor (deferred→Task 4): floor bilgi at 0 in etkiUygula and validator forbids negative bilgi effects; MP=0 test with Kısa yol max.
Task 3: minor (deferred): start-Bilgi iz factor √(merak·disiplin) is implementer's choice (record in T17 report).
Task 3: minor (deferred→T17): denge bot inflated until Task 17.
Task 3: complete (commits c98d55e..7cd553d, review clean + rulings R9,R10)
Task 6: fix round 1 DONE (dd75875); scoped re-review dispatched (d6d82a9..dd75875)
Task 4: implementer dispatched (BASE 7cd553d, main tree) — includes deferred T3 minors (bilgi floor, negative-bilgi validator rule, MP=0 test)
Dev branch pushed at 7cd553d.
Task 4: implementer DONE (40560af); review dispatched
Task 4: review Needs fixes — I1 no cross-chapter seeding; I2 missing fixtures (kesildi/sinav-yok/kapanis-cikis/gated chain); I3 sinir not tunable/perf; I4 sinav-tekil + olu-kosul. Minors folded into round 1. Round 1 sent to implementer.
Task 6: re-review Approved (round 1). Merge of worktree-agent-a61ee612a8a0be846 deferred until Task 4 fix round commits (main tree busy). Note for T7: UI must call karistir/karistirSoru.
Task 6: complete (commits e8341b7..dd75875, review clean after round 1); merged into dev as a61f9d0
Task 4: complete (commits 7cd553d..b741c07, review clean after round 1)
Task 4 minor (deferred→content tasks): dense test varies few states; chapters with many distinct iz/tanidik combos may need larger sinir. Tohum.kademe not validated against sınav ids (nit).
Ruling R11: Task 7 runs before Task 5 (T5 waits on hikâye defteri for tanıdık names). T7 creates src/engine/uyari.ts with stub secenekUyarisi (returns null) and a local kisi→name map; T5 fills uyari.ts and swaps to TANIDIKLAR — cost: small T5 touch-up in UI.
Ruling R12: T7 defines the sinav.parametre contract per SinavTur in one exported typed place; content tasks author against it.
Task 7: implementer dispatched (BASE a61f9d0, opus)
Hikâye defteri: done (f3263f5), merged into dev. docs/superpowers/specs/2026-12-14-hikaye-defteri.md
Ruling R13: no engine "variant groups" or '@kapanis' marker. To go to the closing, a choice/sonraki targets the chapter's first kapanış id (engine hedefCoz picks the first variant whose kosul holds, falling back to the last). Per-scene variants are written as separate scenes behind conditional choices. Defteri Bilgi split / 6% discipline / lise retake / Newcastle firing test are accepted as the content authors' working numbers; T17 balances. — cost: defteri text that says "<id>.<ek>" must be read as separate scenes.
Side request (user): toplu alım ×1/×10/×100/Maks + basılı tut + kayıt e-posta yazısı — commit 4010758 on local branch claude/toplu-al (worktree .claude/worktrees/toplu-al); cherry-picked to main as 6e1b28a, deployed (Actions success). TODO: merge claude/toplu-al into dev after Task 7 commits (Miras.tsx/style.css overlap expected). T7's new buttons should use TopluDugme/TekrarDugme where they buy levels.
Task 7: implementer DONE (e760865); review dispatched
Task 7: review Needs fixes — I1 double-tap lock + confirm prologuGec; I2 exam reload retake (commit grade on result); I3 parametre contract untyped (mapped union + [sinav-parametre] validator rule). Minors folded into round 1. Approved deviation: sirala tap-to-order instead of drag (mobile reliability, keyboard). Round 1 sent.
toplu-al merged into dev (38fb8ac)
Merge 38fb8ac broke style.css (conflict marker); fixed in 1669c09, build OK
Task 7: complete (commits 5052f7d..e4bfec4, review clean after round 1). Minors deferred→T5: sahneOzeti ani fallback (drop it), abbreviation cut "Prof." in sahneOzeti regex. Accepted: reload mid-exam (before result) restarts the exam; rector TopBar reads "Rektörlük".
Task 5: implementer dispatched (BASE 1669c09)
Ruling R14: content tasks (8–15) do NOT write tanidiklar.ts rectorship cards — Task 5 writes all 16+ return cards from the defteri. Content tasks touch only <bolum>.ts + index.ts registry (+ chapter tests). Each content chapter includes a Bilgi-extremes test (±25% of target). — cost: if a chapter adds a tanıdık beat the T5 cards don't reflect, T17/final review catches it.
Task 8 (Eskişehir): implementer dispatched in worktree (base 1669c09), parallel with Task 5.
Task 5: implementer DONE (0262f64); review dispatched
Task 5: review Needs fixes — I1 per-type hayalet verb (bible §6.1). Minors folded: tanıdık queue cap per channel, expired takvim bayrak, 2 card texts, Defne lab variant, intro dedupe, GOREV text, Anılar intro variant, save.ts edge-case comment, optional clampStat leaf. Round 1 sent.
Task 5: fix round 1 DONE (ef7250d); scoped re-review dispatched. Dev pushed.
Task 5: complete (commits 1669c09..ef7250d, review clean after round 1)
Controller fix 435f623: BOLUM_KAPISI per bible 1.8 table; YAN_KADRO names (bible 1.10) in kisiAdi.
Task 8: implementer DONE (47939e9 on worktree branch), merged into dev (ab merge after 435f623). Review: Needs fixes (text) + pattern decisions before Task 9.
Ruling R15 (pattern for all chapters): engine pays Bilgi per bible §7.2 via BILGI_ODUL[bolum] — scene milestone on each non-closing scene entered, exam by kademe (lise.sinav2 capped at yeterli values, newcastle.atesleme small), closing by main-exam kademe. Authors write only $S/$D on choices. Kademe-branch scenes may be plain `sonraki`. — cost: Eskişehir must migrate.
Ruling R16: `<bolum>.hazirlik` flag gives a one-time +10% ease to that chapter's main exam (bible §4.4), in sinavAni setup.
Ruling R17: `<bolum>.giris.tekrar` is an option on the giris scene (not a scene). Tanışma chapter may raise the new tanıdık to +3 (amend §8). Eskişehir hafiza tiers 8–9/5–7/≤4 (amend §4.4). tanidikEnCok already exists in Kosul (reviewer's worktree predated T5).

Task 8: complete (commits b8b00d2..fae2a84, review clean; minor: kapanis_zayif radyo tekrarı, hazirlikVar yalnız anaSinav — T9 kararı, sinavParametre yorum)
Ruling R18: lise.hazirlik ease applies to whichever of anaSinav/tekrarSinav is recorded next after the flag (Task 9 extends hazirlikVar, owns hikaye.ts change). — cost: small engine touch in T9.
Shared author context: bolum-yazari-baglam.md (R13–R18, sources, verification).
Wave 1 dispatched (base fae2a84, opus, worktrees): T9 lise ac06687f49b7a9fbd, T10 odtu a0438e3c9b7458d5a, T11 newcastle a1fd4fdf8cbd47e33. Expect index.ts registry conflicts on merge.
Task 9: implementer DONE_WITH_CONCERNS (d0b6edf on worktree-agent-ac06687f49b7a9fbd); review dispatched
Task 11: implementer DONE_WITH_CONCERNS (cc3ad4e on worktree-agent-a1fd4fdf8cbd47e33; hikaye.test newcastle fails until T9/T10 merge set flags); review dispatched
Task 10: implementer DONE_WITH_CONCERNS (567bbc0 on worktree-agent-a0438e3c9b7458d5a); review dispatched
Task 10: review Needs fixes — I1 Bilgi test on full-iz path (zayıf +6.7% due to 11 milestones); I2 hikaye.test filter must require known chapter prefix. Minors 4,5,7 folded; M3 accepted (tekrar reach limited by engine), M8 handled at merge. Round 1 sent.
Ruling R19: chapter Bilgi tests use the full-iz path ("iz seçen yol"); tolerance ±5% for yeterli/parlak, ±10% for zayıf (a 12-scene path pays 11 milestones while §7.2 assumes 10; the milestone weighs most in the small zayıf total). T17 balances globally. — cost: zayıf runs up to ~7% rich per chapter until T17.
Ruling R20: one shared hikaye.test filter for cross-chapter dead conditions (prefix must be a known CHAPTERS id not yet in ICERIK_HAZIR); delete after Task 15. Whichever chapter merges first brings it; others drop their copy at merge.
Task 9: review Needs fixes — I1 cilt contradiction, I2 dershane-assuming text for library/group players, I3 cetvel farewell contradiction, I4 zarf exam effect dropped. Ruling: lise zayıf target is §7.2's ≈2100 (specific beats general), R19 ±10% → 2160 OK. Ruling R21: implement the zarf exam effect now in Task 9 round 1 (three questions marked "tanıdık", one marked answer wrong) — full depth per user; cost: T9 touches sinavAni/SinavAni. Minors 1–5 folded; M6 accepted (engine-written lise.yerel_hazirlik_kullanildi, note bible). Round 1 sent.
Task 11: review Needs fixes — I1 atesleme tolerance too wide (T=120 → ~35), I2 Pike option skips danisman −1 under veri_temizligi, I3 Whitfield farewell by grade not relationship (zayıf can't set whitfield_soz), I4 "Su ver" label (Ruling: Newcastle owns per-target action label), I5 kol sentence, I6 merge order (Ruling: merge Lise → ODTÜ → Newcastle). Ruling R22: Newcastle implements the three bible "kurucuya" exam items now (jury aykırı-değer question, +2 s/question for odtu.ingilizce_kursu, pub-quiz idiom question) — full depth; cost: sinavAni/SinavAni overlap with T9 R21 at merge. Minors folded. Round 1 sent.
Task 10: fix round 1 DONE (6b44fdd); scoped re-review dispatched
Task 10: re-review Approved (round 1). Merge waits for Lise (order Lise → ODTÜ → Newcastle).
Task 9: fix round 1 DONE (39f241a). Ruling: R19 ±5/10% binds only the full-iz path; no-$S paths need only the ±25% honest-path spread (1860 OK). Scoped re-review dispatched.
Task 9: re-review round 1 Needs fixes — kapanis_golge contradicts R21 zarf effect (+ minors: gireceğine, dershane_yili 'yalnız dershane', kapanis_cevre dershane assumption, mac Cevdet clause). Round 2 sent.
Task 11: fix round 1 DONE_WITH_CONCERNS (496964a; savunma_zayif restructured around [kilit]); scoped re-review dispatched
Task 9: fix round 2 DONE (5f50cd9); scoped re-review dispatched
Task 9: complete (commits fae2a84..5f50cd9, review clean after round 2); merged into dev
Task 10: complete (commits fae2a84..6b44fdd, review clean after round 1); merged into dev as 1ad22e5 (index.ts conflict resolved by hand). tsc clean, 406 tests, build OK.
Wave 2 dispatched (base 1ad22e5, opus, worktrees): T12 docentlik aec0df7255d314d36, T13 sabanci af57d58a666c22ac5, T14 yok aa2e3c530175058b3, T15 tubitak a60042b55fc81c1b3. Context file extended with R19–R22 + review lessons.
Task 11: re-review round 1 Needs fixes — kadranZayif lacks newcastle.major_duzeltme (+ guard test); minors: kadran_veri at danisman 3, document sessiz deviation. Accepted: yeterli band ±62 vs bible ±120 (single-tolerance convention, as ODTÜ). Round 2 sent (rebase onto dev 1ad22e5 too).
Task 11: complete (commits fae2a84..4f54818, review clean after round 2 — round 2 fix verified by controller: one etki line + kadran_veri + guard test); merged into dev as b19ed58. 423 tests.
Task 13: implementer DONE_WITH_CONCERNS (1a9f712); review dispatched; implementer asked to merge dev b19ed58 to validate Newcastle flags
Task 13: merged dev into branch (998f6b8); newcastle flags verified; docentlik.* pending.
Task 12: implementer DONE (999b2ea); review dispatched; implementer asked to merge dev b19ed58. Ruling R23: docentlik hakem exam parlak needs 6/6 per bible (chapter-specific threshold, not shared engine change) — folded into fix round.
Task 12: merged dev into branch (19f1200); newcastle flags verified.
Task 13: review Needs fixes — I1 parlak 'perfect order' claims vs τ≥0.6 scoring, I2 zayıf page asserts order, I3 Tunalı reveal after dark choice (_karsilik option texts + acik_karsilik), I4 Cevdet speaker mismatch. Minors folded (kumpas, tezgah echo, Whitfield page clause, senaryo hint intended=OK). Round 1 sent.
Task 12: review Needs fixes — I1 hakem bands (R23 extended: all pairs = parlak, ≥4/6 yeterli, ≤3 zayıf; 7 pairs: 7/7 parlak, 4–6 yeterli), I2 merged options reference unseen events, I3 kemal kapat contradiction. Minors folded (6 vs 7 criticisms, tekrar narrates next scene, isim_red foreshadow, repetition, Turkish, eslestir guard by sinav id). Round 1 sent.
Task 13: complete (commits 1ad22e5..56627eb, review clean after round 1 — fix verified by controller; acik_karsilik replaced by neutral acik result, accepted); merged into dev as b9d0c3b
Task 15: implementer DONE_WITH_CONCERNS (3fff654); review dispatched; implementer asked to merge dev b9d0c3b
