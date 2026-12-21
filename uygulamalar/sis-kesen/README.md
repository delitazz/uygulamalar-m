# Sis Kesen

Volfied tarzı alan kapma oyunu: Kıvılcım'la sisi parça parça kesip beş dünyayı geri getirirsin.

**Claude'daki asıl sürüm:** https://claude.ai/artifact/8uAznrotSiUVXTPdcVffhi (yalnızca senin hesabınla açılır)

## Dosyalar
- `img/` — 82 dosya (2820 KB): bg0.webp, bg1.webp, bg2.webp …
- `index.html` — 180 KB · uygulamanın tamamı: HTML, CSS ve JavaScript tek dosyada

## Nasıl çalışır
- Çizgi çekerek alan kaparsın; yaratıklara yakalanmadan sisi temizlersin. Bölümler kısa.
- Bölümler, Günün bölümü, Sonsuz mod, sandıklar, Dükkân, Dolap (22 görünüm), Karakterler (9), Özellikler, Başarımlar (17), ses, müzik, karanlık/aydınlık tema.
- 32 yaratık türü, 5 dünya. Resimler img/ klasöründe: bg0–bg9 gündüz ve bn0–bn9 gece arka planları, c01–c54 karakterler ve yaratıklar, h1–h8 kahramanlar.

## Veriler nerede tutuluyor
**Tarayıcı (localStorage):**
- `sisKesen.v1`

## Koddaki sabit listeler
Hepsi index.html içinde:
- `MON` (nesne, 32), `SKN` (nesne, 22), `ACH` (dizi, 17), `SCR` (dizi, 15), `DRAW` (nesne, 12), `MSK` (nesne, 11), `MENUS` (dizi, 11), `NBIG` (dizi, 10), `INTRO` (dizi, 9), `CHARS` (dizi, 9), `HZC` (nesne, 9), `GT2` (dizi, 8), `HSZ` (nesne, 8), `MSTY` (dizi, 8), `PWR` (nesne, 7), `OTIPS` (dizi, 7)

## Görseller
- Kodun içinde 9 SVG çizimi var (index.html'de, ayrı dosya değil).
- Resim ve video dosyaları yukarıdaki klasörlerde; kod onları bu adlarla çağırıyor.

## Geliştirirken uyulan kurallar
- Bölümler hızlı bitmeli; metroda, otobüste kısa sürede oynanacak oyun.
- Görseller Gemini'de üretilir, ayrı dosya olarak img/ klasörüne konur; Claude yalnızca işler ve oyuna bağlar.

## Asla bozulmaması gerekenler
- Kayıt anahtarı sisKesen.v1 (ilerleme, para, açılanlar).
- img/ dosya adları: kod resimleri 'img/c'+numara ve 'img/h'+numara diye çağırıyor. Oyuncunun karakteri c01 (normal) ve c24 (sevinç).

## Başka ortama taşırken
- Claude'a özel kısım yok; olduğu gibi her tarayıcıda çalışır.
