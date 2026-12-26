import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ConfirmDialog } from "../components/confirm-dialog"
import { HelpDialog } from "../components/help-dialog"
import { GameIntro } from "../games/game-intro"
import { GameResult } from "../games/game-result"
import { GameStage } from "../games/game-stage"
import { GameTopbar } from "../games/game-topbar"
import { useGameSession } from "../games/use-game-session"
import { GAME_INFO, type GameMode } from "../lib/game-config"
import { addScore, type ScoreRecord } from "../lib/score-store"

type GamePageProps = {
  mode: GameMode
}

export function GamePage({ mode }: GamePageProps) {
  const navigate = useNavigate()
  const [helpOpen, setHelpOpen] = useState(false)
  const [exitOpen, setExitOpen] = useState(false)
  const [lastRecord, setLastRecord] = useState<ScoreRecord | null>(null)
  const session = useGameSession(mode, summary => {
    const record = addScore({
      mode: summary.mode,
      score: summary.score,
      maxScore: summary.maxScore,
      rounds: summary.rounds,
      correctCount: summary.correctCount,
      avgDistanceKm: summary.avgDistanceKm,
      durationSec: summary.durationSec,
    })

    setLastRecord(record)
  })
  const { status, phase } = session
  const isPlaying = status === "playing"

  useEffect(() => {
    document.title = `${GAME_INFO[mode].title} — Pusula`
  }, [mode])

  useEffect(() => {
    if (!isPlaying) {
      return
    }

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ""
    }

    window.addEventListener("beforeunload", handleBeforeUnload)

    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [isPlaying])

  useEffect(() => {
    if (status === "finished") {
      window.scrollTo(0, 0)
    }
  }, [status])

  function handleExit() {
    if (isPlaying) {
      setExitOpen(true)
      return
    }

    navigate("/")
  }

  function handleRestart() {
    setLastRecord(null)
    session.restart()
    window.scrollTo(0, 0)
  }

  return (
    <div className="game-page">
      <a href="#main" className="skip-link">
        İçeriğe geç
      </a>

      <GameTopbar
        mode={mode}
        status={status}
        index={session.index}
        total={session.total}
        answered={phase === "answered"}
        score={session.score}
        onExit={handleExit}
        onHelp={() => setHelpOpen(true)}
      />

      {status === "intro" ? <GameIntro mode={mode} onStart={session.start} onHelp={() => setHelpOpen(true)} /> : null}

      {isPlaying ? <GameStage mode={mode} session={session} /> : null}

      {status === "finished" && session.summary ? (
        <GameResult summary={session.summary} record={lastRecord} onRestart={handleRestart} />
      ) : null}

      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />

      <ConfirmDialog
        open={exitOpen}
        title="Oyundan çıkılsın mı?"
        description="Bu turdaki ilerlemen kaydedilmeyecek. Skorun yalnızca 81 sorunun tamamı bittiğinde listeye eklenir."
        confirmLabel="Çıkış yap"
        cancelLabel="Oyuna devam et"
        onConfirm={() => {
          setExitOpen(false)
          navigate("/")
        }}
        onClose={() => setExitOpen(false)}
      />
    </div>
  )
}
