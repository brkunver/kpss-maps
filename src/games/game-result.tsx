import { Home, RotateCcw } from "lucide-react"
import { Link } from "react-router-dom"
import { ScoreHistory } from "../components/score-history"
import { getProvince } from "../data/provinces"
import { GAME_INFO, getRating } from "../lib/game-config"
import { formatClock, formatDistance, formatNumber } from "../lib/format"
import type { ScoreRecord } from "../lib/score-store"
import { getLocateHighlights, type GameSummary } from "./types"

type GameResultProps = {
  summary: GameSummary
  record: ScoreRecord | null
  onRestart: () => void
}

const SEAL_RADIUS = 52
const SEAL_CIRCUMFERENCE = 2 * Math.PI * SEAL_RADIUS

function ResultMeter({ percent }: { percent: number }) {
  const clampedRatio = Math.min(1, Math.max(0, percent / 100))

  return (
    <div className="result-seal" aria-hidden="true">
      <svg className="result-seal__ring" viewBox="0 0 120 120">
        <circle className="result-seal__track" cx="60" cy="60" r={SEAL_RADIUS} />
        <circle
          className="result-seal__value"
          cx="60"
          cy="60"
          r={SEAL_RADIUS}
          strokeDasharray={SEAL_CIRCUMFERENCE}
          strokeDashoffset={SEAL_CIRCUMFERENCE * (1 - clampedRatio)}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className="result-seal__text">
        <strong>{percent}%</strong>
        <span>başarı</span>
      </div>
    </div>
  )
}

function Stat({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={["result-stat", wide ? "result-stat--wide" : ""].filter(Boolean).join(" ")}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

export function GameResult({ summary, record, onRestart }: GameResultProps) {
  const info = GAME_INFO[summary.mode]
  const ratio = summary.score / summary.maxScore
  const percent = Math.round(ratio * 100)
  const rating = getRating(ratio)
  const highlights = getLocateHighlights(summary.answers)
  const missed = summary.answers
    .filter(answer => answer.mode !== "locate" && !answer.correct)
    .map(answer => ({ answer, province: getProvince(answer.provinceId) }))
    .filter((entry): entry is { answer: typeof entry.answer; province: NonNullable<typeof entry.province> } =>
      Boolean(entry.province),
    )

  const closestProvince = highlights.closest ? getProvince(highlights.closest.provinceId) : undefined
  const farthestProvince = highlights.farthest ? getProvince(highlights.farthest.provinceId) : undefined

  return (
    <main id="main" className="game-main game-main--result" tabIndex={-1}>
      <div className="game-container result-container">
        <section className="result-hero" aria-labelledby="result-title">
          <div className="result-confetti" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => (
              <span key={index} className={`result-confetti__piece result-confetti__piece--${index + 1}`} />
            ))}
          </div>

          <div className="result-hero__copy">
            <p className="eyebrow eyebrow--light">TUR TAMAMLANDI · {info.title.toLocaleUpperCase("tr-TR")}</p>
            <h1 id="result-title" className="result-hero__title">
              {rating.title}
            </h1>
            <p className="result-hero__note">{rating.note}</p>

            <div className="result-score">
              <span className="result-score__value">{formatNumber(summary.score)}</span>
              <span className="result-score__max">/ {formatNumber(summary.maxScore)} puan</span>
            </div>
            <div className="result-meter" role="img" aria-label={`Maksimum puanın yüzde ${percent}'ini topladın.`}>
              <span style={{ width: `${percent}%` }} />
            </div>

            <div className="result-actions">
              <button type="button" className="btn btn--primary btn--large" onClick={onRestart}>
                <RotateCcw size={19} aria-hidden="true" />
                Tekrar oyna
              </button>
              <Link to="/" className="btn btn--outline-light btn--large">
                <Home size={19} aria-hidden="true" />
                Ana sayfa
              </Link>
            </div>
          </div>

          <ResultMeter percent={percent} />
        </section>

        <div className="result-grid">
          <section className="result-card" aria-labelledby="result-stats-title">
            <p className="eyebrow">TUR ÖZETİ</p>
            <h2 id="result-stats-title" className="result-card__title">
              Rakamlar ne diyor?
            </h2>

            {summary.mode === "locate" ? (
              <>
                <div className="result-stats">
                  <Stat
                    label="Ortalama mesafe"
                    value={summary.avgDistanceKm === null ? "—" : formatDistance(summary.avgDistanceKm)}
                  />
                  <Stat label="Süre" value={formatClock(summary.durationSec)} />
                  <Stat
                    label="En isabetli tahminin"
                    wide
                    value={
                      highlights.closest && closestProvince
                        ? `${closestProvince.name} · ${formatDistance(highlights.closest.distanceKm)} · ${formatNumber(highlights.closest.score)} puan`
                        : "—"
                    }
                  />
                  <Stat
                    label="En uzak tahminin"
                    wide
                    value={
                      highlights.farthest && farthestProvince
                        ? `${farthestProvince.name} · ${formatDistance(highlights.farthest.distanceKm)} · ${formatNumber(highlights.farthest.score)} puan`
                        : "—"
                    }
                  />
                </div>
                <p className="result-hint">
                  Daha yüksek puan için ilin merkezine yakın işaretlemeye çalış. Her yeni turda 81 il yeniden
                  karıştırılır.
                </p>
              </>
            ) : (
              <>
                <div className="result-stats">
                  <Stat label="Doğru cevap" value={`${summary.correctCount ?? 0} / ${summary.rounds}`} />
                  <Stat label="Yanlış cevap" value={`${summary.rounds - (summary.correctCount ?? 0)}`} />
                  <Stat label="Başarı" value={`%${percent}`} />
                  <Stat label="Süre" value={formatClock(summary.durationSec)} />
                </div>

                {missed.length > 0 ? (
                  <details className="missed">
                    <summary>
                      Kaçırdığın iller
                      <span className="missed__count">{missed.length}</span>
                    </summary>
                    <ul className="missed__list">
                      {missed.map(entry => (
                        <li key={entry.province.id}>
                          <span className="missed__code">{entry.province.id}</span>
                          {entry.province.name}
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : (
                  <p className="result-perfect">Tek bir hata bile yok. 81 ilin tamamı doğru!</p>
                )}

                {missed.length > 0 ? (
                  <p className="result-hint">
                    Listeyi kapatmadan önce bir göz at; bir sonraki turda çoğu aklında kalacak.
                  </p>
                ) : null}
              </>
            )}
          </section>

          <section className="result-card" aria-labelledby="result-history-title">
            <div className="result-card__head">
              <div>
                <p className="eyebrow">GEÇMİŞ</p>
                <h2 id="result-history-title" className="result-card__title">
                  Son turların
                </h2>
              </div>
              <span className="badge badge--soft">Son 10</span>
            </div>
            <ScoreHistory mode={summary.mode} highlightId={record?.id ?? null} showEmptyAction={false} />
          </section>
        </div>
      </div>
    </main>
  )
}
