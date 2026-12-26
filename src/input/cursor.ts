export type Dir = 'up' | 'down' | 'left' | 'right'

/** 3×3 面板的格位：1 2 3／4 清除 5／6 7 8 */
export const PANEL = [1, 2, 3, 4, 'clear', 5, 6, 7, 8] as const

export const CENTER = 4

export const moveCursor = (index: number, dir: Dir): number => {
  const row = Math.floor(index / 3)
  const col = index % 3
  const clamp = (n: number) => Math.min(2, Math.max(0, n))
  if (dir === 'up') return clamp(row - 1) * 3 + col
  if (dir === 'down') return clamp(row + 1) * 3 + col
  return row * 3 + clamp(dir === 'left' ? col - 1 : col + 1)
}
