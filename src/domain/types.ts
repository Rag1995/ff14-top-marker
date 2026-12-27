export const PHASES = ['sigma', 'omega1', 'omega2'] as const

export type Phase = (typeof PHASES)[number]

export type MemberId = string

export type Debuff = {
  dynamis: 0 | 1 | 2 | 3
  /** Hello, World 的種類，沒有則為 null */
  world: 'near' | 'far' | null
  /** Hello, World 的順位（Ⅰ／Ⅱ），Sigma 沒有順位 */
  line: 1 | 2 | null
}

export type Debuffs = Record<MemberId, Debuff>

/** 固定長度 4，索引 0 代表攻擊 1 */
export type Marks = readonly (MemberId | null)[]
