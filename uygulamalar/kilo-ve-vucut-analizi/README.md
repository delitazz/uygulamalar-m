# Kilo ve Vücut Analizi

`arsiv/veriler/Kilo ve Vücut Analizi Takibi.csv` verisinden oluşturulmuş interaktif kilo ve vücut kompozisyonu takip sayfası.

## Dosyalar
- `index.html` — Tek dosya, mobil öncelikli (390×844) etkileşimli grafik ve ölçüm tablosu

## Nasıl çalışır
- Mayıs 2025 – Aralık 2025 arasındaki 19 ölçümü grafik (Kilo, Yağ %, Kas kg, Bel cm, İç Yağlanma, Metabolik Yaş) ve özet kartlarla gösterir.
- "+ Ölçüm Ekle" ile yeni ölçümler eklenebilir; veriler tarayıcıda (`localStorage`) saklanır.
- "CSV İndir" ile güncel tablo Excel'de açılmak üzere indirilebilir.

## Veriler nerede tutuluyor
**Tarayıcı (`localStorage`):**
- `kilo-vucut-analizi-v1`

## Asla bozulmaması gerekenler
- `kilo-vucut-analizi-v1` kayıt anahtarı ve sütun adları (`tarih, asama, kilo, bmi, yag_kg, yag_orani, kas_kg, yagsiz_kg, sivi_kg, ic_yaglanma, metabolik_yas, bazal_metabolizma, bel_cm`).
