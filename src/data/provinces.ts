import type { Feature, FeatureCollection, Geometry, Position } from "geojson"
import provincesGeoRaw from "./provinces.geo.json"
import turkeyOutlineGeoRaw from "./turkey-outline.geo.json"

export type ProvinceProperties = {
  id: string
  name: string
  lat: number
  lng: number
}

export type ProvinceFeature = Feature<Geometry, ProvinceProperties>
export type ProvincesGeo = FeatureCollection<Geometry, ProvinceProperties>
export type TurkeyOutlineGeo = FeatureCollection<Geometry, Record<string, never>>
export type Province = ProvinceProperties & {
  feature: ProvinceFeature
}

export const provincesGeo = provincesGeoRaw as unknown as ProvincesGeo
export const turkeyOutlineGeo = turkeyOutlineGeoRaw as unknown as TurkeyOutlineGeo

export const provinces: Province[] = provincesGeo.features.map(feature => ({
  ...feature.properties,
  feature,
}))

export const provincesById = new Map(provinces.map(province => [province.id, province]))
export const provinceFeaturesById = new Map(provinces.map(province => [province.id, province.feature]))

function collectBoundaryPointKeys(geometry: Geometry) {
  const keys = new Set<string>()

  function addRing(ring: Position[]) {
    for (const position of ring) {
      const lng = position[0]
      const lat = position[1]

      if (lng === undefined || lat === undefined) {
        continue
      }

      keys.add(`${lng.toFixed(4)},${lat.toFixed(4)}`)
    }
  }

  if (geometry.type === "Polygon") {
    geometry.coordinates.forEach(addRing)
  } else if (geometry.type === "MultiPolygon") {
    geometry.coordinates.forEach(polygon => polygon.forEach(addRing))
  }

  return keys
}

const pointOwners = new Map<string, string[]>()

for (const province of provinces) {
  for (const key of collectBoundaryPointKeys(province.feature.geometry)) {
    const owners = pointOwners.get(key)

    if (owners) {
      owners.push(province.id)
    } else {
      pointOwners.set(key, [province.id])
    }
  }
}

const sharedPointCounts = new Map<string, { firstId: string; secondId: string; count: number }>()

for (const owners of pointOwners.values()) {
  for (let firstIndex = 0; firstIndex < owners.length; firstIndex++) {
    for (let secondIndex = firstIndex + 1; secondIndex < owners.length; secondIndex++) {
      const first = owners[firstIndex]
      const second = owners[secondIndex]

      if (!first || !second) {
        continue
      }

      const firstId = first < second ? first : second
      const secondId = first < second ? second : first
      const pairKey = `${firstId}:${secondId}`
      const existing = sharedPointCounts.get(pairKey)

      if (existing) {
        existing.count += 1
      } else {
        sharedPointCounts.set(pairKey, { firstId, secondId, count: 1 })
      }
    }
  }
}

export const provinceNeighborIds = new Map<string, Set<string>>(provinces.map(province => [province.id, new Set<string>()]))

for (const { firstId, secondId, count } of sharedPointCounts.values()) {
  if (count < 2) {
    continue
  }

  provinceNeighborIds.get(firstId)?.add(secondId)
  provinceNeighborIds.get(secondId)?.add(firstId)
}

export function areProvincesNeighbors(firstId: string, secondId: string) {
  if (firstId === secondId) {
    return false
  }

  return provinceNeighborIds.get(firstId)?.has(secondId) ?? false
}

export function getProvince(id: string) {
  return provincesById.get(id)
}
