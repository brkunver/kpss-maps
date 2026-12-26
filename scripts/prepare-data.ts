import { spawnSync } from "node:child_process"
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import type { FeatureCollection, Geometry, Position } from "geojson"
import polylabel from "polylabel"

type Point = [number, number]
type Ring = Point[]
type PolygonRings = Ring[]

type SourceProperties = {
  shapeName: string
  shapeISO: string
}

type ProvinceProperties = {
  id: string
  name: string
  lat: number
  lng: number
}

const root = resolve(import.meta.dirname, "..")
const rawAdm1 = join(root, "data/raw/geoBoundaries-TUR-ADM1_simplified.geojson")
const rawAdm0 = join(root, "data/raw/geoBoundaries-TUR-ADM0_simplified.geojson")
const outDir = join(root, "src/data")
const mapshaperCli = join(root, "node_modules/mapshaper/bin/mapshaper")

function runMapshaper(args: string[]) {
  const result = spawnSync(process.execPath, [mapshaperCli, ...args], {
    cwd: root,
    encoding: "utf8",
  })

  if (result.status !== 0) {
    throw new Error(`mapshaper failed: ${result.stderr || result.stdout}`)
  }
}

function roundCoordinate(value: number, digits = 5) {
  return Number(value.toFixed(digits))
}

function toPoint(position: Position): Point {
  return [position[0] ?? 0, position[1] ?? 0]
}

function toPolygon(polygon: Position[][]): PolygonRings {
  return polygon.map(ring => ring.map(toPoint))
}

function ringArea(ring: Ring) {
  let sum = 0
  let previous: Point = ring[ring.length - 1] ?? [0, 0]

  for (const current of ring) {
    sum += previous[0] * current[1] - current[0] * previous[1]
    previous = current
  }

  return Math.abs(sum) / 2
}

function polygonArea(polygon: PolygonRings) {
  const outer = polygon[0]

  if (!outer) {
    return 0
  }

  const holes = polygon.slice(1).reduce((total, ring) => total + ringArea(ring), 0)

  return ringArea(outer) - holes
}

function getPolygons(geometry: Geometry): PolygonRings[] {
  if (geometry.type === "Polygon") {
    return [toPolygon(geometry.coordinates)]
  }

  if (geometry.type === "MultiPolygon") {
    return geometry.coordinates.map(toPolygon)
  }

  throw new Error(`Unexpected geometry type: ${geometry.type}`)
}

function ringCentroid(ring: Ring): Point | null {
  let doubleArea = 0
  let x = 0
  let y = 0
  let previous: Point = ring[ring.length - 1] ?? [0, 0]

  for (const current of ring) {
    const cross = previous[0] * current[1] - current[0] * previous[1]
    doubleArea += cross
    x += (previous[0] + current[0]) * cross
    y += (previous[1] + current[1]) * cross
    previous = current
  }

  if (doubleArea === 0) {
    return null
  }

  return [x / (3 * doubleArea), y / (3 * doubleArea)]
}

function pointInRing(point: Point, ring: Ring) {
  let inside = false
  let previous: Point = ring[ring.length - 1] ?? [0, 0]

  for (const current of ring) {
    const a = previous
    const b = current

    previous = current

    const crossesRay =
      a[1] > point[1] !== b[1] > point[1] && point[0] < ((b[0] - a[0]) * (point[1] - a[1])) / (b[1] - a[1]) + a[0]

    if (crossesRay) {
      inside = !inside
    }
  }

  return inside
}

function findProvinceCenter(geometry: Geometry) {
  const polygons = getPolygons(geometry)
  let largest: PolygonRings = polygons[0] ?? []

  for (const polygon of polygons) {
    if (polygonArea(polygon) > polygonArea(largest)) {
      largest = polygon
    }
  }

  const outer = largest[0] ?? []
  const centroid = ringCentroid(outer)
  const point: Point = centroid && pointInRing(centroid, outer) ? centroid : toPoint(polylabel(largest, 0.001))

  return {
    lng: roundCoordinate(point[0]),
    lat: roundCoordinate(point[1]),
  }
}

async function buildProvinces(tempDir: string) {
  const simplifiedPath = join(tempDir, "provinces.geojson")

  runMapshaper([rawAdm1, "-simplify", "25%", "keep-shapes", "-o", simplifiedPath, "format=geojson", "precision=0.0001"])

  const source = JSON.parse(await readFile(simplifiedPath, "utf8")) as FeatureCollection<Geometry, SourceProperties>

  const provinces = source.features.map(feature => {
    const id = feature.properties?.shapeISO.replace("TR-", "") ?? ""
    const name = feature.properties?.shapeName ?? ""
    const center = findProvinceCenter(feature.geometry)

    return {
      ...feature,
      id,
      properties: {
        id,
        name,
        lat: center.lat,
        lng: center.lng,
      } satisfies ProvinceProperties,
    }
  })

  if (provinces.length !== 81) {
    throw new Error(`Expected 81 provinces, received ${provinces.length}`)
  }

  const ids = new Set(provinces.map(province => province.properties.id))
  const names = new Set(provinces.map(province => province.properties.name))

  if (ids.size !== 81 || names.size !== 81) {
    throw new Error("Province ids and names must be unique")
  }

  provinces.sort((a, b) => a.properties.name.localeCompare(b.properties.name, "tr"))

  const output: FeatureCollection<Geometry, ProvinceProperties> = {
    type: "FeatureCollection",
    features: provinces,
  }

  await writeFile(join(outDir, "provinces.geo.json"), JSON.stringify(output))
  console.log(`provinces.geo.json: ${provinces.length} provinces`)

  const istanbul = provinces.find(province => province.properties.name === "İstanbul")
  const canakkale = provinces.find(province => province.properties.name === "Çanakkale")
  const ankara = provinces.find(province => province.properties.name === "Ankara")
  console.log("centers:", {
    İstanbul: istanbul?.properties,
    Çanakkale: canakkale?.properties,
    Ankara: ankara?.properties,
  })
}

async function buildOutline(tempDir: string) {
  const simplifiedPath = join(tempDir, "outline.geojson")

  runMapshaper([rawAdm0, "-simplify", "20%", "keep-shapes", "-o", simplifiedPath, "format=geojson", "precision=0.0001"])

  const source = JSON.parse(await readFile(simplifiedPath, "utf8")) as FeatureCollection<Geometry>

  if (source.features.length !== 1) {
    throw new Error(`Expected a single country outline, received ${source.features.length}`)
  }

  const outline: FeatureCollection<Geometry, Record<string, never>> = {
    type: "FeatureCollection",
    features: source.features.map(feature => ({
      type: "Feature",
      properties: {},
      geometry: feature.geometry,
    })),
  }

  await writeFile(join(outDir, "turkey-outline.geo.json"), JSON.stringify(outline))
  console.log("turkey-outline.geo.json: 1 outline")
}

async function main() {
  const tempDir = await mkdtemp(join(tmpdir(), "pusula-geo-"))

  try {
    await buildProvinces(tempDir)
    await buildOutline(tempDir)
  } finally {
    await rm(tempDir, { recursive: true, force: true })
  }
}

await main()
