import type { Geometry } from "geojson"
import { geoMercator, geoPath } from "d3-geo"
import { provinces, turkeyOutlineGeo, type ProvinceFeature, type ProvincesGeo } from "../data/provinces"

type MapArtVariant = "hero" | "locate" | "select" | "type"

type MapArtProps = {
  variant: MapArtVariant
  className?: string
}

const ART_WIDTH = 640
const ART_HEIGHT = 360

function rewindForD3(geometry: Geometry): Geometry {
  if (geometry.type === "Polygon") {
    return { ...geometry, coordinates: geometry.coordinates.map(ring => [...ring].reverse()) }
  }

  if (geometry.type === "MultiPolygon") {
    return {
      ...geometry,
      coordinates: geometry.coordinates.map(polygon => polygon.map(ring => [...ring].reverse())),
    }
  }

  return geometry
}

function rewindFeature(feature: ProvinceFeature): ProvinceFeature {
  return { ...feature, geometry: rewindForD3(feature.geometry) }
}

const d3ProvincesGeo: ProvincesGeo = {
  type: "FeatureCollection",
  features: provinces.map(province => rewindFeature(province.feature)),
}
const d3OutlineGeo = {
  ...turkeyOutlineGeo,
  features: turkeyOutlineGeo.features.map(feature => ({
    ...feature,
    geometry: rewindForD3(feature.geometry),
  })),
}
const projection = geoMercator().fitExtent(
  [
    [46, 42],
    [ART_WIDTH - 46, ART_HEIGHT - 44],
  ],
  d3ProvincesGeo,
)
const pathGenerator = geoPath(projection)

const provinceDrawings = provinces.map((province, index) => {
  const point = projection([province.lng, province.lat])
  const d3Feature = d3ProvincesGeo.features[index] ?? rewindFeature(province.feature)

  return {
    id: province.id,
    name: province.name,
    d: pathGenerator(d3Feature) ?? "",
    x: point?.[0] ?? 0,
    y: point?.[1] ?? 0,
  }
})
const drawingById = new Map(provinceDrawings.map(drawing => [drawing.id, drawing]))
const outlinePath = pathGenerator(d3OutlineGeo as typeof turkeyOutlineGeo) ?? ""

const HERO_ACCENTS: Record<string, string> = {
  "34": "#ff5c3a",
  "35": "#ff5c3a",
  "07": "#ff5c3a",
  "61": "#ff5c3a",
  "27": "#ff5c3a",
  "65": "#ff5c3a",
  "06": "#ffc857",
  "16": "#ffc857",
  "42": "#ffc857",
  "01": "#ffc857",
  "21": "#ffc857",
  "55": "#ffc857",
  "17": "#7fd4c1",
  "48": "#7fd4c1",
  "33": "#7fd4c1",
  "38": "#7fd4c1",
  "25": "#7fd4c1",
  "63": "#7fd4c1",
}

const SELECT_TARGET_ID = "06"
const TYPE_TARGET_ID = "55"
const LOCATE_POINT_ID = "06"

function joinClasses(...values: Array<string | undefined>) {
  return values.filter(Boolean).join(" ")
}

function HeroArt() {
  const istanbul = drawingById.get("34")
  const ankara = drawingById.get("06")
  const startX = istanbul?.x ?? 0
  const startY = istanbul?.y ?? 0
  const endX = ankara?.x ?? 0
  const endY = ankara?.y ?? 0
  const controlX = (startX + endX) / 2 - 8
  const controlY = Math.min(startY, endY) - 46
  const routePath = `M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`

  return (
    <svg
      className="map-art map-art--hero"
      viewBox={`0 0 ${ART_WIDTH} ${ART_HEIGHT}`}
      aria-hidden="true"
      focusable="false"
    >
      <g>
        {provinceDrawings.map(drawing => (
          <path
            key={drawing.id}
            d={drawing.d}
            fill={HERO_ACCENTS[drawing.id] ?? "#e7f0ea"}
            stroke="#0e2b33"
            strokeOpacity="0.34"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
        ))}
      </g>
      <path
        d={routePath}
        fill="none"
        stroke="#ffc857"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="1 8"
        className="map-art__route"
      />
      <circle cx={startX} cy={startY} r="10" fill="#0e2b33" fillOpacity="0.25" className="map-art__ping" />
      <circle cx={startX} cy={startY} r="5.5" fill="#0e2b33" stroke="#e7f0ea" strokeWidth="2" />
      <circle cx={endX} cy={endY} r="17" fill="none" stroke="#ff5c3a" strokeWidth="2" className="map-art__ping" />
      <circle cx={endX} cy={endY} r="8" fill="#ff5c3a" stroke="#0e2b33" strokeWidth="2.5" />
      <circle cx={endX} cy={endY} r="2.5" fill="#fff7e8" />
    </svg>
  )
}

function LocateArt() {
  const point = drawingById.get(LOCATE_POINT_ID)

  return (
    <svg
      className="map-art map-art--locate"
      viewBox={`0 0 ${ART_WIDTH} ${ART_HEIGHT}`}
      aria-hidden="true"
      focusable="false"
    >
      <path d={outlinePath} fill="#e9f2ec" stroke="#0e2b33" strokeOpacity="0.16" strokeWidth="1" />
      <g transform={`translate(${point?.x ?? 0} ${point?.y ?? 0})`}>
        <circle
          r="42"
          fill="none"
          stroke="#e9f2ec"
          strokeOpacity="0.5"
          strokeWidth="1.5"
          strokeDasharray="3 7"
          className="map-art__spin"
        />
        <circle r="24" fill="#ff5c3a" stroke="#0e2b33" strokeWidth="2.5" />
        <text
          y="1"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#0e2b33"
          fontSize="27"
          fontWeight="800"
          fontFamily="'Bricolage Grotesque Variable', sans-serif"
        >
          ?
        </text>
      </g>
    </svg>
  )
}

function ProvinceArt({ variant }: { variant: "select" | "type" }) {
  const targetId = variant === "select" ? SELECT_TARGET_ID : TYPE_TARGET_ID
  const baseDrawings = provinceDrawings.filter(drawing => drawing.id !== targetId)
  const target = drawingById.get(targetId)

  return (
    <svg
      className={`map-art map-art--${variant}`}
      viewBox={`0 0 ${ART_WIDTH} ${ART_HEIGHT}`}
      aria-hidden="true"
      focusable="false"
    >
      <g>
        {baseDrawings.map(drawing => (
          <path
            key={drawing.id}
            d={drawing.d}
            fill="#f8f4e9"
            stroke="#0e2b33"
            strokeOpacity="0.38"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
        ))}
        {target ? (
          <path
            d={target.d}
            fill="#ff5c3a"
            stroke="#0e2b33"
            strokeWidth="2.2"
            strokeLinejoin="round"
            className={variant === "type" ? "map-art__target map-art__target--burning" : "map-art__target"}
          />
        ) : null}
      </g>
    </svg>
  )
}

export function MapArt({ variant, className }: MapArtProps) {
  return (
    <div className={joinClasses("map-art-wrap", className)}>
      {variant === "hero" ? <HeroArt /> : null}
      {variant === "locate" ? <LocateArt /> : null}
      {variant === "select" ? <ProvinceArt variant="select" /> : null}
      {variant === "type" ? <ProvinceArt variant="type" /> : null}
    </div>
  )
}
