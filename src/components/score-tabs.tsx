import { Crosshair, MousePointerClick, TextCursorInput } from "lucide-react"
import { useRef, useState, type KeyboardEvent } from "react"
import { GAME_INFO, GAME_MODES, type GameMode } from "../lib/game-config"
import { useScores } from "../lib/score-store"
import { ScoreHistory } from "./score-history"

const TAB_ICONS = {
  locate: Crosshair,
  select: MousePointerClick,
  type: TextCursorInput,
}

export function ScoreTabs() {
  const [activeMode, setActiveMode] = useState<GameMode>("locate")
  const locateScores = useScores("locate")
  const selectScores = useScores("select")
  const typeScores = useScores("type")
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const counts: Record<GameMode, number> = {
    locate: locateScores.length,
    select: selectScores.length,
    type: typeScores.length,
  }

  function selectTab(index: number) {
    const mode = GAME_MODES[index]

    if (!mode) {
      return
    }

    setActiveMode(mode)
    tabRefs.current[index]?.focus()
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowRight") {
      event.preventDefault()
      selectTab((index + 1) % GAME_MODES.length)
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      selectTab((index - 1 + GAME_MODES.length) % GAME_MODES.length)
    } else if (event.key === "Home") {
      event.preventDefault()
      selectTab(0)
    } else if (event.key === "End") {
      event.preventDefault()
      selectTab(GAME_MODES.length - 1)
    }
  }

  return (
    <div className="history-panel">
      <div className="history-tabs" role="tablist" aria-label="Skor geçmişi için oyun seç">
        {GAME_MODES.map((mode, index) => {
          const info = GAME_INFO[mode]
          const Icon = TAB_ICONS[mode]
          const isActive = mode === activeMode

          return (
            <button
              key={mode}
              ref={element => {
                tabRefs.current[index] = element
              }}
              id={`history-tab-${mode}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`history-panel-${mode}`}
              tabIndex={isActive ? 0 : -1}
              className={["history-tab", isActive ? "is-active" : ""].filter(Boolean).join(" ")}
              onClick={() => setActiveMode(mode)}
              onKeyDown={event => handleTabKeyDown(event, index)}
            >
              <span className="history-tab__icon" aria-hidden="true">
                <Icon size={17} strokeWidth={2.2} />
              </span>
              <span className="history-tab__label">
                <small>{info.tag}</small>
                <strong>{info.title}</strong>
              </span>
              <span className="history-tab__count" aria-label={`${counts[mode]} kayıtlı skor`}>
                {counts[mode]}
              </span>
            </button>
          )
        })}
      </div>
      <div
        className="history-panel__body"
        id={`history-panel-${activeMode}`}
        role="tabpanel"
        aria-labelledby={`history-tab-${activeMode}`}
      >
        <ScoreHistory mode={activeMode} />
      </div>
    </div>
  )
}
