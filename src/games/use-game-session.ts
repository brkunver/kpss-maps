import { useRef, useState } from "react"
import { areProvincesNeighbors, getProvince, provinces } from "../data/provinces"
import {
  BOUNDARY_BONUS,
  MAX_LOCATE_TOTAL_SCORE,
  MAX_QUESTION_SCORE,
  MAX_TOTAL_SCORE,
  NEIGHBOR_SCORE,
  TOTAL_ROUNDS,
  type GameMode,
} from "../lib/game-config"
import { haversineKm, isPointInGeometry, scoreForDistance, type Coordinates } from "../lib/geo"
import { shuffle } from "../lib/random"
import type { GameAnswer, GamePhase, GameStatus, GameSummary, LocateAnswer } from "./types"

function buildSummary(mode: GameMode, answers: GameAnswer[], durationSec: number): GameSummary {
  const score = answers.reduce((total, answer) => total + answer.score, 0)
  const locateAnswers = answers.filter((answer): answer is LocateAnswer => answer.mode === "locate")
  const correctCount =
    mode === "locate" ? null : answers.filter(answer => answer.mode !== "locate" && answer.correct).length
  const avgDistanceKm =
    locateAnswers.length > 0
      ? locateAnswers.reduce((total, answer) => total + answer.distanceKm, 0) / locateAnswers.length
      : null

  return {
    mode,
    score,
    maxScore: mode === "locate" ? MAX_LOCATE_TOTAL_SCORE : MAX_TOTAL_SCORE,
    rounds: TOTAL_ROUNDS,
    answers,
    correctCount,
    avgDistanceKm,
    durationSec,
  }
}

export function useGameSession(mode: GameMode, onFinish: (summary: GameSummary) => void) {
  const [status, setStatus] = useState<GameStatus>("intro")
  const [order, setOrder] = useState<string[]>([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<GameAnswer[]>([])
  const [finishedSummary, setFinishedSummary] = useState<GameSummary | null>(null)
  const startedAtRef = useRef(0)

  const currentProvince = order[index] ? getProvince(order[index]) : undefined
  const phase: GamePhase = answers.length > index ? "answered" : "idle"
  const currentAnswer = phase === "answered" ? (answers[index] ?? null) : null
  const score = answers.reduce((total, answer) => total + answer.score, 0)

  function start() {
    startedAtRef.current = performance.now()
    setOrder(shuffle(provinces.map(province => province.id)))
    setIndex(0)
    setAnswers([])
    setFinishedSummary(null)
    setStatus("playing")
  }

  function submitLocate(guess: Coordinates) {
    if (status !== "playing" || mode !== "locate" || phase !== "idle" || !currentProvince) {
      return
    }

    const distanceKm = haversineKm(guess, { lat: currentProvince.lat, lng: currentProvince.lng })
    const bonusScore = isPointInGeometry(currentProvince.feature.geometry, guess) ? BOUNDARY_BONUS : 0
    const answer: LocateAnswer = {
      mode: "locate",
      provinceId: currentProvince.id,
      score: scoreForDistance(distanceKm) + bonusScore,
      bonusScore,
      distanceKm,
      guess,
      correct: null,
      givenProvinceId: null,
      givenText: null,
    }

    setAnswers(previous => [...previous, answer])
  }

  function submitSelect(provinceId: string) {
    if (status !== "playing" || mode !== "select" || phase !== "idle" || !currentProvince) {
      return
    }

    const givenProvince = getProvince(provinceId)

    if (!givenProvince) {
      return
    }

    const correct = givenProvince.id === currentProvince.id
    const neighbor = !correct && areProvincesNeighbors(currentProvince.id, givenProvince.id)

    setAnswers(previous => [
      ...previous,
      {
        mode: "select",
        provinceId: currentProvince.id,
        score: correct ? MAX_QUESTION_SCORE : neighbor ? NEIGHBOR_SCORE : 0,
        distanceKm: null,
        guess: null,
        correct,
        neighbor,
        givenProvinceId: givenProvince.id,
        givenText: null,
      },
    ])
  }

  function submitType(provinceId: string) {
    if (status !== "playing" || mode !== "type" || phase !== "idle" || !currentProvince) {
      return
    }

    const givenProvince = getProvince(provinceId)

    if (!givenProvince) {
      return
    }

    const correct = givenProvince.id === currentProvince.id
    const neighbor = !correct && areProvincesNeighbors(currentProvince.id, givenProvince.id)

    setAnswers(previous => [
      ...previous,
      {
        mode: "type",
        provinceId: currentProvince.id,
        score: correct ? MAX_QUESTION_SCORE : neighbor ? NEIGHBOR_SCORE : 0,
        distanceKm: null,
        guess: null,
        correct,
        neighbor,
        givenProvinceId: givenProvince.id,
        givenText: givenProvince.name,
      },
    ])
  }

  function next() {
    if (status !== "playing" || phase !== "answered") {
      return
    }

    if (index >= order.length - 1) {
      const durationSec = Math.max(0, Math.round((performance.now() - startedAtRef.current) / 1000))
      const summary = buildSummary(mode, answers, durationSec)

      setFinishedSummary(summary)
      setStatus("finished")
      onFinish(summary)

      return
    }

    setIndex(previous => previous + 1)
  }

  return {
    status,
    start,
    restart: start,
    order,
    total: order.length || TOTAL_ROUNDS,
    index,
    currentProvince,
    phase,
    currentAnswer,
    answers,
    score,
    summary: finishedSummary,
    submitLocate,
    submitSelect,
    submitType,
    next,
  }
}

export type GameSession = ReturnType<typeof useGameSession>
