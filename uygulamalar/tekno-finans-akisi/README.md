# Tekno Finans Akışı

Teknoloji, finans ve gadget haberlerini kartlar hâlinde gösteren akış (27 Ekim 2026 tarihli 60 haber).

**Claude'daki asıl sürüm:** https://claude.ai/artifact/3STrrfjgPFeLceubMKgK84 (yalnızca senin hesabınla açılır)

## Dosyalar
- `index.html` — 96 KB · uygulamanın tamamı: HTML, CSS ve JavaScript tek dosyada

## Nasıl çalışır
- Kategoriler: Tümü, Teknoloji, Finans, Gadget, Kayıtlı. Her haberde özet, “neden önemli”, öne çıkan rakam ve kaynak linkleri.
- Haber kaydetme, piyasa bandı, “Bugünlük bu kadar” sonu.
- Haber detayında yapay zekâ ile ek açıklama (yalnızca Claude'da görünür).

## Veriler nerede tutuluyor
**Tarayıcı (localStorage):**
- `akis.kayitli.v1`

## Koddaki sabit listeler
Hepsi index.html içinde:
- `NEWS` (dizi, 60), `ORDER` (dizi, 60), `TOPIC` (nesne, 26), `TAG_ICON` (dizi, 24), `TAPE` (dizi, 11), `ICON` (nesne, 5), `NO_ACCESS` (dizi, 5), `CAT` (nesne, 3)

## Görseller
- Kodun içinde 10 SVG çizimi var (index.html'de, ayrı dosya değil).

## Geliştirirken uyulan kurallar
- Haberler koda sabit yazılı; kendiliğinden güncellenmez.

## Asla bozulmaması gerekenler
- Kaydedilenlerin anahtarı akis.kayitli.v1.
- NEWS biçimi: id, cat, tag, date, fig, figL, title, sum, why, src.

## Başka ortama taşırken
- Yapay zekâ özelliği Claude'a soruyor (window.claude.use("sample")). Başka yerde görünmez ya da çalışmaz; istersen yeni ortamın kendi yapay zekâsına bağlatabilirsin.
