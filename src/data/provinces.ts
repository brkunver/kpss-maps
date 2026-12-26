import type { Feature, FeatureCollection, Geometry } from "geojson"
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

export function getProvince(id: string) {
  return provincesById.get(id)
}
