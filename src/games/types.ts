import type { GameMode } from "../lib/game-config"
import type { Coordinates } from "../lib/geo"

export type LocateAnswer = {
  mode: "locate"
  provinceId: string
  score: number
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
  closest: LocateAnswer | null
  farthest: LocateAnswer | null
}

export function getLocateHighlights(answers: readonly GameAnswer[]): LocateHighlights {
  let closest: LocateAnswer | null = null
  let farthest: LocateAnswer | null = null

  for (const answer of answers) {
    if (answer.mode !== "locate") {
      continue
    }

    if (!closest || answer.distanceKm < closest.distanceKm) {
      closest = answer
    }

    if (!farthest || answer.distanceKm > farthest.distanceKm) {
      farthest = answer
    }
  }

  return { closest, farthest }
}
