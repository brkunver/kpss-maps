function randomIndex(max: number) {
  const buffer = new Uint32Array(1)
  const limit = Math.floor(0x1_0000_0000 / max) * max
  let value = 0

  do {
    crypto.getRandomValues(buffer)
    value = buffer[0] ?? 0
  } while (value >= limit)

  return value % max
}

export function shuffle<T>(items: readonly T[]) {
  const result = [...items]

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1)
    const current = result[index]
    const swap = result[swapIndex]

    if (current !== undefined && swap !== undefined) {
      result[index] = swap
      result[swapIndex] = current
    }
  }

  return result
}
