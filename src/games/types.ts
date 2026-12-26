import type { GameMode } from "../lib/game-config"
import type { Coordinates } from "../lib/geo"

export type LocateAnswer = {
  mode: "locate"
  provinceId: string
  score: number
  bonusScore: number
  distanceKm: number
  guess: Coordinates
  correct: null
  givenProvinceId: null
  givenText: null
}

export type SelectAnswer = {
  mode: "select"
  provinceId: string
  score: number
  distanceKm: null
  guess: null
  correct: boolean
  neighbor: boolean
  givenProvinceId: string
  givenText: null
}

export type TypeAnswer = {
  mode: "type"
  provinceId: string
  score: number
  distanceKm: null
  guess: null
  correct: boolean
  neighbor: boolean
  givenProvinceId: string
  givenText: string
}

export type GameAnswer = LocateAnswer | SelectAnswer | TypeAnswer
export type GamePhase = "idle" | "answered"
export type GameStatus = "intro" | "playing" | "finished"

export type GameSummary = {
  mode: GameMode
  score: number
  maxScore: number
  rounds: number
  answers: GameAnswer[]
  correctCount: number | null
  avgDistanceKm: number | null
  durationSec: number
}

export type LocateHighlights = {
  best: LocateAnswer[]
  worst: LocateAnswer[]
}

export function getLocateHighlights(answers: readonly GameAnswer[]): LocateHighlights {
  const locateAnswers = answers.filter((answer): answer is LocateAnswer => answer.mode === "locate")
  const sorted = [...locateAnswers].sort((first, second) => first.distanceKm - second.distanceKm)

  return {
    best: sorted.slice(0, 5),
    worst: sorted.slice(-5).reverse(),
  }
}
