# Nefes Çalışması

Günlük kısa egzersiz programı: setler, pozisyonlar ve ilerleme takibi.

**Claude'daki asıl sürüm:** https://claude.ai/artifact/UbrGG9ugy2k7WNJc57CuHe (yalnızca senin hesabınla açılır)

## Dosyalar
- `index.html` — 116 KB · uygulamanın tamamı: HTML, CSS ve JavaScript tek dosyada

## Nasıl çalışır
- Günlük set programı (SET 1/2, “Planı gör”), pozisyon seçimi (Yatarak – önerilen, Oturarak, Ayakta), zorlaşma yönü (Güç: tutuşlar uzar / Tempo).
- Haftalık kontrol soruları, 3 günlük alışkanlık, ek antrenmanlar (esneme, core, sakinleşme; 13 poz).
- Sekmeler: Bugün, İlerleme, Kütüphane; 12 seviye ve kupalar.

## Veriler nerede tutuluyor
**Tarayıcı (localStorage):**
- `kegel-antrenoru-v1`

**Not:** Kaydın yapısı (index.html içindeki <script id="state"> ile aynı, son kayıt orada gömülü): {v, level, lvlSets, lvlDays, days{tarih: setler}, total, lastFb, paused, lastDone, sound, updatedAt, tests, habits, extras, best, log, quick, ease, hardRow, okRow, mode, boost, goodRow, haptic, stealth, mins}.

## Koddaki sabit listeler
Hepsi index.html içinde:
- `ORDER` (dizi, 20), `POSES` (nesne, 13), `VARIETY` (dizi, 13), `LNAMES` (dizi, 12), `BUILD` (nesne, 10), `INFO` (dizi, 9), `TIPS` (dizi, 7), `TROPHIES` (dizi, 4), `EXTRAS` (nesne, 3), `HABITS` (dizi, 3), `QUICK` (dizi, 3), `POSOPTS` (dizi, 3), `LOGS` (dizi, 3), `SPOT` (nesne, 2), `DIR` (nesne, 2)

## Görseller
- Kodun içinde 6 SVG çizimi var (index.html'de, ayrı dosya değil).

## Geliştirirken uyulan kurallar
- Kayıt hem tarayıcıya hem sayfanın kendi içine yazılır: uygulama 3 saniye sonra kendini yeniden yayımlar (Claude'un artifact özelliği). Açılışta hangisi daha yeniyse o kullanılır.

## Asla bozulmaması gerekenler
- Sayfanın iskeleti: <style id="css">, <script id="app-js">, <script id="state"> ve koddaki /*CSS-END*/ ve /*APP-END*/ işaretleri. Kendini yayımlama bunlara bakıyor.
- Kayıt anahtarı kegel-antrenoru-v1; adı değişirse eski kayıt okunmaz.

## Başka ortama taşırken
- Kendini yeniden yayımlayarak kaydediyor (window.claude.use("artifact")). Claude dışında çalışmaz; kayıt tarayıcıda kalır.
