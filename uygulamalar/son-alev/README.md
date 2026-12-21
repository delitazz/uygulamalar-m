# Son Alev

Japon ve Yunan mitolojili, karanlık temalı mobil kule savunma oyunu (Underdark: Defense ve Loop Hero esinli).

**Claude'daki asıl sürüm:** https://claude.ai/artifact/MnzwZoDWFY5o5DNFAstS8w (yalnızca senin hesabınla açılır)

## Dosyalar
- `index.html` — 463 KB · uygulamanın tamamı: HTML, CSS ve JavaScript tek dosyada

## Nasıl çalışır
- Düşman dalgalarına karşı kule kurup kahramanla savaşırsın.
- Üç diyar: Yomi (Japon), Tartaros (Yunan), Kaos (karışık); 36 bölüm. 8 kahraman: Yoichi, Tomoe, Seimei, Kage, Perseus, Herakles, Orpheus, Kirke. 14 kule türü ve boss'lar.
- Kartla seviye atlama, ekipman, Demirci (birleştirme ve yükseltme), Pazar, Kamp, Günlük ödül, günlük görevler, başarımlar, çark, Sonsuz Gece ve Günün Laneti.
- Grafikler kodun içinde SVG olarak çiziliyor, ses efektleri kodla üretiliyor.

## Veriler nerede tutuluyor
**Tarayıcı (localStorage):**
- `sonalev.save.v1` — yapı: {v: sayı, created: sayı, savedAt: sayı, gold: sayı, gems: sayı, iron: sayı, essence: sayı, keyB: sayı, keyG: sayı, heroes: {…}, hero: metin, towers: {…}, loadout: dizi(6), items: dizi(0), nid: sayı, stages: {…}, endlessBest: sayı, daily: {…}, login: {…}, stats: {…}, ach: {…}, road: dizi(0), idle: {…}, set: {…}, tut: {…}}

**Claude veritabanı** (Claude dışında çalışmaz):
- koleksiyonlar: -; belgeler: data/users/
- Bu uygulamanın Claude'da veritabanı açık değil; kayıtlar yalnızca tarayıcıda.

## Koddaki sabit listeler
Hepsi index.html içinde:
- `SFX` (nesne, 69), `SVG` (nesne, 37), `GAP` (nesne, 19), `THEMES` (dizi, 6), `MODES` (dizi, 4), `MODE_NAME` (nesne, 4), `LIGHT_DECOR` (nesne, 4), `SCALES` (nesne, 4), `DIRS` (dizi, 3)

## Görseller
- Kodun içinde 37 SVG çizimi var (index.html'de, ayrı dosya değil).

## Geliştirirken uyulan kurallar
- Arayüz tamamen Türkçe.
- Denge değişiklikleri 36 bölümde simülasyonla, ekran düzeni telefon boyutunda görüntüyle test edildi.
- Dosya büyük (yaklaşık 460 KB). Başka bir yapay zekâyla çalışırken bütün dosyayı yeniden yazdırma; “ŞUNU BUL / YERİNE YAZ” blokları iste.

## Asla bozulmaması gerekenler
- Kayıt anahtarı sonalev.save.v1 ve kaydın yapısı; kayıttaki v alanı kayıt sürümüdür.

## Başka ortama taşırken
- Kayıtları Claude veritabanında tutuyor (window.claude.use("db")). Claude dışında bu kısım çalışmaz; uygulama tarayıcıya (localStorage) kaydeder.
- Kayıtları Claude hesabına bağlıyor (window.claude.use("user")).
