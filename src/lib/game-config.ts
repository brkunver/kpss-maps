export const GAME_MODES = ["locate", "select", "type"] as const

export type GameMode = (typeof GAME_MODES)[number]

export type GameInfo = {
  id: GameMode
  title: string
  shortTitle: string
  tag: string
  description: string
}

export const TOTAL_ROUNDS = 81
export const MAX_QUESTION_SCORE = 1000
export const NEIGHBOR_SCORE = 100
export const SCORE_DECAY_KM = 200
export const BOUNDARY_BONUS = 50
export const MAX_LOCATE_QUESTION_SCORE = MAX_QUESTION_SCORE + BOUNDARY_BONUS
export const MAX_TOTAL_SCORE = TOTAL_ROUNDS * MAX_QUESTION_SCORE
export const MAX_LOCATE_TOTAL_SCORE = TOTAL_ROUNDS * MAX_LOCATE_QUESTION_SCORE

export const GAME_INFO: Record<GameMode, GameInfo> = {
  locate: {
    id: "locate",
    title: "Boş Haritada Bul",
    shortTitle: "Boş Harita",
    tag: "Konum tahmini",
    description:
      "Sınır yok, il adı yok. Sadece Türkiye'nin dış çizgisi ve senin pusulan. İli işaretle, gerçek yerini ve sınırını gör.",
  },
  select: {
    id: "select",
    title: "Sınırlardan Seç",
    shortTitle: "Sınırlardan Seç",
    tag: "Haritadan seçme",
    description:
      "81 ilin sınırı açık. Sorulan ili haritada bulup üzerine dokun. Doğru il 1000, komşu il 100 puan kazandırır; değilse doğru sınırı görürsün.",
  },
  type: {
    id: "type",
    title: "Şehri Yaz",
    shortTitle: "Şehri Yaz",
    tag: "İsim yazma",
    description:
      "Haritada boyalı duran ili tanı, adını yaz. Otomatik tamamlama sana yol gösterir; doğru il 1000, komşu il 100 puan kazandırır.",
  },
}

export function isGameMode(value: string | undefined): value is GameMode {
  return GAME_MODES.some(mode => mode === value)
}

export type Rating = {
  title: string
  note: string
}

const FALLBACK_RATING: Rating = {
  title: "Keşfe Devam",
  note: "Her tur yeni bir keşif. Haritayla biraz daha vakit geçir.",
}

const RATINGS: Array<Rating & { minRatio: number }> = [
  {
    minRatio: 0.9,
    title: "Türkiye Haritacısı",
    note: "Pusulan şaşmıyor. Neredeyse her ili tam yerinde buldun.",
  },
  {
    minRatio: 0.75,
    title: "Usta Coğrafyacı",
    note: "Haritayı iyi tanıyorsun. Birkaç tur daha, zirve senin.",
  },
  {
    minRatio: 0.6,
    title: "Keskin Gözlü",
    note: "İyi iş! Sınırlar ve konumlar hafızana yerleşiyor.",
  },
  {
    minRatio: 0.4,
    title: "Yol Alıyor",
    note: "Sağlam bir başlangıç. Tekrar oynadıkça puanın yükselecek.",
  },
]

export function getRating(ratio: number): Rating {
  return RATINGS.find(rating => ratio >= rating.minRatio) ?? FALLBACK_RATING
}
