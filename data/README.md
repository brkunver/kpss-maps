# Sınır verileri

Bu klasördeki dosyalar Türkiye il sınırları için kullanılan ham kaynakları ve bunlardan üretilen çıktıların nasıl oluşturulduğunu açıklar.

## Kaynak

- **geoBoundaries** (gbOpen) — Türkiye yönetim sınırları (OpenStreetMap katkılarıyla)
  - `data/raw/geoBoundaries-TUR-ADM1_simplified.geojson`: 81 il sınırı (ADM1)
  - `data/raw/geoBoundaries-TUR-ADM0_simplified.geojson`: ülke dış sınırı (ADM0)
  - Web: <https://www.geoboundaries.org/>
- Lisans: [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)

Uygulama içinde harita altındaki "Sınırlar: geoBoundaries · CC BY-SA 2.0" bağlantısı ve yardım penceresindeki kaynak notu bu atfı gösterir. Veriyi yeniden yayınlarken atfı ve aynı lisansı koruyun.

## Üretilen dosyalar

`bun run data:build` komutu `scripts/prepare-data.ts` dosyasını çalıştırır ve şunları üretir:

- `src/data/provinces.geo.json`: 81 ilin sınırı ve her il için `id` (plaka kodu), `name`, `lat`, `lng`.
- `src/data/turkey-outline.geo.json`: Boş Haritada Bul oyununda kullanılan tek parça ülke dış sınırı.

Betik:

1. Sınırları **mapshaper** ile sadeleştirir (iller %25, dış sınır %20; `keep-shapes`) ve koordinatları 4 ondalık basamağa yuvarlar.
2. Her il için görsel merkezi hesaplar: en büyük parçanın ağırlık merkezi poligonun içinde kalıyorsa onu, aksi halde `polylabel` ile direnç merkezini kullanır. Bu nokta tahmin mesafesi, etiket ve vurgu işaretleri için referanstır.
3. İlleri Türkçe alfabeye göre sıralar ve plaka kodlarının / adların benzersizliğini doğrular.

`src/data/provinces.ts` ise bu iki JSON dosyasını tipli biçimde dışa aktaran elle yazılmış yardımcı modüldür; betik tarafından ezilmez.
