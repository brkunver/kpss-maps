import { ArrowRight, Crosshair, MousePointerClick, TextCursorInput } from "lucide-react"
import { useEffect, useRef, type RefObject } from "react"
import { ProvinceCombobox } from "../components/province-combobox"
import { TurkeyMap } from "../components/turkey-map"
import { getProvince, type Province } from "../data/provinces"
import { MAX_QUESTION_SCORE, NEIGHBOR_SCORE, type GameMode } from "../lib/game-config"
import { formatDistance, formatNumber } from "../lib/format"
import { getDistanceTier } from "../lib/geo"
import type { GameAnswer, GamePhase } from "./types"
import type { GameSession } from "./use-game-session"

type GameStageProps = {
  mode: GameMode
  session: GameSession
}

type PromptMetaProps = {
  index: number
  total: number
  remaining: number
}

type NextButtonProps = {
  isLast: boolean
  onNext: () => void
  buttonRef: RefObject<HTMLButtonElement | null>
}

function getTitleClass(name: string, baseClass: string) {
  return name.length >= 12 ? `${baseClass} ${baseClass}--long` : baseClass
}

function getAnnouncement(answer: GameAnswer | null) {
  if (!answer) {
    return ""
  }

  const target = getProvince(answer.provinceId)

  if (!target) {
    return ""
  }

  if (answer.mode === "locate") {
    const bonusText = answer.bonusScore > 0 ? ` İl sınırları içi bonus: ${answer.bonusScore} puan.` : ""

    return `${target.name}: ${answer.score} puan. Tahminin gerçek konumdan ${formatDistance(answer.distanceKm)} uzakta.${bonusText}`
  }

  if (!answer.correct && answer.neighbor) {
    const given = getProvince(answer.givenProvinceId)

    return `Doğru cevap ${target.name}. ${given?.name ?? "Seçtiğin il"} komşu il olduğu için ${answer.score} puan kazandın.`
  }

  return `${answer.correct ? "Doğru" : "Yanlış"}. Doğru cevap ${target.name}. ${answer.score} puan.`
}

function PromptMeta({ index, total, remaining }: PromptMetaProps) {
  return (
    <div className="prompt-meta">
      <span>
        SORU <strong>{String(index + 1).padStart(2, "0")}</strong> / {total}
      </span>
      <span>{remaining > 0 ? `${remaining} il kaldı` : "Son il"}</span>
    </div>
  )
}

function NextButton({ isLast, onNext, buttonRef }: NextButtonProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      className="btn btn--primary btn--large btn--block feedback__next"
      onClick={onNext}
    >
      {isLast ? "Sonuçları gör" : "Sonraki il"}
      <ArrowRight size={20} aria-hidden="true" />
    </button>
  )
}

function FeedbackTotal({ score }: { score: number }) {
  return (
    <div className="feedback-total">
      <span>Toplam puanın</span>
      <strong>{formatNumber(score)}</strong>
    </div>
  )
}

export function GameStage({ mode, session }: GameStageProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const nextButtonRef = useRef<HTMLButtonElement>(null)
  const { index, total, phase, currentProvince, currentAnswer, score } = session
  const isLast = index >= total - 1
  const remaining = total - index - (phase === "answered" ? 1 : 0)
  const announcement = getAnnouncement(currentAnswer)

  useEffect(() => {
    if (phase === "idle") {
      panelRef.current?.focus()
    }
  }, [index, phase])

  useEffect(() => {
    if (phase === "answered") {
      nextButtonRef.current?.focus()
    }
  }, [index, phase])

  if (!currentProvince) {
    return null
  }

  function renderQuestion(province: Province) {
    if (mode === "locate") {
      return (
        <div className="prompt">
          <p className="prompt-kicker">
            <Crosshair size={16} strokeWidth={2.3} aria-hidden="true" />
            Bu il nerede?
          </p>
          <h2 className={getTitleClass(province.name, "prompt-title")}>{province.name}</h2>
          <p className="prompt-text">Boş haritada tahmin ettiğin yere dokun. Sınırları boş ver, önce yerini düşün.</p>
          <div className="prompt-note">
            <span className="prompt-note__dot" aria-hidden="true" />
            İlin merkezine yaklaştıkça puanın artar; il sınırı içinde tahmine bonus kazanırsın.
          </div>
        </div>
      )
    }

    if (mode === "select") {
      return (
        <div className="prompt">
          <p className="prompt-kicker">
            <MousePointerClick size={16} strokeWidth={2.3} aria-hidden="true" />
            Sınırlardan bul
          </p>
          <h2 className={getTitleClass(province.name, "prompt-title")}>{province.name}</h2>
          <p className="prompt-text">
            Haritada bu ilin sınırını bul ve üzerine dokun. Doğru il {formatNumber(MAX_QUESTION_SCORE)} puan, komşu bir
            il {formatNumber(NEIGHBOR_SCORE)} puan kazandırır. Tek deneme hakkın var.
          </p>
          <div className="prompt-note">
            <span className="prompt-note__dot" aria-hidden="true" />
            Küçük iller için haritayı yakınlaştırabilirsin.
          </div>
        </div>
      )
    }

    return (
      <div className="prompt">
        <p className="prompt-kicker">
          <TextCursorInput size={16} strokeWidth={2.3} aria-hidden="true" />
          Boyalı il
        </p>
        <h2 className="prompt-title prompt-title--question">Boyalı il hangisi?</h2>
        <p className="prompt-text">
          Haritada yanıp sönen ili tanı ve adını yaz. Doğru il {formatNumber(MAX_QUESTION_SCORE)} puan, komşu bir il{" "}
          {formatNumber(NEIGHBOR_SCORE)} puan kazandırır.
        </p>
        <ProvinceCombobox key={index} onPick={picked => session.submitType(picked.id)} />
      </div>
    )
  }

  function renderLocateFeedback(answer: Extract<GameAnswer, { mode: "locate" }>) {
    const target = getProvince(answer.provinceId)

    if (!target) {
      return null
    }

    const tier = getDistanceTier(answer.distanceKm)

    return (
      <div className="feedback">
        <div className="feedback__top">
          <p className="prompt-kicker">SONUÇ</p>
          <span className={`result-badge result-badge--${tier.key}`}>{tier.label}</span>
        </div>
        <div className="feedback__score">
          <strong>{formatNumber(answer.score)}</strong>
          <span>puan</span>
        </div>
        {answer.bonusScore > 0 ? (
          <p className="feedback-bonus">İl sınırları içi bonus · +{formatNumber(answer.bonusScore)} puan</p>
        ) : null}
        <h2 className={getTitleClass(target.name, "feedback-answer")}>
          {target.name}
          <span className="feedback-answer__code">{target.id}</span>
        </h2>
        <p className="feedback-text">
          Tahminin gerçek konumdan <strong>{formatDistance(answer.distanceKm)}</strong> uzakta kaldı.
        </p>
        <FeedbackTotal score={score} />
        <NextButton isLast={isLast} onNext={session.next} buttonRef={nextButtonRef} />
      </div>
    )
  }

  function renderChoiceFeedback(answer: Extract<GameAnswer, { mode: "select" | "type" }>) {
    const target = getProvince(answer.provinceId)
    const given = getProvince(answer.givenProvinceId)

    if (!target) {
      return null
    }

    const isNeighbor = !answer.correct && answer.neighbor
    let explanation = `${target.name} ilini doğru bildin.`

    if (isNeighbor && answer.mode === "select") {
      explanation = `Haritada ${given?.name ?? "komşu bir ili"} seçtin. Doğru cevap ${target.name}. Komşu il olduğu için ${answer.score} puan kazandın.`
    } else if (!answer.correct && answer.mode === "select") {
      explanation = `Haritada ${given?.name ?? "yanlış bir ili"} seçtin. Doğru cevap ${target.name}.`
    } else if (isNeighbor && answer.mode === "type") {
      explanation = `Boyalı il ${target.name} idi. ${given?.name ?? answer.givenText} komşu il olduğu için ${answer.score} puan kazandın.`
    } else if (!answer.correct && answer.mode === "type") {
      explanation = `Cevabın: ${answer.givenText}. Doğru cevap: ${target.name}.`
    } else if (answer.correct && answer.mode === "type") {
      explanation = `Boyalı il ${target.name} idi, doğru bildin.`
    }

    return (
      <div className="feedback">
        <div className="feedback__top">
          <p className="prompt-kicker">SONUÇ</p>
          <span className={`result-badge result-badge--${answer.correct ? "correct" : isNeighbor ? "near" : "wrong"}`}>
            {answer.correct ? "Doğru" : isNeighbor ? "Komşu il" : "Yanlış"}
          </span>
        </div>
        <div className="feedback__score">
          <strong>
            {answer.score > 0 ? "+" : ""}
            {formatNumber(answer.score)}
          </strong>
          <span>puan</span>
        </div>
        <h2 className={getTitleClass(target.name, "feedback-answer")}>
          {target.name}
          <span className="feedback-answer__code">{target.id}</span>
        </h2>
        <p className="feedback-text">{explanation}</p>
        <FeedbackTotal score={score} />
        <NextButton isLast={isLast} onNext={session.next} buttonRef={nextButtonRef} />
      </div>
    )
  }

  function renderContent(province: Province) {
    if (!currentAnswer) {
      return renderQuestion(province)
    }

    if (currentAnswer.mode === "locate") {
      return renderLocateFeedback(currentAnswer)
    }

    return renderChoiceFeedback(currentAnswer)
  }

  const guess = currentAnswer?.mode === "locate" ? currentAnswer.guess : null
  const selectedId = currentAnswer?.mode === "select" ? currentAnswer.givenProvinceId : null
  const answerCorrect = currentAnswer && currentAnswer.mode !== "locate" ? currentAnswer.correct : null

  return (
    <main id="main" className={`game-main game-main--play game-main--${mode}`} tabIndex={-1}>
      <div className="stage">
        <section className={`stage-panel stage-panel--${mode} stage-panel--${phase}`} aria-label="Soru paneli">
          <div ref={panelRef} className="stage-panel__inner" tabIndex={-1}>
            <PromptMeta index={index} total={total} remaining={remaining} />
            {renderContent(currentProvince)}
          </div>
        </section>

        <section className="stage-map" aria-label="Türkiye haritası">
          <TurkeyMap
            mode={mode}
            phase={phase as GamePhase}
            questionKey={`${mode}-${index}`}
            targetId={currentProvince.id}
            guess={guess}
            selectedId={selectedId}
            answerCorrect={answerCorrect}
            onLocateGuess={(lat, lng) => session.submitLocate({ lat, lng })}
            onProvinceSelect={session.submitSelect}
          />
        </section>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </main>
  )
}
