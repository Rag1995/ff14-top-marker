import { describe, expect, test } from 'vitest'

import { deal } from './deal'
import { judge } from './judge'
import type { Debuff, MemberId, Phase } from './types'

const IDS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const d = (dynamis: Debuff['dynamis'], world: Debuff['world'] = null, line: Debuff['line'] = null): Debuff => ({
  dynamis,
  world,
  line,
})

const solutions = (phase: Phase, debuffs: Record<MemberId, Debuff>) => {
  const found: MemberId[][] = []
  for (const a of IDS)
    for (const b of IDS)
      for (const c of IDS)
        for (const e of IDS) {
          const marks = [a, b, c, e]
          if (new Set(marks).size === 4 && judge(phase, debuffs, marks).ok) found.push(marks)
        }
  return found
}

const count = (debuffs: Record<MemberId, Debuff>, pick: (x: Debuff) => boolean) =>
  Object.values(debuffs).filter(pick).length

describe('deal', () => {
  const expected = { sigma: [2, 6, 0, 0], omega1: [0, 4, 4, 0], omega2: [0, 0, 6, 2] } as const
  test.each(['sigma', 'omega1', 'omega2'] as const)('%s：人數與層數正確', (phase) => {
    for (let i = 0; i < 1000; i++) {
      const x = deal(phase, IDS)
      expect([0, 1, 2, 3].map((n) => count(x, (v) => v.dynamis === n))).toEqual(expected[phase])
      const lines = phase === 'sigma' ? [null] : phase === 'omega1' ? [1, 2] : [2]
      expect(count(x, (v) => v.world !== null)).toBe(lines.length * 2)
      for (const line of lines)
        for (const world of ['near', 'far']) expect(count(x, (v) => v.world === world && v.line === line)).toBe(1)
      if (phase === 'omega2') expect(count(x, (v) => v.dynamis === 3 && v.world !== null)).toBe(0)
    }
  })
  test.each(['sigma', 'omega1', 'omega2'] as const)('%s：一定有解', (phase) => {
    for (let i = 0; i < 40; i++) expect(solutions(phase, deal(phase, IDS)).length).toBeGreaterThan(0)
  })
})

describe('judge', () => {
  const sigma = { a: d(1), b: d(1), c: d(1), d: d(1), e: d(1, 'near'), f: d(1, 'far'), g: d(0), h: d(0) }
  test('Sigma：D1 且沒有 Near／Far，順序不拘', () => {
    expect(judge('sigma', sigma, ['d', 'b', 'a', 'c']).ok).toBe(true)
    expect(judge('sigma', sigma, ['a', 'b', 'c', 'e']).errors.map((x) => x.id)).toEqual(['e'])
    expect(judge('sigma', sigma, ['a', 'g', 'c', 'd']).errors.map((x) => x.id)).toEqual(['g'])
  })

  // a 必須檢知（Ⅱ＋D2）；b、c 可補；d 是 Ⅰ＋D2
  const omega1 = {
    a: d(2, 'near', 2),
    b: d(2),
    c: d(2),
    d: d(2, 'near', 1),
    e: d(1, 'far', 1),
    f: d(1, 'far', 2),
    g: d(1),
    h: d(1),
  }
  test('Omega 1：1↔2、3↔4 可互換，候選任選', () => {
    for (const m of [
      ['a', 'b', 'g', 'h'],
      ['b', 'a', 'h', 'g'],
      ['c', 'a', 'b', 'f'],
    ])
      expect(judge('omega1', omega1, m).ok).toBe(true)
  })
  test('Omega 1：漏掉 Ⅱ＋D2 時指出多標的人', () => {
    const r = judge('omega1', omega1, ['b', 'c', 'g', 'h'])
    expect(r.ok).toBe(false)
    expect(r.errors.map((x) => x.id)).toEqual(['c'])
  })
  test('Omega 1：Ⅰ 不標、D1 不能檢知、檢知者不能標 3、4', () => {
    expect(judge('omega1', omega1, ['a', 'd', 'g', 'h']).errors.map((x) => x.id)).toEqual(['d'])
    expect(judge('omega1', omega1, ['a', 'b', 'e', 'h']).errors.map((x) => x.id)).toEqual(['e'])
    expect(judge('omega1', omega1, ['g', 'b', 'a', 'h']).errors.map((x) => x.id)).toEqual(['g', 'a'])
  })

  const omega2 = {
    a: d(3),
    b: d(3),
    c: d(2, 'near', 2),
    d: d(2, 'far', 2),
    e: d(2),
    f: d(2),
    g: d(2),
    h: d(2),
  }
  test('Omega 2：D3 標 1、2，其餘不標 Ⅱ', () => {
    expect(judge('omega2', omega2, ['b', 'a', 'h', 'e']).ok).toBe(true)
    expect(judge('omega2', omega2, ['a', 'e', 'b', 'f']).errors.map((x) => x.id)).toEqual(['e', 'b'])
    expect(judge('omega2', omega2, ['a', 'b', 'c', 'e']).errors.map((x) => x.id)).toEqual(['c'])
  })

  test('沒標滿不判定', () => {
    expect(judge('sigma', sigma, ['g', null, null, null])).toEqual({ full: false, ok: false, errors: [] })
  })
})
