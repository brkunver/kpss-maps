import { ArrowRight, Trash2 } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { GAME_INFO, type GameMode } from "../lib/game-config"
import { formatDistance, formatNumber, formatPlayedAt } from "../lib/format"
import { clearScores, useScores, type ScoreRecord } from "../lib/score-store"
import { ConfirmDialog } from "./confirm-dialog"

type ScoreHistoryProps = {
  mode: GameMode
  highlightId?: string | null
  showEmptyAction?: boolean
  className?: string
}

function getRecordDetail(record: ScoreRecord) {
  if (record.mode === "locate") {
    return record.avgDistanceKm === null ? "Konum turu" : `Ort. ${formatDistance(record.avgDistanceKm)} mesafe`
  }

  return `${record.correctCount ?? 0}/${record.rounds} doğru`
}

export function ScoreHistory({ mode, highlightId = null, showEmptyAction = true, className }: ScoreHistoryProps) {
  const scores = useScores(mode)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const info = GAME_INFO[mode]

  function handleClear() {
    clearScores(mode)
    setConfirmOpen(false)
  }

  return (
    <div className={["score-history", className].filter(Boolean).join(" ")}>
      {scores.length === 0 ? (
        <div className="score-empty">
          <span className="score-empty__icon" aria-hidden="true">
            <span className="score-empty__ring" />
          </span>
          <div>
            <p className="score-empty__title">Henüz skorun yok.</p>
            <p className="score-empty__text">
              {showEmptyAction
                ? "İlk turunu tamamla; skorun burada görünsün."
                : "Bu oyunda tamamlanmış bir turun olduğunda burada listelenecek."}
            </p>
          </div>
          {showEmptyAction ? (
            <Link to={`/oyun/${mode}`} className="btn btn--small btn--ink">
              Oyna
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      ) : (
        <>
          <ol className="score-list" aria-label={`${info.title} son skorları`}>
            {scores.map((record, index) => {
              const isNew = record.id === highlightId
              const ratio = Math.round((record.score / record.maxScore) * 100)

              return (
                <li key={record.id} className={["score-row", isNew ? "score-row--new" : ""].filter(Boolean).join(" ")}>
                  <span className="score-row__rank" aria-label={`${index + 1}. sıra`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="score-row__main">
                    <div className="score-row__headline">
                      <span className="score-row__score">{formatNumber(record.score)}</span>
                      <span className="score-row__unit">puan</span>
                      {isNew ? <span className="badge badge--new">Bu tur</span> : null}
                    </div>
                    <p className="score-row__meta">
                      <span>{formatPlayedAt(record.playedAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getRecordDetail(record)}</span>
                    </p>
                  </div>
                  <span className="score-row__ratio" aria-label={`Yüzde ${ratio} başarı`}>
                    %{ratio}
                  </span>
                </li>
              )
            })}
          </ol>
          <div className="score-history__footer">
            <p>Son 10 skor bu cihazda saklanır.</p>
            <button type="button" className="text-button text-button--danger" onClick={() => setConfirmOpen(true)}>
              <Trash2 size={16} aria-hidden="true" />
              Geçmişi temizle
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Skorlar temizlensin mi?"
        description={`“${info.title}” oyununa ait kayıtlı tüm skorlar bu cihazdan silinecek. Bu işlem geri alınamaz.`}
        confirmLabel="Skorları temizle"
        onConfirm={handleClear}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  )
}
