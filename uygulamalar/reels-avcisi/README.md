# Reels Avcısı

Reels izleme dürtüsünü görev kartlarıyla yenip XP kazandığın, öğrendiklerini topladığın oyun.

**Claude'daki asıl sürüm:** https://claude.ai/artifact/T3HW7wTr4AK1aKVBuEbSrd (yalnızca senin hesabınla açılır)

## Dosyalar
- `index.html` — 32 KB · uygulamanın tamamı: HTML, CSS ve JavaScript tek dosyada

## Nasıl çalışır
- “Dürtü geldi!” düğmesi: rastgele görev kartı (17 kart: şınav, mini ders, okuma, toparlanma…) ve 90 saniyelik sayaç. Görevi yapınca XP alırsın, Reels Canavarı hasar alır.
- Beyin göstergesi, 9 seviye unvanı, 12 rozet, her gece sıfırlanan 5 günlük görev, haftalık direndin/izledin grafiği.
- “Dayanamadım” düğmesi cezasız: dürüstlük küçük puan kazandırır.
- Okuma: ilgi alanı seçersin (10 konu), uygulama Türkçe Vikipedi'den konu verir; ilgi haritası ve “Kafana girenler” notları.
- Telefona kur: iPhone Kestirmeler otomasyonu, Android Dijital Denge + MacroDroid talimatları.

## Veriler nerede tutuluyor
**Tarayıcı (localStorage):**
- `reels-avcisi-v1` — yapı: {xp: sayı, resisted: sayı, watched: sayı, kos: sayı, fullDays: sayı, bestStreak: sayı, days: {…}, quests: {…}, koDay: metin, fullDay: metin, reads: {…}, notes: dizi(0), interests: dizi(3)}

## Koddaki sabit listeler
Hepsi index.html içinde:
- `CARDS` (dizi, 17), `BADGES` (dizi, 12), `TOPICS` (nesne, 10), `NAMES` (dizi, 9), `QUESTS` (dizi, 5)

## Görseller
- Kodun içinde 3 SVG çizimi var (index.html'de, ayrı dosya değil).

## Geliştirirken uyulan kurallar
- Ceza yok; dürüstlük ödüllendirilir.
- Sürüm 2'ye geçerken eski ilerleme korundu: kayıt anahtarı değişmedi.

## Asla bozulmaması gerekenler
- Kayıt anahtarı reels-avcisi-v1 ve yapısı (yukarıdaki “Veriler nerede tutuluyor” bölümü).

## Başka ortama taşırken
- Claude'a özel kısım yok; olduğu gibi her tarayıcıda çalışır.
