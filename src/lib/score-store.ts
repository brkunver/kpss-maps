import { useSyncExternalStore } from "react"
import type { GameMode } from "./game-config"

export type ScoreRecord = {
  id: string
  mode: GameMode
  score: number
  maxScore: number
  rounds: number
  correctCount: number | null
  avgDistanceKm: number | null
  durationSec: number
  playedAt: number
}

export type NewScoreRecord = Omit<ScoreRecord, "id" | "playedAt">

type ScoreState = {
  version: 1
  scores: Record<GameMode, ScoreRecord[]>
}

const STORAGE_KEY = "pusula.scores.v1"
const MAX_SCORES_PER_MODE = 10
const EMPTY_STATE: ScoreState = {
  version: 1,
  scores: {
    locate: [],
    select: [],
    type: [],
  },
}

let cachedState: ScoreState | null = null
const listeners = new Set<() => void>()

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isScoreRecord(value: unknown, mode: GameMode): value is ScoreRecord {
  if (!isRecord(value)) {
    return false
  }

  return (
    value.mode === mode &&
    typeof value.id === "string" &&
    typeof value.score === "number" &&
    Number.isFinite(value.score) &&
    typeof value.maxScore === "number" &&
    typeof value.rounds === "number" &&
    (value.correctCount === null || typeof value.correctCount === "number") &&
    (value.avgDistanceKm === null || typeof value.avgDistanceKm === "number") &&
    typeof value.durationSec === "number" &&
    typeof value.playedAt === "number"
  )
}

function readRecords(value: unknown, mode: GameMode) {
  if (!Array.isArray(value)) {
    return []
  }

  return value.filter((item): item is ScoreRecord => isScoreRecord(item, mode)).slice(0, MAX_SCORES_PER_MODE)
}

function readState(): ScoreState {
  if (typeof window === "undefined") {
    return EMPTY_STATE
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) {
      return EMPTY_STATE
    }

    const parsed: unknown = JSON.parse(raw)

    if (!isRecord(parsed) || !isRecord(parsed.scores)) {
      return EMPTY_STATE
    }

    return {
      version: 1,
      scores: {
        locate: readRecords(parsed.scores.locate, "locate"),
        select: readRecords(parsed.scores.select, "select"),
        type: readRecords(parsed.scores.type, "type"),
      },
    }
  } catch {
    return EMPTY_STATE
  }
}

function persistState(state: ScoreState) {
  if (typeof window === "undefined") {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage can be unavailable in private mode or when the quota is full.
  }
}

function getSnapshot() {
  cachedState ??= readState()

  return cachedState
}

function getServerSnapshot() {
  return EMPTY_STATE
}

function emit() {
  for (const listener of listeners) {
    listener()
  }
}

function subscribeScores(listener: () => void) {
  listeners.add(listener)

  function handleStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) {
      cachedState = readState()
      emit()
    }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage)
  }

  return () => {
    listeners.delete(listener)

    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage)
    }
  }
}

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function addScore(input: NewScoreRecord) {
  const record: ScoreRecord = {
    ...input,
    id: createId(),
    playedAt: Date.now(),
  }
  const current = getSnapshot()
  const scores: Record<GameMode, ScoreRecord[]> = {
    ...current.scores,
    [input.mode]: [record, ...current.scores[input.mode]].slice(0, MAX_SCORES_PER_MODE),
  }
  const nextState: ScoreState = { version: 1, scores }

  cachedState = nextState
  persistState(nextState)
  emit()

  return record
}

export function clearScores(mode: GameMode) {
  const current = getSnapshot()
  const scores: Record<GameMode, ScoreRecord[]> = {
    ...current.scores,
    [mode]: [],
  }
  const nextState: ScoreState = { version: 1, scores }

  cachedState = nextState
  persistState(nextState)
  emit()
}

export function useScores(mode: GameMode) {
  const state = useSyncExternalStore(subscribeScores, getSnapshot, getServerSnapshot)

  return state.scores[mode]
}
