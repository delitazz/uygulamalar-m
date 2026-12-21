# Gemini promptları

Gemini'ye yapıştırılacak uzun, tek seferlik promptların kopyalama sayfası.

**Claude'daki asıl sürüm:** https://claude.ai/artifact/9eLg5QGtpLG7Hgq6tzmryA (yalnızca senin hesabınla açılır)

## Dosyalar
- `index.html` — 11 KB · uygulamanın tamamı: HTML, CSS ve JavaScript tek dosyada
- `prompts.json` — 100 KB
- `tek dosya.html` — 112 KB

## Nasıl çalışır
- 7 prompt (prompts.json: ev1–ev4, b1, b2, aksam). Ev Sporu görselleri 4 parça (200 hareket, başlangıç/bitiş resim çiftleri, #000 karakter kartı), Beyin Oyunları soruları 2 parça (13 paket), Akşam Ne Yapcam 100 yeni tarif (10 paket).
- Her promptun kopyala düğmesi var; bitenler işaretlenir. “Gemini'de önce bunu ayarla” ve “Claude'a geri getirirken” bölümleri.

## Veriler nerede tutuluyor
**Tarayıcı (localStorage):**
- `gp-bitti`

## Görseller
- Kodun içinde SVG yok.

## Geliştirirken uyulan kurallar
- Gemini uygulaması, en güçlü model, Extended Thinking; görsel aracı yalnızca Ev Sporu için.
- Promptlar uygulamaların gerçek verisinden yazıldı; Gemini'nin çıktısı uygulamadaki dizilerle birebir aynı biçimde olmalı.
- Görseller ayrı dosya olarak gelir, uygulamaya gömülmez.

## Asla bozulmaması gerekenler
- prompts.json'un yapısı ve uygulamalardaki dizi biçimleriyle uyumu.

## Başka ortama taşırken
- Dosyadan açınca tarayıcı prompts.json'u okumaz; bunun için aynı klasördeki tek dosya.html var (promptlar içine gömülü).
