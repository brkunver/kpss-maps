const numberFormatter = new Intl.NumberFormat("tr-TR")
const decimalFormatter = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 })
const timeFormatter = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" })
const dayFormatter = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" })

export function formatNumber(value: number) {
  return numberFormatter.format(value)
}

export function formatDistance(distanceKm: number) {
  if (distanceKm < 10) {
    return `${decimalFormatter.format(distanceKm)} km`
  }

  return `${formatNumber(Math.round(distanceKm))} km`
}

export function formatClock(totalSeconds: number) {
  const safeSeconds = Math.max(0, Math.round(totalSeconds))
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

export function formatPlayedAt(timestamp: number) {
  const date = new Date(timestamp)
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  const dayDifference = Math.round((startOfToday - startOfDate) / 86_400_000)
  const time = timeFormatter.format(date)

  if (dayDifference === 0) {
    return `Bugün · ${time}`
  }

  if (dayDifference === 1) {
    return `Dün · ${time}`
  }

  return `${dayFormatter.format(date)} · ${time}`
}
