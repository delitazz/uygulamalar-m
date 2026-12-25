# Akşam Ne Yapcam

İki bölümlü mutfak yardımcısı: Yemek (evdeki malzemeye göre ne pişirebileceğin) ve Kahve (V60 demleme hesabı).

**Claude'daki asıl sürüm:** https://claude.ai/artifact/Ajnm2XwiLYM6UaET9o8Vrb (yalnızca senin hesabınla açılır)

## Dosyalar
- `index.html` — 247 KB · uygulamanın tamamı: HTML, CSS ve JavaScript tek dosyada

## Nasıl çalışır
- Yemek: evdeki malzemeleri seçersin (67 malzeme, Türkçe harfsiz arama destekli). 155 tarif arasından yapabileceklerin, eksik malzemeler, süre, favoriler (♥) ve adım adım yapılış çıkar. “Kararsızım, sen seç” ve “Son yaptıkların” da var.
- Ölçüler bardak, kaşık ve adetten grama çevrilir; besin değerleri ve kişiye göre kalori hesaplanır.
- Kahve: **V60** ve **AeroPress** ekipman seçimi; kahve gramına göre su miktarı, 7 öğütücü için V60 ve AeroPress'e ayrı öğütme ayarları, çekirdek defteri (Çekirdeklerim), V60 şampiyon tarifleri (Kasuya, Wang, Medina, Wölfl), 4 AeroPress demleme şekli (James Hoffmann Standart, Ters Yöntem, Hızlı Klasik Alan Adler, Şampiyon Tarzı Bypass), her iki ekipman için hareketli demleme animasyonu, gerçek zamanlı demleme sayacı, 3-2-1 zili ve Türkçe sesli yönlendirme.
- Profil: üst çubuktan tek dokunuşla açılan pencerede boy, kilo, yaş, hedef ve günlük kalori.

## Veriler nerede tutuluyor
**Tarayıcı (localStorage):**
- `aksam-ne-yapcam:kahve`
- `aksam-ne-yapcam:profil`
- `aksam-ne-yapcam:sayac`
- `aksam-ne-yapcam:v1`
- `aksam-ne-yapcam:yemek`

**Claude veritabanı** (Claude dışında çalışmaz):
- `data/users/<kullanıcı>/…` (kahve, profil, yemek) — 3 kayıt; alanlar: boy, cins, dose, grinder, guncellendi, hedef, kap, kaynak, kcal, kilo, kisi, off, pirinc, ratio, roast, styleDay …
- Bugüne kadarki kayıtların yedeği: `Veriler/Uygulama kayıtları/Akşam Ne Yapcam kayıtları.json`

## Koddaki sabit listeler
Hepsi index.html içinde:
- `RAW` (dizi, 155), `NUT` (nesne, 71), `ING_LIST` (dizi, 67), `UNITG` (nesne, 33), `CUPG` (nesne, 24), `TBSPG` (nesne, 23), `UNITS` (dizi, 18), `AYK` (dizi, 12), `TAGS` (dizi, 12), `ICON` (nesne, 11), `ACT` (nesne, 11), `CNTU` (dizi, 9), `SAMPLE` (dizi, 8), `GRAINS` (dizi, 7), `DAYS` (dizi, 7), `GRINDERS` (dizi, 7)

## Görseller
- Kodun içinde 9 SVG çizimi var (index.html'de, ayrı dosya değil).

## Geliştirirken uyulan kurallar
- Tarifleri ve bütün içeriği Claude yazar; kullanıcı tarif yazmaz, fotoğraf çekmez.
- Yeni tarifler Gemini'den RAW dizisindeki biçimle gelir; mevcut 155 tarifin tekrarı eklenmez.
- Tek dokunuşla açılan uygulama gibi kullanılır (Uygulamalarım başlatıcısından).

## Asla bozulmaması gerekenler
- RAW tarif dizisinin biçimi: yeni tarif paketleri doğrudan buna ekleniyor.
- Kayıt anahtarları (yukarıdaki “Veriler nerede tutuluyor” bölümü). Koddaki not: hesapta saklanır, telefon kayıtları silse de kalır.

## Başka ortama taşırken
- Kayıtları Claude veritabanında tutuyor (window.claude.use("db")). Claude dışında bu kısım çalışmaz; uygulama tarayıcıya (localStorage) kaydeder.
- Kayıtları Claude hesabına bağlıyor (window.claude.use("user")).
- Eski kayıtları taşımak için yeni yapay zekâya şunu de: “Veriler/Uygulama kayıtları/Akşam Ne Yapcam kayıtları.json dosyasını uygulamaya aktaran bir İçe aktar düğmesi ekle.”
