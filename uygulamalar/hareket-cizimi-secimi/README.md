# Hareket çizimi seçimi

Ev Sporu'ndaki hareket çizimleri için stil seçme denemesi.

**Claude'daki asıl sürüm:** https://claude.ai/artifact/25TANVWoWCMPy9BhzTxSTq (yalnızca senin hesabınla açılır)

## Dosyalar
- `index.html` — 60 KB · uygulamanın tamamı: HTML, CSS ve JavaScript tek dosyada

## Nasıl çalışır
- 5 hareket (şınav, squat, kalça köprüsü, barfiks, pazı bükme) 8 stilde canlı oynar: düz kas haritası, atletli çizgi film, kağıt kesik, röntgen, çizgi film koç, Gemini tarzı, 3B karakter, 3B kas gövdesi.
- Çalışan kaslar renk ve boy değiştirir; Durdur ve Yavaş düğmeleri.

## Veriler nerede tutuluyor
- Kayıt tutmuyor.

## Koddaki sabit listeler
Hepsi index.html içinde:
- `MLEN` (nesne, 19), `MUS` (nesne, 19), `CPART` (nesne, 10), `STY` (nesne, 8), `CLIPB` (nesne, 6), `EXS` (nesne, 5), `MAPR` (nesne, 5), `MOVES` (dizi, 5), `LIMB_PARTS` (nesne, 4), `DEF` (nesne, 4), `NEW` (dizi, 4), `OLD` (dizi, 4), `RAMP1` (dizi, 3)

## Görseller
- Kodun içinde 1 SVG çizimi var (index.html'de, ayrı dosya değil).

## Geliştirirken uyulan kurallar
- Kaslar parçanın içini boşluksuz doldurur, iğ biçimi (ortası dolgun, uçları sivri).
- Yardımcı kaslar önce, ana kas en üstte çizilir.

## Başka ortama taşırken
- Claude'a özel kısım yok; olduğu gibi her tarayıcıda çalışır.
