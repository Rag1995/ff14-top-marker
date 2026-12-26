import type { Debuff, Debuffs, MemberId, Phase } from './types'

export const shuffle = <T>(items: readonly T[], rng: () => number): T[] => {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}

/** 只產生實戰可能出現的組合 */
export const deal = (phase: Phase, ids: readonly MemberId[], rng: () => number = Math.random): Debuffs => {
  const order = shuffle(ids, rng)
  const spread = (high: Debuff['dynamis'], highCount: number, low: Debuff['dynamis']): Debuffs =>
    Object.fromEntries(
      order.map((id, i) => [id, { dynamis: i < highCount ? high : low, world: null, line: null } satisfies Debuff]),
    )
  const giveWorld = (debuffs: Debuffs, holders: readonly MemberId[], line: Debuff['line']) => {
    debuffs[holders[0]!] = { ...debuffs[holders[0]!]!, world: 'near', line }
    debuffs[holders[1]!] = { ...debuffs[holders[1]!]!, world: 'far', line }
  }

  if (phase === 'sigma') {
    const debuffs = spread(1, 6, 0)
    giveWorld(debuffs, shuffle(ids, rng), null)
    return debuffs
  }
  if (phase === 'omega1') {
    const debuffs = spread(2, 4, 1)
    const holders = shuffle(ids, rng)
    giveWorld(debuffs, holders.slice(0, 2), 1)
    giveWorld(debuffs, holders.slice(2, 4), 2)
    return debuffs
  }
  const debuffs = spread(3, 2, 2)
  // Ⅱ 的人在 Omega 1 已優先檢知，所以不會是 Dynamis 3
  giveWorld(debuffs, shuffle(order.slice(2), rng), 2)
  return debuffs
}
