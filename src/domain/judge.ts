import type { Debuffs, Marks, MemberId, Phase } from './types'

export type MarkError = { id: MemberId; reason: string }
export type Judgement = { full: boolean; ok: boolean; errors: MarkError[] }

const sigmaErrors = (debuffs: Debuffs, marked: MemberId[]): MarkError[] =>
  marked.flatMap((id) => {
    const { dynamis, world } = debuffs[id]!
    if (world) return [{ id, reason: `有 ${world === 'near' ? 'Near' : 'Far'}，不用標` }]
    if (dynamis !== 1) return [{ id, reason: '沒有 Dynamis，不用標' }]
    return []
  })

const omega1Errors = (debuffs: Debuffs, monitors: MemberId[], others: MemberId[]): MarkError[] => {
  const isMust = (id: MemberId) => debuffs[id]!.line === 2 && debuffs[id]!.dynamis === 2
  const invalid = monitors.flatMap((id) => {
    if (debuffs[id]!.line === 1) return [{ id, reason: '是 Ⅰ，不能檢知' }]
    if (debuffs[id]!.dynamis !== 2) return [{ id, reason: '只有 Dynamis 1，不能檢知' }]
    return []
  })
  // Ⅱ＋Dynamis 2 沒標到時，佔走名額的人算標錯
  const missing = Object.keys(debuffs).filter((id) => isMust(id) && !monitors.includes(id)).length
  const fillers = monitors.filter((id) => !isMust(id) && !invalid.some((x) => x.id === id))
  const excess = Math.max(0, missing - invalid.length)
  const crowding = (excess ? fillers.slice(-excess) : []).map((id) => ({
    id,
    reason: '攻擊 1、2 要先給 Ⅱ＋Dynamis 2 的人',
  }))
  const rest = others.flatMap((id) => {
    if (debuffs[id]!.line === 1) return [{ id, reason: '是 Ⅰ，不用標' }]
    if (isMust(id)) return [{ id, reason: '是檢知者，要標攻擊 1、2' }]
    return []
  })
  return [...invalid, ...crowding, ...rest]
}

const omega2Errors = (debuffs: Debuffs, monitors: MemberId[], others: MemberId[]): MarkError[] => [
  ...monitors.flatMap((id) => (debuffs[id]!.dynamis === 3 ? [] : [{ id, reason: '不是 Dynamis 3，不能標攻擊 1、2' }])),
  ...others.flatMap((id) => {
    if (debuffs[id]!.line === 2) return [{ id, reason: '是 Ⅱ，不用標' }]
    if (debuffs[id]!.dynamis === 3) return [{ id, reason: '是 Dynamis 3，要標攻擊 1、2' }]
    return []
  }),
]

export const judge = (phase: Phase, debuffs: Debuffs, marks: Marks): Judgement => {
  const marked = marks.filter((id) => id !== null)
  if (marked.length < 4) return { full: false, ok: false, errors: [] }
  const monitors = marked.slice(0, 2)
  const others = marked.slice(2)
  const errors =
    phase === 'sigma'
      ? sigmaErrors(debuffs, marked)
      : phase === 'omega1'
        ? omega1Errors(debuffs, monitors, others)
        : omega2Errors(debuffs, monitors, others)
  return { full: true, ok: errors.length === 0, errors }
}
