import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, expect, test, vi } from 'vitest'

import { judge } from '@/domain/judge'
import { DEFAULT_ORDER, normalizeBest, normalizeOrder } from '@/domain/party'

import { useDrillStore } from './drill'

let now = 0
beforeEach(() => {
  setActivePinia(createPinia())
  now = 1000
  vi.spyOn(performance, 'now').mockImplementation(() => now)
})

const solve = (s: ReturnType<typeof useDrillStore>) => {
  const o = s.order
  for (const a of o)
    for (const b of o)
      for (const c of o)
        for (const e of o) {
          const m = [a, b, c, e]
          if (new Set(m).size === 4 && judge(s.phase!, s.debuffs, m).ok) {
            m.forEach((id) => s.pressSlot(o.indexOf(id) + 1))
            return
          }
        }
}

test('按鍵對應目前的隊伍順序；進行中不能改順序', () => {
  const s = useDrillStore()
  s.moveMember(0, 1)
  expect(s.order.slice(0, 2)).toEqual([DEFAULT_ORDER[1], DEFAULT_ORDER[0]])
  s.start('sigma')
  s.pressSlot(1)
  expect(s.marks[0]).toBe(DEFAULT_ORDER[1])
  s.moveMember(0, 1)
  expect(s.order[0]).toBe(DEFAULT_ORDER[1])
})

test('清除標記不影響計時', () => {
  const s = useDrillStore()
  s.start('sigma')
  now += 2000
  s.pressSlot(1)
  s.clearAll()
  expect(s.marks).toEqual([null, null, null, null])
  now += 1000
  solve(s)
  expect(s.status).toBe('cleared')
  expect(s.elapsedMs).toBe(3000)
})

test('只有更快才更新最佳時間', () => {
  const s = useDrillStore()
  for (const [ms, best] of [
    [3000, 3000],
    [5000, 3000],
    [1500, 1500],
  ]) {
    s.start('omega1')
    now += ms!
    solve(s)
    expect(s.best.omega1).toBe(best)
  }
})

test('還沒開始或停錶後，面板不作用', () => {
  const s = useDrillStore()
  s.pressSlot(1)
  expect(s.marks).toEqual([null, null, null, null])
  s.start('omega2')
  solve(s)
  const done = [...s.marks]
  s.pressSlot(1)
  s.clearAll()
  expect(s.marks).toEqual(done)
})

test('結束練習後回到待機，可以再排序', () => {
  const s = useDrillStore()
  s.start('sigma')
  s.stop()
  expect(s.status).toBe('idle')
  expect(s.debuffs).toEqual({})
})

test('存檔壞掉時還原', () => {
  const reversed = [...DEFAULT_ORDER].reverse()
  expect(normalizeOrder(reversed)).toEqual(reversed)
  for (const bad of [
    undefined,
    null,
    'x',
    {},
    [],
    DEFAULT_ORDER.slice(1),
    [...DEFAULT_ORDER.slice(1), DEFAULT_ORDER[1]],
  ])
    expect(normalizeOrder(bad)).toEqual(DEFAULT_ORDER)
  expect(normalizeBest({ sigma: 1200, omega1: 'x', omega2: -5 })).toEqual({ sigma: 1200, omega1: null, omega2: null })
  expect(normalizeBest(null)).toEqual({ sigma: null, omega1: null, omega2: null })
})

test('切換機制會循環，並直接開始新的一局', () => {
  const s = useDrillStore()
  s.shiftPhase(1)
  expect([s.phase, s.status]).toEqual(['sigma', 'running'])
  s.pressSlot(1)
  s.shiftPhase(1)
  expect(s.phase).toBe('omega1')
  expect(s.marks).toEqual([null, null, null, null])
  s.shiftPhase(1)
  s.shiftPhase(1)
  expect(s.phase).toBe('sigma')
  s.shiftPhase(-1)
  expect(s.phase).toBe('omega2')
})

test('還沒選過機制時，往前切到最後一個', () => {
  const s = useDrillStore()
  s.shiftPhase(-1)
  expect(s.phase).toBe('omega2')
})
