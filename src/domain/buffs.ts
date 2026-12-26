import { shuffle } from './deal'
import type { Debuffs, MemberId } from './types'

const ICONS_PER_MEMBER = 5

/** 全隊共享的 buff */
const PARTY_BUFFS = [
  212971, // Holos
  212532, // Brotherhood
  212954, // Eukrasian Prognosis
  213122, // Dark Missionary
  212601, // Battle Voice
  212959, // Panhaima
]

const COMMON_BUFFS = [
  216203, // Medicated
  210101, // Sprint
]

const JOB_BUFFS: Record<MemberId, number[]> = {
  MT: [213911, 213118, 213123],
  ST: [213911, 213602, 213601],
  H1: [213909, 212633, 212627],
  H2: [213909, 212953, 212957],
  D1: [213913, 212902, 212919],
  D2: [213913, 212528, 212533],
  D3: [210354, 212621, 212603],
  D4: [213909, 213405, 213402],
}

/** 判讀時要略過的一般 buff，讓每個人的圖示都補滿 5 個 */
export const dealBuffs = (debuffs: Debuffs, rng: () => number = Math.random): Record<MemberId, number[]> => {
  const shared = shuffle(PARTY_BUFFS, rng).slice(0, 2)
  return Object.fromEntries(
    Object.entries(debuffs).map(([id, { dynamis, world, line }]) => {
      const real = [dynamis, world, line].filter(Boolean).length
      const own = shuffle([...(JOB_BUFFS[id] ?? []), ...COMMON_BUFFS], rng)
      return [id, [...shared, ...own].slice(0, ICONS_PER_MEMBER - real)]
    }),
  )
}

export const ALL_BUFFS = [...PARTY_BUFFS, ...COMMON_BUFFS, ...new Set(Object.values(JOB_BUFFS).flat())]
