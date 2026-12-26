import { SCORE_DECAY_KM } from "./game-config"

const EARTH_RADIUS_KM = 6371

export type Coordinates = {
  lat: number
  lng: number
}

export type DistanceTierKey = "perfect" | "close" | "near" | "far" | "very-far"

export type DistanceTier = {
  key: DistanceTierKey
  label: string
}

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180
}

export function haversineKm(from: Coordinates, to: Coordinates) {
  const deltaLat = toRadians(to.lat - from.lat)
  const deltaLng = toRadians(to.lng - from.lng)
  const fromLat = toRadians(from.lat)
  const toLat = toRadians(to.lat)

  const a = Math.sin(deltaLat / 2) ** 2 + Math.cos(fromLat) * Math.cos(toLat) * Math.sin(deltaLng / 2) ** 2

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))
}

export function scoreForDistance(distanceKm: number) {
  const score = Math.round(1000 * Math.exp(-distanceKm / SCORE_DECAY_KM))

  return Math.min(1000, Math.max(0, score))
}

export function getDistanceTier(distanceKm: number): DistanceTier {
  if (distanceKm <= 20) {
    return { key: "perfect", label: "Tam isabet" }
  }

  if (distanceKm <= 60) {
    return { key: "close", label: "Çok yakın" }
  }

  if (distanceKm <= 120) {
    return { key: "near", label: "Yakın" }
  }

  if (distanceKm <= 250) {
    return { key: "far", label: "Uzak" }
  }

  return { key: "very-far", label: "Çok uzak" }
}
