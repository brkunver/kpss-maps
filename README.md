# pusula. — Türkiye Coğrafya Oyunları

Türkiye'nin 81 ilini oynayarak öğreten, mobil uyumlu bir tarayıcı oyunları sitesi. Harita döşemesi indirmez; tüm sınırlar uygulamayla birlikte gelir ve site tamamen çevrimdışı çalışabilir.

## Oyunlar

| Oyun                 | Yol             | Nasıl oynanır?                                                                                                                 | Puanlama                                                                         |
| -------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| **Boş Haritada Bul** | `#/oyun/locate` | Yalnızca dış sınırı görünen boş haritada sorulan ilin yerine dokunursun; gerçek konum, il sınırı ve aradaki mesafe gösterilir. | `round(1000 × e^(−mesafe ÷ 200))` (0–1000) + il sınırı içinde +50 bonus (0–1050) |
| **Sınırlardan Seç**  | `#/oyun/select` | 81 ilin sınırı açıktır. Sorulan ili haritada bulup üzerine dokunursun.                                                         | Doğru 1000, yanlış 0                                                             |
| **Şehri Yaz**        | `#/oyun/type`   | Haritada yanıp sönen ili tanıyıp adını yazarsın; otomatik tamamlama önerileri yol gösterir.                                    | Doğru 1000, yanlış 0                                                             |

Her turda 81 ilin tamamı rastgele sırayla sorulur (Boş Haritada Bul'da bonuslarla en fazla 85.050, diğer oyunlarda 81.000 puan). Her oyun için son 10 skor tarayıcının `localStorage` alanında (`pusula.scores.v1`) saklanır; ana sayfadaki, oyun başındaki ve sonuç ekranındaki "Geçmişi temizle" düğmesiyle silinebilir.

## Teknolojiler

- **Bun** + **Vite 8** + **TypeScript 7** (strict)
- **React 19** + **React Router 7** (`HashRouter`)
- **Leaflet 1.9** (döşemesiz, GeoJSON katmanları) + **d3-geo** (dekoratif harita çizimleri)
- **lucide-react** ikonları, **Fontsource** değişken fontları (Bricolage Grotesque, Instrument Sans, JetBrains Mono)
- Bağımlılıksız CSS: tasarım belirteçleri `src/styles/tokens.css` içinde; bileşen stilleri `base.css`, `home.css`, `game.css`, `map.css` ve `dialogs.css` dosyalarında.

## Başlarken

Gereksinim: [Bun](https://bun.sh/).

```sh
bun install
bun run dev      # geliştirme sunucusu
bun run build    # tsc --noEmit && vite build → dist/
bun run preview  # üretim çıktısını yerelde önizle
bun run check    # yalnızca tip denetimi
bun run fmt      # Prettier ile biçimlendir
```

Sınır verisini yeniden üretmek için `bun run data:build` komutunu kullanabilirsin; ayrıntılar `data/README.md` dosyasında.

## GitHub Pages'e yayınlama

1. Projeyi GitHub'da bir repoya gönder (varsayılan dal `main`).
2. Repo ayarlarında **Settings → Pages → Build and deployment → Source** olarak **GitHub Actions** seç.
3. `main` dalına yapılan her push'ta `.github/workflows/deploy.yml` siteyi derler ve yayınlar; **Actions** sekmesinden elle de başlatılabilir.

`vite.config.ts` içindeki `base: "./"` ve `HashRouter` sayesinde site `https://kullanici.github.io/repo-adi/` gibi bir alt yolda sorunsuz çalışır; sunucu tarafında 404 yeniden yazma kuralı gerekmez. `public/.nojekyll` alt çizgiyle başlayan varlıkların GitHub Pages tarafından atlanmasını önler.

## Proje yapısı

```text
data/raw/                 geoBoundaries kaynak GeoJSON dosyaları
scripts/prepare-data.ts   mapshaper + merkez hesabı ile veri üretimi
src/
  components/             harita (turkey-map), otomatik tamamlamalı kutu, modal ve skor bileşenleri
  data/                   üretilmiş sınır verileri ve tipli erişim (provinces.ts)
  games/                  oturum mantığı (use-game-session), sahne, giriş ve sonuç ekranları
  lib/                    oyun ayarları, puan formülü, skor deposu, biçimlendirme
  pages/                  ana sayfa ve oyun sayfası
  styles/                 tasarım belirteçleri ve sayfa stilleri
.github/workflows/        GitHub Pages dağıtım iş akışı
```

## Yeni bir oyun ekleme

1. `src/lib/game-config.ts`: yeni modu `GAME_MODES` ve `GAME_INFO` listelerine ekle.
2. `src/games/types.ts`: cevap türünü yaz ve `GameAnswer` birleşimine ekle.
3. `src/games/use-game-session.ts`: cevap gönderme fonksiyonunu ve `buildSummary` içindeki ilgili alanı ekle. Tur sırası ve ilerleme tüm modlar için ortaktır.
4. `src/games/game-stage.tsx`: soru ve sonuç panelini; `src/components/turkey-map.tsx`: harita davranışını; `src/components/map-art.tsx`: kart görselini yeni mod için genişlet.
5. `src/games/game-result.tsx`, `src/components/help-dialog.tsx` ve `src/pages/home-page.tsx` içindeki açıklamaları güncelle.

Skor deposu kayıtları mod kimliğine göre tuttuğu için yeni modun geçmişi kendiliğinden ayrılır.

## Veri ve lisanslar

- Sınır verileri: **geoBoundaries** (OpenStreetMap katkılarıyla), [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) — ayrıntılar `data/README.md`.
- Harita motoru: **Leaflet**, BSD-2-Clause.
- Fontlar: **Bricolage Grotesque**, **Instrument Sans**, **JetBrains Mono** (SIL Open Font License 1.1), Fontsource paketleriyle birlikte gelir.
