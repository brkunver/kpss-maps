import { ArrowLeft, CircleHelp } from "lucide-react"
import { Logo } from "../components/logo"
import { GAME_INFO, type GameMode } from "../lib/game-config"
import { formatNumber } from "../lib/format"
import type { GameStatus } from "./types"

type GameTopbarProps = {
  mode: GameMode
  status: GameStatus
  index: number
  total: number
  answered: boolean
  score: number
  onExit: () => void
  onHelp: () => void
}

export function GameTopbar({ mode, status, index, total, answered, score, onExit, onHelp }: GameTopbarProps) {
  const info = GAME_INFO[mode]
  const isPlaying = status === "playing"
  const completed = index + (answered ? 1 : 0)
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0
  const modeLabel = status === "finished" ? "Tur tamamlandı" : info.shortTitle

  return (
    <header className="game-topbar">
      <div className="game-topbar__left">
        <button
          type="button"
          className="topbar-back"
          onClick={onExit}
          aria-label={isPlaying ? "Oyundan çık" : "Ana sayfaya dön"}
        >
          <ArrowLeft size={20} aria-hidden="true" />
          <span>{isPlaying ? "Çıkış" : "Ana sayfa"}</span>
        </button>
        <button type="button" className="topbar-brand" onClick={onExit} aria-label="Pusula ana sayfa">
          <Logo inverted />
        </button>
        <span className="topbar-divider" aria-hidden="true" />
        <span className="topbar-mode">{modeLabel}</span>
      </div>

      {isPlaying ? (
        <>
          <div className="topbar-progress">
            <div className="topbar-progress__labels">
              <span>
                Soru <strong>{Math.min(index + 1, total)}</strong> / {total}
              </span>
              <span>{percent}%</span>
            </div>
            <div
              className="topbar-progress__track"
              role="progressbar"
              aria-label="Oyun ilerlemesi"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={completed}
            >
              <span style={{ width: `${percent}%` }} />
            </div>
          </div>

          <div className="game-topbar__right">
            <div className="topbar-score">
              <span>PUAN</span>
              <strong>{formatNumber(score)}</strong>
            </div>
            <button type="button" className="topbar-icon-button" onClick={onHelp} aria-label="Nasıl oynanır?">
              <CircleHelp size={20} aria-hidden="true" />
            </button>
          </div>
        </>
      ) : (
        <div className="game-topbar__right">
          <button type="button" className="topbar-help" onClick={onHelp} aria-label="Nasıl oynanır?">
            <CircleHelp size={17} aria-hidden="true" />
            <span>Nasıl oynanır?</span>
          </button>
        </div>
      )}

      {isPlaying ? (
        <div className="topbar-mobile-progress" aria-hidden="true">
          <span style={{ width: `${percent}%` }} />
        </div>
      ) : null}
    </header>
  )
}
