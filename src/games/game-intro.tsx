import { CircleHelp, Play } from "lucide-react"
import { MapArt } from "../components/map-art"
import { ScoreHistory } from "../components/score-history"
import { GAME_INFO, MAX_LOCATE_TOTAL_SCORE, MAX_TOTAL_SCORE, type GameMode } from "../lib/game-config"
import { formatNumber } from "../lib/format"

type GameIntroProps = {
  mode: GameMode
  onStart: () => void
  onHelp: () => void
}

const INTRO_STEPS: Record<GameMode, Array<{ title: string; text: string }>> = {
  locate: [
    { title: "İli oku.", text: "Karşına rastgele bir il adı gelir." },
    { title: "Haritada işaretle.", text: "Boş Türkiye haritasında tahmin ettiğin yere dokun." },
    { title: "Sonucu gör.", text: "Gerçek sınır, konum ve mesafe puanı anında haritada belirir." },
  ],
  select: [
    { title: "İli oku.", text: "Sorulan ilin adı ekranda belirir." },
    { title: "Sınırı seç.", text: "81 ilin sınırları açık haritada doğru ili bulup üzerine dokun." },
    {
      title: "Sonucu gör.",
      text: "Doğru il 1000, komşu il 100 puan; yanlışsa seçtiğin kırmızı, doğrusu yeşil görünür.",
    },
  ],
  type: [
    { title: "Boyalı ili tanı.", text: "Haritada yanıp sönen tek il senin sorun." },
    { title: "Adını yaz.", text: "Önerilerden seç ya da adı tam yazıp Enter'a bas." },
    {
      title: "Sonucu gör.",
      text: "Doğru il 1000, komşu il 100 puan; diğer yanlışlarda doğru ilin adını ve yerini görürsün.",
    },
  ],
}

const INTRO_TIPS: Record<GameMode, string> = {
  locate:
    "İlin merkezine yaklaştıkça puanın artar; il sınırları içinde tahmin yaparsan +50 bonus kazanırsın. 81 ilin tamamı bir kez sorulur.",
  select:
    "Küçük illerde yakınlaşmak için haritayı iki parmakla büyüt veya + düğmesini kullan. Doğru ilin komşusunu seçersen 100 puan kazanırsın; her il için tek deneme hakkın var.",
  type: "Türkçe karakter yazmak zorunda değilsin: “Sanliurfa” da Şanlıurfa'yı, “Istanbul” da İstanbul'u bulur. Doğru ilin komşusunu bilirsen 100 puan kazanırsın.",
}

const ART_LABELS: Record<GameMode, string> = {
  locate: "SINIR YOK",
  select: "81 İL AÇIK",
  type: "TEK İL BOYALI",
}

export function GameIntro({ mode, onStart, onHelp }: GameIntroProps) {
  const info = GAME_INFO[mode]
  const steps = INTRO_STEPS[mode]

  return (
    <main id="main" className="game-main game-main--intro" tabIndex={-1}>
      <div className="game-container">
        <section className={`intro-hero intro-hero--${mode}`} aria-labelledby="intro-title">
          <div className="intro-hero__copy">
            <p className="eyebrow eyebrow--light">{info.tag} · 81 İL</p>
            <h1 id="intro-title" className="intro-hero__title">
              {info.title}
            </h1>
            <p className="intro-hero__lead">{info.description}</p>
            <div className="intro-hero__actions">
              <button type="button" className="btn btn--primary btn--large" onClick={onStart}>
                <Play size={19} fill="currentColor" aria-hidden="true" />
                Oyuna başla
              </button>
              <button type="button" className="btn btn--outline-light btn--large" onClick={onHelp}>
                <CircleHelp size={19} aria-hidden="true" />
                Nasıl oynanır?
              </button>
            </div>
            <p className="intro-hero__meta">
              <span>81 soru</span>
              <span>~10–15 dk</span>
              <span>en fazla {formatNumber(mode === "locate" ? MAX_LOCATE_TOTAL_SCORE : MAX_TOTAL_SCORE)} puan</span>
            </p>
          </div>

          <div className="intro-hero__art" aria-hidden="true">
            <div className="intro-art">
              <div className="intro-art__top">
                <span>{ART_LABELS[mode]}</span>
                <span>39°K · 35°D</span>
              </div>
              <MapArt variant={mode} />
            </div>
          </div>
        </section>

        <div className="intro-grid">
          <section className="intro-card" aria-labelledby="intro-steps-title">
            <p className="eyebrow">TUR PLANI</p>
            <h2 id="intro-steps-title" className="intro-card__title">
              Nasıl oynanır?
            </h2>
            <ol className="intro-steps">
              {steps.map((step, index) => (
                <li key={step.title} className="intro-step">
                  <span className="intro-step__index" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="intro-step__title">{step.title}</h3>
                    <p className="intro-step__text">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="intro-tip">
              <span className="intro-tip__label">İpucu</span>
              <p>{INTRO_TIPS[mode]}</p>
            </div>
          </section>

          <section className="intro-card intro-card--history" aria-labelledby="intro-history-title">
            <div className="intro-card__head">
              <div>
                <p className="eyebrow">GEÇMİŞ</p>
                <h2 id="intro-history-title" className="intro-card__title">
                  Önceki turların
                </h2>
              </div>
              <span className="badge badge--soft">Son 10</span>
            </div>
            <ScoreHistory mode={mode} showEmptyAction={false} />
          </section>
        </div>
      </div>
    </main>
  )
}
