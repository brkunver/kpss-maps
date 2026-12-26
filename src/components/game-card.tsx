import { ArrowUpRight, Crosshair, MousePointer2, MousePointerClick, TextCursorInput } from "lucide-react"
import { Link } from "react-router-dom"
import { MapArt } from "./map-art"
import { GAME_INFO, type GameMode } from "../lib/game-config"

type GameCardProps = {
  mode: GameMode
}

const CARD_ICONS = {
  locate: Crosshair,
  select: MousePointerClick,
  type: TextCursorInput,
}

const ART_LABELS: Record<GameMode, string> = {
  locate: "Sınır yok",
  select: "81 il açık",
  type: "Tek il boyalı",
}

const ART_CODES: Record<GameMode, string> = {
  locate: "? / 81",
  select: "01 / 81",
  type: "01 / 81",
}

export function GameCard({ mode }: GameCardProps) {
  const info = GAME_INFO[mode]
  const Icon = CARD_ICONS[mode]

  return (
    <Link
      to={`/oyun/${mode}`}
      className={`game-card game-card--${mode}`}
      aria-label={`${info.title}: ${info.tag}. Oyunu aç.`}
    >
      <div className="game-card__art">
        <div className="game-card__art-top" aria-hidden="true">
          <span>{ART_LABELS[mode]}</span>
          <span>{ART_CODES[mode]}</span>
        </div>
        <MapArt variant={mode} />

        {mode === "locate" ? (
          <span className="card-coord" aria-hidden="true">
            39°56′K · 32°51′D
          </span>
        ) : null}

        {mode === "select" ? (
          <span className="card-cursor" aria-hidden="true">
            <MousePointer2 size={22} strokeWidth={2.2} />
          </span>
        ) : null}

        {mode === "type" ? (
          <div className="card-typing" aria-hidden="true">
            <span className="card-typing__icon">
              <TextCursorInput size={15} />
            </span>
            <span className="card-typing__text">Ant</span>
            <span className="card-typing__caret" />
            <span className="card-typing__suggestion">
              Antalya <small>07</small>
            </span>
          </div>
        ) : null}
      </div>

      <div className="game-card__body">
        <p className="game-card__tag">
          <span className="game-card__tag-icon" aria-hidden="true">
            <Icon size={15} strokeWidth={2.2} />
          </span>
          {info.tag}
        </p>
        <h3 className="game-card__title">{info.title}</h3>
        <p className="game-card__text">{info.description}</p>
        <div className="game-card__footer">
          <span className="game-card__meta">81 il · 81.000 puan</span>
          <span className="game-card__play">
            Oyna
            <span className="game-card__arrow" aria-hidden="true">
              <ArrowUpRight size={18} />
            </span>
          </span>
        </div>
      </div>
    </Link>
  )
}
