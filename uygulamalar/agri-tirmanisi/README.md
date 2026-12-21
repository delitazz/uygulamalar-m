# Ağrı Tırmanışı

Dokunarak tutamak tutamak dağa tırmandığın mobil oyun.

**Sürüm:** 2.0 (25 Ekim 2026)  
**Claude'daki asıl sürüm:** https://claude.ai/artifact/MYNnGD9ByFeN3vFoqSDWaz (yalnızca senin hesabınla açılır)

## Dosyalar
- `index.html` — 142 KB · uygulamanın tamamı: HTML, CSS ve JavaScript tek dosyada

## Nasıl çalışır
- 7 dağ: Ağrı, Erciyes, Kaçkar, Kilimanjaro, Elbrus, Aconcagua, Everest. Güç ve oksijen; tutamak türleri (kulp, eğimli, ince, buz).
- Tehlikeler: düşen taş, rüzgâr, sis, çığ, gevşek tutamak. 3 etap ve kamplar (kayıt noktası); ip yakalama.
- Ekipman (ip, ayakkabı, çanta; ağırlık yorgunluğu etkiler), para ve dükkân, tırmanıcı seviyesi ve yetenek puanları (Güç, Kavrama, Erişim, Akciğer, Sırt), etap görevleri, 14 başarım, kıyafet renkleri.
- Sonsuz mod, Günlük rota; gece, fırtına ve kamp mini oyunları (çadır, ateş, kar eritme, yemek, uyku). “Yarım kalan tırmanış” kartıyla kaldığın yerden devam.

## Veriler nerede tutuluyor
**Tarayıcı (localStorage):**
- `agri-tirmanisi-v2`
- `agri-tirmanisi-v3`

**Claude veritabanı** (Claude dışında çalışmaz):
- `data/users/<kullanıcı>/…` (save) — 1 kayıt; alanlar: save
- Bugüne kadarki kayıtların yedeği: `Veriler/Uygulama kayıtları/Ağrı Tırmanışı kayıtları.json`

## Koddaki sabit listeler
Hepsi index.html içinde:
- `ITEMS` (dizi, 16), `BADGES` (dizi, 14), `DEF` (nesne, 13), `CHANGELOG` (dizi, 11), `ENDLESS` (nesne, 10), `DAILY` (nesne, 10), `SFX` (nesne, 10), `DRAIN` (nesne, 8), `SHEETS` (dizi, 8), `MOUNTAINS` (dizi, 7), `COL` (nesne, 7), `OUTFITS` (dizi, 6), `SHORT` (nesne, 6), `MIX` (nesne, 5), `SKILLS` (dizi, 5), `ROCKY` (nesne, 4)

## Görseller
- Kodun içinde 4 SVG çizimi var (index.html'de, ayrı dosya değil).

## Geliştirirken uyulan kurallar
- Her değişiklikte sürüm numarası ve “Yenilikler” notu (CHANGELOG) eklenir.
- Rota üreticisi her tutamaktan yukarı ulaşılabilir bir yol bırakır (çıkmaz rota hatası düzeltildi).
- Tek dokunuşla hareket; çift dokunma gerekmez.

## Asla bozulmaması gerekenler
- Kayıt anahtarları (yukarıdaki “Veriler nerede tutuluyor” bölümü) ve yarım kalan tırmanışın kaydı.
- Rotada erişilebilir yol kuralı.

## Başka ortama taşırken
- Kayıtları Claude veritabanında tutuyor (window.claude.use("db")). Claude dışında bu kısım çalışmaz; uygulama tarayıcıya (localStorage) kaydeder.
- Kayıtları Claude hesabına bağlıyor (window.claude.use("user")).
- Eski kayıtları taşımak için yeni yapay zekâya şunu de: “Veriler/Uygulama kayıtları/Ağrı Tırmanışı kayıtları.json dosyasını uygulamaya aktaran bir İçe aktar düğmesi ekle.”
