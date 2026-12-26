import { provinces, type Province } from "../data/provinces"

const FOLDING: Record<string, string> = {
  ç: "c",
  Ç: "c",
  ğ: "g",
  Ğ: "g",
  ı: "i",
  I: "i",
  İ: "i",
  i: "i",
  ö: "o",
  Ö: "o",
  ş: "s",
  Ş: "s",
  ü: "u",
  Ü: "u",
  â: "a",
  Â: "a",
  î: "i",
  Î: "i",
  û: "u",
  Û: "u",
}

export function normalizeTurkish(value: string) {
  return Array.from(value.trim())
    .map(character => FOLDING[character] ?? character)
    .join("")
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/\s+/g, " ")
    .trim()
}

export function getProvinceSuggestions(query: string, limit = 7) {
  const normalizedQuery = normalizeTurkish(query)

  if (!normalizedQuery) {
    return []
  }

  const ranked: Array<{ province: Province; rank: number }> = []

  for (const province of provinces) {
    const normalizedName = normalizeTurkish(province.name)
    let rank = -1

    if (normalizedName === normalizedQuery) {
      rank = 0
    } else if (normalizedName.startsWith(normalizedQuery)) {
      rank = 1
    } else if (normalizedName.includes(normalizedQuery)) {
      rank = 2
    }

    if (rank >= 0) {
      ranked.push({ province, rank })
    }
  }

  ranked.sort((a, b) => a.rank - b.rank || a.province.name.localeCompare(b.province.name, "tr"))

  return ranked.slice(0, limit).map(entry => entry.province)
}

export function resolveProvinceByName(value: string) {
  const normalizedValue = normalizeTurkish(value)

  if (!normalizedValue) {
    return undefined
  }

  return provinces.find(province => normalizeTurkish(province.name) === normalizedValue)
}
