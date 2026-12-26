import L from "leaflet"
import { Crosshair, LocateFixed, Minus, MousePointerClick, Plus, TextCursorInput } from "lucide-react"
import { useEffect, useRef } from "react"
import type { GamePhase } from "../games/types"
import { getProvince, provinces, provincesGeo, turkeyOutlineGeo, type ProvinceProperties } from "../data/provinces"
import type { GameMode } from "../lib/game-config"

type TurkeyMapProps = {
  mode: GameMode
  phase: GamePhase
  questionKey: string
  targetId: string | null
  guess: { lat: number; lng: number } | null
  selectedId: string | null
  answerCorrect: boolean | null
  onLocateGuess?: (lat: number, lng: number) => void
  onProvinceSelect?: (provinceId: string) => void
}

type MapStyleState = {
  phase: GamePhase
  targetId: string | null
  selectedId: string | null
  answerCorrect: boolean | null
}

type MapCallbacks = MapStyleState & {
  questionKey: string
  onLocateGuess?: (lat: number, lng: number) => void
  onProvinceSelect?: (provinceId: string) => void
}

const COLORS = {
  land: "#f8f4e9",
  landHover: "#eee5d2",
  ink: "#0e2b33",
  coral: "#ff5c3a",
  sun: "#ffc857",
  green: "#2a9d74",
  red: "#d64836",
} as const

const LAND_STYLE: L.PathOptions = {
  fillColor: COLORS.land,
  fillOpacity: 1,
  color: COLORS.ink,
  weight: 1.05,
  opacity: 0.46,
  lineJoin: "round",
}

const OUTLINE_STYLE: L.PathOptions = {
  fillColor: COLORS.land,
  fillOpacity: 1,
  color: COLORS.ink,
  weight: 1.8,
  opacity: 0.95,
  lineJoin: "round",
}

const TARGET_OVERLAY_STYLE: L.PathOptions = {
  fillColor: COLORS.sun,
  fillOpacity: 0.9,
  color: COLORS.ink,
  weight: 2.4,
  opacity: 1,
  lineJoin: "round",
}

const provinceBounds = L.geoJSON(provincesGeo).getBounds()
const provinceBoundsById = new Map(provinces.map(province => [province.id, L.geoJSON(province.feature).getBounds()]))

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

function getProvinceStyle(id: string, mode: GameMode, state: MapStyleState): L.PathOptions {
  if (mode === "select") {
    if (state.phase === "answered") {
      if (id === state.targetId) {
        return { ...LAND_STYLE, fillColor: COLORS.green, fillOpacity: 0.9, weight: 2.4, opacity: 1 }
      }

      if (id === state.selectedId) {
        return { ...LAND_STYLE, fillColor: COLORS.red, fillOpacity: 0.88, weight: 2.4, opacity: 1 }
      }
    }

    return LAND_STYLE
  }

  if (mode === "type") {
    if (state.phase === "idle" && id === state.targetId) {
      return { ...LAND_STYLE, fillColor: COLORS.coral, fillOpacity: 0.96, weight: 2.2, opacity: 1 }
    }

    if (state.phase === "answered" && id === state.targetId) {
      return {
        ...LAND_STYLE,
        fillColor: state.answerCorrect ? COLORS.green : COLORS.red,
        fillOpacity: 0.9,
        weight: 2.4,
        opacity: 1,
      }
    }
  }

  return LAND_STYLE
}

function createGuessIcon() {
  return L.divIcon({
    className: "map-marker map-marker--guess",
    html: '<div class="guess-pin" aria-hidden="true"></div>',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })
}

function createTruthIcon(name: string) {
  return L.divIcon({
    className: "map-marker map-marker--truth",
    html: `<div class="truth-marker" aria-hidden="true"><span class="truth-marker__pulse"></span><span class="truth-marker__dot"></span><span class="truth-marker__label">${escapeHtml(name)}</span></div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })
}

function getLabelPlacement(province: ProvinceProperties) {
  if (province.lng > 40.2) {
    return "left"
  }

  if (province.lng < 28.6) {
    return "right"
  }

  return "above"
}

function createLabelIcon(name: string, placement: "left" | "right" | "above") {
  const placementClass = placement === "above" ? "" : ` result-label--${placement}`

  return L.divIcon({
    className: "map-marker map-marker--label",
    html: `<div class="result-label${placementClass}" aria-hidden="true">${escapeHtml(name)}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })
}

const DECOR_TICKS = Array.from({ length: 32 }, (_, index) => index * 11.25)

function MapDecor() {
  return (
    <div className="map-decor" aria-hidden="true">
      <svg className="map-decor__compass" viewBox="0 0 200 200" focusable="false">
        <circle cx="100" cy="100" r="94" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" />
        <circle cx="100" cy="100" r="66" fill="none" stroke="currentColor" strokeWidth="1" />
        <circle cx="100" cy="100" r="40" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 5" />
        {DECOR_TICKS.map((degrees, index) => {
          const angle = (degrees * Math.PI) / 180
          const inner = index % 4 === 0 ? 82 : 88

          return (
            <line
              key={degrees}
              x1={100 + Math.sin(angle) * inner}
              y1={100 - Math.cos(angle) * inner}
              x2={100 + Math.sin(angle) * 94}
              y2={100 - Math.cos(angle) * 94}
              stroke="currentColor"
              strokeWidth={index % 4 === 0 ? 1.6 : 1}
            />
          )
        })}
        <path d="M100 38 L108 92 L100 100 L92 92 Z" fill="currentColor" />
        <path d="M100 162 L92 108 L100 100 L108 108 Z" fill="currentColor" opacity="0.35" />
        <path d="M162 100 L108 108 L100 100 L108 92 Z" fill="currentColor" opacity="0.35" />
        <path d="M38 100 L92 92 L100 100 L92 108 Z" fill="currentColor" opacity="0.35" />
        <circle cx="100" cy="100" r="4" fill="currentColor" />
      </svg>
      <span className="map-decor__label map-decor__label--tl">42°K · 26°D</span>
      <span className="map-decor__label map-decor__label--br">36°K · 45°D</span>
    </div>
  )
}

function getHint(mode: GameMode) {
  if (mode === "locate") {
    return { icon: Crosshair, label: "Haritaya dokun" }
  }

  if (mode === "select") {
    return { icon: MousePointerClick, label: "Bir il seç" }
  }

  return { icon: TextCursorInput, label: "Boyalı ili bul" }
}

export function TurkeyMap({
  mode,
  phase,
  questionKey,
  targetId,
  guess,
  selectedId,
  answerCorrect,
  onLocateGuess,
  onProvinceSelect,
}: TurkeyMapProps) {
  const shellRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const baseLayerRef = useRef<L.GeoJSON<ProvinceProperties> | null>(null)
  const featureLayersRef = useRef(new Map<string, L.Path>())
  const overlayGroupRef = useRef<L.LayerGroup | null>(null)
  const baseZoomRef = useRef(4)
  const userInteractedRef = useRef(false)
  const programmaticRef = useRef(false)
  const latestRef = useRef<MapCallbacks>({
    phase,
    targetId,
    selectedId,
    answerCorrect,
    questionKey,
    onLocateGuess,
    onProvinceSelect,
  })

  useEffect(() => {
    latestRef.current = {
      phase,
      targetId,
      selectedId,
      answerCorrect,
      questionKey,
      onLocateGuess,
      onProvinceSelect,
    }
  })

  function fitToTurkey(map: L.Map) {
    const zoom = map.getBoundsZoom(provinceBounds, false, L.point(18, 18))

    baseZoomRef.current = zoom
    map.setMinZoom(zoom)
    map.setMaxZoom(zoom + 3.25)
    map.fitBounds(provinceBounds, { padding: [18, 18], animate: false })
  }

  useEffect(() => {
    const container = containerRef.current

    if (!container) {
      return
    }

    const renderer = L.svg({ padding: 2 })
    const map = L.map(container, {
      renderer,
      zoomControl: false,
      attributionControl: false,
      zoomAnimation: false,
      minZoom: 3,
      maxZoom: 12,
      zoomSnap: 0.25,
      zoomDelta: 0.75,
      wheelPxPerZoomLevel: 110,
      maxBounds: provinceBounds.pad(0.28),
      maxBoundsViscosity: 0.9,
      worldCopyJump: false,
    })
    const overlayGroup = L.layerGroup().addTo(map)
    const features = new Map<string, L.Path>()

    mapRef.current = map
    overlayGroupRef.current = overlayGroup
    featureLayersRef.current = features

    if (mode === "locate") {
      L.geoJSON(turkeyOutlineGeo, { style: () => OUTLINE_STYLE, interactive: false }).addTo(map)
    } else {
      const layer = L.geoJSON<ProvinceProperties>(provincesGeo, {
        interactive: mode === "select",
        style: feature => getProvinceStyle(feature?.properties.id ?? "", mode, latestRef.current),
        onEachFeature: (feature, featureLayer) => {
          if (!(featureLayer instanceof L.Path)) {
            return
          }

          const id = feature.properties.id
          features.set(id, featureLayer)

          if (mode !== "select") {
            return
          }

          featureLayer.on("click", event => {
            L.DomEvent.stopPropagation(event)

            if (latestRef.current.phase === "idle") {
              latestRef.current.onProvinceSelect?.(id)
            }
          })
          featureLayer.on("mouseover", () => {
            if (latestRef.current.phase === "idle") {
              featureLayer.setStyle({ fillColor: COLORS.landHover, weight: 1.9, opacity: 0.95 })
            }
          })
          featureLayer.on("mouseout", () => {
            if (latestRef.current.phase === "idle") {
              featureLayer.setStyle(getProvinceStyle(id, mode, latestRef.current))
            }
          })
        },
      }).addTo(map)

      baseLayerRef.current = layer
    }

    fitToTurkey(map)

    map.on("click", event => {
      if (mode === "locate" && latestRef.current.phase === "idle") {
        latestRef.current.onLocateGuess?.(event.latlng.lat, event.latlng.lng)
      }
    })
    map.on("zoomstart", () => {
      if (!programmaticRef.current) {
        userInteractedRef.current = true
      }
    })
    map.on("dragstart", () => {
      if (!programmaticRef.current) {
        userInteractedRef.current = true
      }
    })

    let frameId = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frameId)
      frameId = requestAnimationFrame(() => {
        map.invalidateSize({ animate: false, pan: false })

        if (!userInteractedRef.current) {
          fitToTurkey(map)
        }
      })
    })
    observer.observe(container)

    return () => {
      cancelAnimationFrame(frameId)
      observer.disconnect()
      map.remove()
      mapRef.current = null
      baseLayerRef.current = null
      overlayGroupRef.current = null
      featureLayersRef.current.clear()
    }
  }, [mode])

  useEffect(() => {
    const map = mapRef.current
    const overlayGroup = overlayGroupRef.current

    if (!map || !overlayGroup) {
      return
    }

    overlayGroup.clearLayers()

    if (mode === "locate") {
      if (phase !== "answered" || !targetId) {
        return
      }

      const target = getProvince(targetId)

      if (!target) {
        return
      }

      const targetLayer = L.geoJSON(target.feature, {
        interactive: false,
        style: () => TARGET_OVERLAY_STYLE,
      })
      overlayGroup.addLayer(targetLayer)
      targetLayer.eachLayer(pathLayer => {
        if (pathLayer instanceof L.Path) {
          pathLayer.getElement()?.classList.add("province-reveal")
        }
      })

      if (guess) {
        const guessPoint = L.latLng(guess.lat, guess.lng)
        const targetPoint = L.latLng(target.lat, target.lng)

        overlayGroup.addLayer(
          L.polyline([guessPoint, targetPoint], {
            color: COLORS.coral,
            weight: 2.5,
            opacity: 0.95,
            dashArray: "2 8",
            lineCap: "round",
            interactive: false,
          }),
        )
        overlayGroup.addLayer(L.marker(guessPoint, { icon: createGuessIcon(), interactive: false, keyboard: false }))
        overlayGroup.addLayer(
          L.marker(targetPoint, {
            icon: createTruthIcon(target.name),
            interactive: false,
            keyboard: false,
            zIndexOffset: 500,
          }),
        )

        if (!window.matchMedia("(min-width: 900px)").matches) {
          const bounds = L.latLngBounds(guessPoint, targetPoint).extend(
            provinceBoundsById.get(target.id) ?? targetPoint,
          )

          programmaticRef.current = true
          map.fitBounds(bounds, {
            padding: [44, 44],
            maxZoom: baseZoomRef.current + 1.2,
            animate: true,
            duration: 0.45,
          })
          programmaticRef.current = false
        }
      }

      return
    }

    baseLayerRef.current?.setStyle(feature => getProvinceStyle(feature?.properties.id ?? "", mode, latestRef.current))

    const burningId = mode === "type" && phase === "idle" ? targetId : null

    for (const [id, path] of featureLayersRef.current) {
      path.getElement()?.classList.toggle("province-burning", id === burningId)
    }

    if (phase === "answered" && targetId) {
      const target = getProvince(targetId)

      if (target) {
        overlayGroup.addLayer(
          L.marker([target.lat, target.lng], {
            icon: createLabelIcon(target.name, getLabelPlacement(target)),
            interactive: false,
            keyboard: false,
            zIndexOffset: 400,
          }),
        )
      }
    }
  }, [mode, phase, targetId, guess, selectedId, answerCorrect])

  useEffect(() => {
    const map = mapRef.current

    if (!map) {
      return
    }

    userInteractedRef.current = false
    programmaticRef.current = true
    fitToTurkey(map)
    programmaticRef.current = false
  }, [questionKey])

  function zoomIn() {
    userInteractedRef.current = true
    mapRef.current?.zoomIn(0.75)
  }

  function zoomOut() {
    userInteractedRef.current = true
    mapRef.current?.zoomOut(0.75)
  }

  function resetView() {
    const map = mapRef.current

    if (!map) {
      return
    }

    userInteractedRef.current = false
    programmaticRef.current = true
    fitToTurkey(map)
    programmaticRef.current = false
  }

  const hint = getHint(mode)
  const HintIcon = hint.icon

  return (
    <div ref={shellRef} className="map-shell" data-mode={mode} data-phase={phase}>
      <MapDecor />
      <div ref={containerRef} className="map-canvas" />

      {phase === "idle" ? (
        <div className="map-hint" aria-hidden="true">
          <HintIcon size={16} strokeWidth={2.2} />
          <span>{hint.label}</span>
        </div>
      ) : null}

      <div className="map-controls" role="group" aria-label="Harita kontrolleri">
        <button type="button" className="map-control" onClick={zoomIn} aria-label="Yakınlaştır">
          <Plus size={20} aria-hidden="true" />
        </button>
        <button type="button" className="map-control" onClick={zoomOut} aria-label="Uzaklaştır">
          <Minus size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="map-control map-control--reset"
          onClick={resetView}
          aria-label="Türkiye görünümüne dön"
        >
          <LocateFixed size={19} aria-hidden="true" />
        </button>
      </div>

      <a
        className="map-credit"
        href="https://www.geoboundaries.org/"
        target="_blank"
        rel="noreferrer"
        aria-label="Harita sınır verisi: geoBoundaries, CC BY-SA 2.0"
      >
        Sınırlar: geoBoundaries · CC BY-SA 2.0
      </a>
    </div>
  )
}
