import type { MemberId, Phase } from './types'

export type Member = { id: MemberId; job: string; icon: number }

export const PARTY: readonly Member[] = [
  { id: 'MT', job: '暗黑騎士', icon: 62132 },
  { id: 'ST', job: '絕槍戰士', icon: 62137 },
  { id: 'H1', job: '白魔道士', icon: 62124 },
  { id: 'H2', job: '賢者', icon: 62140 },
  { id: 'D1', job: '忍者', icon: 62130 },
  { id: 'D2', job: '武僧', icon: 62120 },
  { id: 'D3', job: '吟遊詩人', icon: 62123 },
  { id: 'D4', job: '赤魔道士', icon: 62135 },
]

export const DEFAULT_ORDER: readonly MemberId[] = PARTY.map((m) => m.id)

export const memberById = (id: MemberId): Member => PARTY.find((m) => m.id === id)!

export type Best = Record<Phase, number | null>

/** 瀏覽器存檔可能壞掉或來自舊版：不是剛好八人各一次就用預設順序 */
export const normalizeOrder = (raw: unknown): MemberId[] => {
  const valid =
    Array.isArray(raw) && raw.length === DEFAULT_ORDER.length && DEFAULT_ORDER.every((id) => raw.includes(id))
  return valid ? [...raw] : [...DEFAULT_ORDER]
}

export const normalizeBest = (raw: unknown): Best => {
  const source = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const read = (phase: Phase) => {
    const value = source[phase]
    return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null
  }
  return { sigma: read('sigma'), omega1: read('omega1'), omega2: read('omega2') }
}
