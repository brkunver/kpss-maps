import { formatNumber } from "../lib/format"
import { scoreForDistance } from "../lib/geo"

const WIDTH = 560
const HEIGHT = 276
const PADDING = { top: 24, right: 24, bottom: 42, left: 52 }
const MAX_DISTANCE = 800
const Y_TICKS = [0, 250, 500, 750, 1000]
const X_TICKS = [0, 200, 400, 600, 800]
const HIGHLIGHT_DISTANCES = [100, 200, 400]

function xForDistance(distanceKm: number) {
  return PADDING.left + (distanceKm / MAX_DISTANCE) * (WIDTH - PADDING.left - PADDING.right)
}

function yForScore(score: number) {
  return HEIGHT - PADDING.bottom - (score / 1000) * (HEIGHT - PADDING.top - PADDING.bottom)
}

const curvePoints = Array.from({ length: 81 }, (_, index) => {
  const distanceKm = (index / 80) * MAX_DISTANCE

  return { distanceKm, score: scoreForDistance(distanceKm) }
})
const curvePath = curvePoints
  .map(
    (point, index) =>
      `${index === 0 ? "M" : "L"} ${xForDistance(point.distanceKm).toFixed(1)} ${yForScore(point.score).toFixed(1)}`,
  )
  .join(" ")
const areaPath = `${curvePath} L ${xForDistance(MAX_DISTANCE)} ${yForScore(0)} L ${xForDistance(0)} ${yForScore(0)} Z`
const highlightPoints = HIGHLIGHT_DISTANCES.map(distanceKm => ({
  distanceKm,
  score: scoreForDistance(distanceKm),
}))

export function ScoreChart() {
  return (
    <svg
      className="score-chart"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label="Mesafe arttıkça puanın azaldığını gösteren grafik. 0 kilometrede 1000 puan, 100 kilometrede 607 puan, 200 kilometrede 368 puan, 400 kilometrede 135 puan."
    >
      <defs>
        <linearGradient id="score-area-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffc857" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#ffc857" stopOpacity="0" />
        </linearGradient>
      </defs>
      {Y_TICKS.map(tick => (
        <g key={tick}>
          <line
            x1={PADDING.left}
            x2={WIDTH - PADDING.right}
            y1={yForScore(tick)}
            y2={yForScore(tick)}
            className="score-chart__grid"
          />
          <text x={PADDING.left - 12} y={yForScore(tick)} dy="0.32em" textAnchor="end" className="score-chart__tick">
            {tick === 1000 ? "1000" : formatNumber(tick)}
          </text>
        </g>
      ))}
      {X_TICKS.map(tick => (
        <text
          key={tick}
          x={xForDistance(tick)}
          y={HEIGHT - PADDING.bottom + 26}
          textAnchor="middle"
          className="score-chart__tick"
        >
          {tick === 0 ? "0 km" : formatNumber(tick)}
        </text>
      ))}
      <path d={areaPath} fill="url(#score-area-gradient)" />
      <path d={curvePath} className="score-chart__line" />
      {highlightPoints.map(point => (
        <g key={point.distanceKm}>
          <circle
            cx={xForDistance(point.distanceKm)}
            cy={yForScore(point.score)}
            r="5.5"
            className="score-chart__dot"
          />
          <text
            x={xForDistance(point.distanceKm)}
            y={yForScore(point.score) - 14}
            textAnchor="middle"
            className="score-chart__value"
          >
            {formatNumber(point.score)}
          </text>
        </g>
      ))}
    </svg>
  )
}
