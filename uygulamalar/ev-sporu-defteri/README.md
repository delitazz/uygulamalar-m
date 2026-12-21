# Ev Sporu Defteri

Ev ve salon antrenmanlarını set set kaydeden, hedef koyan ve haftayı değerlendiren spor defteri.

**Sürüm:** 2.72 (19 Aralık 2026)  
**Claude'daki asıl sürüm:** https://claude.ai/artifact/Nq8aegZV9Jy6wt6R6V1NGi (yalnızca senin hesabınla açılır)

## Dosyalar
- `anim/` — 2 dosya (118 KB): bkopru.mp4, eaktriceps-koyu.mp4
- `img/` — 28 dosya (482 KB): eaktriceps-koyu-a.webp, eaktriceps-koyu-b.webp, eaktriceps-mavi-a.webp …
- `index.html` — 1233 KB · uygulamanın tamamı: HTML, CSS ve JavaScript tek dosyada

## Nasıl çalışır
- Sabit dört hareket: şınav, squat, plank, bara asılma. Her gün bunlara 1–2 öneri hareket eklenir.
- Günlük hedefler haftada bir yenilenir: önceki haftanın aktif günlerinin ortalaması +%10. Hedef düşmeye karşı korumalı (taban).
- Antrenman bitince “Nefesin nasıldı?” (1–10) sorulur. 8 ve üstünde 3 gün boyunca hedefler artmaz.
- Set set kayıt, süre sayacı, hareket kütüphanesi (başlangıç ve bitiş resimleri, videolar), ev ve salon antrenmanları, haftalık plan ve menü.
- Kilo, yürüyüş ve trekking (km, süre, kalori; kalori boşsa kilodan hesaplanır), ağrı kayıtları, haftalık değerlendirme, takvim ve grafikler.
- Seviye ve XP; renk temaları seviyeyle açılır. Sürüm notları uygulamanın içinde (CHANGELOG, 84 sürüm).

## Veriler nerede tutuluyor
**Tarayıcı (localStorage):**
- `ev-sporu-ayz`
- `ev-sporu-defteri-agri`
- `ev-sporu-defteri-aktivite`
- `ev-sporu-defteri-bekleyen`
- `ev-sporu-defteri-gunler`
- `ev-sporu-defteri-kilo`
- `ev-sporu-defteri-nefes`
- `ev-sporu-defteri-tema`
- `ev-sporu-defteri-vucut`
- `ev-sporu-defteri-zorluk`
- `ev-sporu-genis`
- `ev-sporu-haftalik`
- `ev-sporu-mtimer`
- `ev-sporu-salon`
- `ev-sporu-salon-bekleyen`
- `ev-sporu-test`

**Claude veritabanı** (Claude dışında çalışmaz):
- `gunler` — 10 kayıt; alanlar: baldir, bantkurek, bar, date, downdog, downdog_p, kopru, log, minutes, minutes_p, negatif, note, plank, roller, sinav, squat …
- `trekking` — 2 kayıt; alanlar: date, done, km, t, week, yuruyus
- `ayarlar` — 4 kayıt; alanlar: baldir, bantkurek, bar, basla, boy, ev, extra, gunler, hedef, kilo, kopru, negatif, plank, roller, ses, sesSev …
- `menu` — 1 kayıt; alanlar: alisveris, baslik, guncellendi, gunler, hafta, hedef, kahvalti, notlar
- `kilo` — 6 kayıt; alanlar: bel, boyun, date, gogus, kalca, kg
- `aktivite` — 8 kayıt; alanlar: agri, date, dk, est, kcal, km, tip
- `degerlendirme` — 9 kayıt; alanlar: agri, baslik, bolge_ozet, bolgeler, degisiklik, eksik, fazla, hafta, ilerleme, iyi, meydan_durum, olcu, oneriler, ozet, sayilar, tarih …
- `nefes` — 5 kayıt; alanlar: date, puan, t
- `agri` — 4 kayıt; alanlar: date, yerler
- `haftalik` — 3 kayıt; alanlar: az, eksik, gun, guncel, id, sc, sets, we, ws
- `salon` — 14 kayıt; alanlar: ad, basla, bitis, bonus, date, dk, durum, ex, gun, hacim, his, mini, plan, puan, rekor, rpe …
- `salonagri` — 5 kayıt; alanlar: bas, gecti, id, kotu, log, not, sid, son, taraf, tekrar, tur, yer
- `plan` — 1 kayıt; alanlar: baslik, guncellendi, gunler, hafta, meydan_okuma, notlar, odak
- Bugüne kadarki kayıtların yedeği: `Veriler/Uygulama kayıtları/Ev Sporu Defteri kayıtları.json`

## Koddaki sabit listeler
Hepsi index.html içinde:
- `CHANGELOG` (dizi, 84), `CUES` (nesne, 41), `TUTS` (nesne, 35), `ALIAS` (dizi, 30), `ASIL` (nesne, 22), `NUMW` (nesne, 20), `AYZ_YER` (nesne, 20), `MLS` (nesne, 19), `MLF` (nesne, 19), `FTO` (dizi, 19), `MAK` (dizi, 19), `KAS` (nesne, 19), `M2REG` (nesne, 19), `AYZ_RX` (nesne, 17), `ZFOOT` (dizi, 16), `YD_COLS` (dizi, 16)

## Görseller
- Kodun içinde 27 SVG çizimi var (index.html'de, ayrı dosya değil).
- Resim ve video dosyaları yukarıdaki klasörlerde; kod onları bu adlarla çağırıyor.

## Geliştirirken uyulan kurallar
- Her değişiklik yeni sürüm: VERSION artar, CHANGELOG dizisinin en üstüne yeni satır eklenir.
- 3–4 değişiklikte bir uygulama tarayıcıda açılıp denenir; görmeden düzenleme yapılmaz.
- Resimler koda gömülmez; img/ ve anim/ klasöründe ayrı dosya olarak durur.
- Her hareketin resmi aynı karakterle, başlangıç (-a) ve bitiş (-b) çifti; koyu (anatomi) ve mavi (çizgi film) iki stil.
- Günde 3–4 hareket, her biri 3–4 set. Öneriler sabit dört hareketin benzerini içermez (ör. sandalyeye otur-kalk ≈ squat).
- Ekran yenilenirken açık bırakılan bölümler kapanmaz.

## Asla bozulmaması gerekenler
- Kayıtların koleksiyon ve anahtar adları (yukarıdaki “Veriler nerede tutuluyor” bölümü). Değişirse bütün spor geçmişi görünmez olur.
- Hedef kuralı (+%10, taban korumalı) ve nefes kuralı (8+ → 3 gün artış yok).
- Otomatik kayıt.
- img/ ve anim/ dosya adları: kod resimleri img/<hareket>-<stil>-a.webp ve -b.webp adıyla çağırıyor.

## Başka ortama taşırken
- Kayıtları Claude veritabanında tutuyor (window.claude.use("db")). Claude dışında bu kısım çalışmaz; uygulama tarayıcıya (localStorage) kaydeder.
- Yapay zekâ özelliği Claude'a soruyor (window.claude.use("sample")). Başka yerde görünmez ya da çalışmaz; istersen yeni ortamın kendi yapay zekâsına bağlatabilirsin.
- Eski kayıtları taşımak için yeni yapay zekâya şunu de: “Veriler/Uygulama kayıtları/Ev Sporu Defteri kayıtları.json dosyasını uygulamaya aktaran bir İçe aktar düğmesi ekle.”
