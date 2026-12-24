# Beyin Oyunları

46 oyunluk beyin antrenmanı: hafıza, dikkat, hız, mantık, kelime ve yaratıcılık oyunları.

**Sürüm:** v.34 (22 Aralık 2026)  
**Claude'daki asıl sürüm:** https://claude.ai/artifact/1uxfPmMqRSUkHGxic1MSzX (yalnızca senin hesabınla açılır)

## Dosyalar
- `index.html` — 398 KB · uygulamanın tamamı: HTML, CSS ve JavaScript tek dosyada

## Nasıl çalışır
- Karışık antrenman, oyun başına seviye ve rekor, beyin puanı (10.000 üzerinden), günlük hedef.
- 30 oyun soruları her seferinde rastgele üretir; 16 oyun hazır listelerden çeker (ör. Kelime Hafızası 154, Hikâye Kur 119, Ortak Kelime 108, Tuzak Soru 75, Mantık 75, Zıt Anlam 74).
- Tekrar engeli: listedeki her soru bir kez gelmeden aynısı gelmez; yeni turda son görülenler hemen geri gelmez.
- Ses efektleri; yapay zekâ ile çalışan kısımlar Claude'da.

## Veriler nerede tutuluyor

**Claude veritabanı** (Claude dışında çalışmaz):
- `data/users/<kullanıcı>/…` (kayit) — 1 kayıt; alanlar: t, v
- Bugüne kadarki kayıtların yedeği: `Veriler/Uygulama kayıtları/Beyin Oyunları kayıtları.json`

**Not:** Tarayıcıda (localStorage) KEYS_PREFIX'e uyan anahtarlar tutulur: gunluk, beyinPuani, beyinGecmis, sesSeviye, sessiz, karisikSayi2 ve oyun başına rekor-, seviye-, gecmis-, ilk-, gordu-, bpg- ile başlayanlar. Hepsi Claude'daki `kayit` belgesinin `v` alanında da toplanır; `t` son kayıt zamanı.

## Koddaki sabit listeler
Hepsi index.html içinde:
- `KH_WORDS` (dizi, 154), `HK_WORDS` (dizi, 119), `ORTAK` (dizi, 108), `TUZAK` (dizi, 75), `MANTIK` (dizi, 75), `ZIT` (dizi, 74), `SND` (dizi, 51), `AUT_OBJ` (dizi, 50), `EK_SYM` (dizi, 46), `ONYARGI` (dizi, 37), `VERSIONS` (dizi, 24), `KN_PEOPLE` (dizi, 18), `BIAS` (nesne, 15), `THUMBS` (nesne, 15), `PENTA` (dizi, 13), `GAMES` (nesne, 13)

## Görseller
- Kodun içinde 15 SVG çizimi var (index.html'de, ayrı dosya değil).

## Geliştirirken uyulan kurallar
- Her değişiklik yeni sürüm: VERSIONS dizisinin en üstüne satır eklenir (v.N+1).
- Soru havuzlarına yeni öğe hep dizinin SONUNA eklenir.
- Yeni kayıt anahtarı gerekirse gordu- ile başlar.
- Kullanıcı iPhone'da oynar; değişiklikten sonra telefon boyutunda (390×844) test edilir. Açıklamalar kısa ve sade Türkçe.

## Asla bozulmaması gerekenler
- store, mergeData, connectCloud, pushCloud, KEYS_PREFIX ve kayıt anahtarlarının adları aynı kalır: puanlar ve seviyeler bunlarda.
- Tekrar engeli (gordu- anahtarları) çalışmaya devam etmeli.
- Ses hatası oyunu asla durdurmaz: geçersiz nota sessizce atlanır.

## Başka ortama taşırken
- Kayıtları Claude veritabanında tutuyor (window.claude.use("db")). Claude dışında bu kısım çalışmaz; uygulama tarayıcıya (localStorage) kaydeder.
- Yapay zekâ özelliği Claude'a soruyor (window.claude.use("sample")). Başka yerde görünmez ya da çalışmaz; istersen yeni ortamın kendi yapay zekâsına bağlatabilirsin.
- Kayıtları Claude hesabına bağlıyor (window.claude.use("user")).
- Eski kayıtları taşımak için yeni yapay zekâya şunu de: “Veriler/Uygulama kayıtları/Beyin Oyunları kayıtları.json dosyasını uygulamaya aktaran bir İçe aktar düğmesi ekle.”
