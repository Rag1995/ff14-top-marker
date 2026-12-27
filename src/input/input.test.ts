import { expect, test } from 'vitest'

import { moveCursor } from './cursor'
import { NEUTRAL, padEvents, readPad } from './gamepad'

const pad = (pressed: number[], axes = [0, 0]) =>
  ({
    axes,
    buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.includes(i), touched: false, value: 0 })),
  }) as unknown as Gamepad

test('游標碰到邊界停住', () => {
  expect(moveCursor(4, 'up')).toBe(1)
  expect(moveCursor(4, 'down')).toBe(7)
  expect(moveCursor(0, 'left')).toBe(0)
  expect(moveCursor(2, 'right')).toBe(2)
  expect(moveCursor(8, 'down')).toBe(8)
})

test('四個主按鈕都是確認，其他不是', () => {
  for (const b of [0, 1, 2, 3]) expect(padEvents(NEUTRAL, readPad(pad([b]))).confirm).toBe(true)
  for (const b of [4, 5, 8, 12]) expect(padEvents(NEUTRAL, readPad(pad([b]))).confirm).toBe(false)
})

test('十字鍵與左搖桿', () => {
  expect([12, 13, 14, 15].map((b) => readPad(pad([b])).dir)).toEqual(['up', 'down', 'left', 'right'])
  expect(readPad(pad([], [0.3, 0.2])).dir).toBe(null)
  expect(readPad(pad([], [-0.9, 0.6])).dir).toBe('left')
  expect(readPad(pad([], [0.1, 0.8])).dir).toBe('down')
})

test('長按只觸發一次，放開再按才會再觸發', () => {
  const held = readPad(pad([0, 15]))
  expect(padEvents(NEUTRAL, held)).toEqual({ confirm: true, dir: 'right', restart: false, shift: 0 })
  expect(padEvents(held, held)).toEqual({ confirm: false, dir: null, restart: false, shift: 0 })
  expect(padEvents(NEUTRAL, readPad(pad([9]))).restart).toBe(true)
})

test('前一顆還沒放開就按下一顆，也算新的確認', () => {
  expect(padEvents(readPad(pad([0])), readPad(pad([0, 1]))).confirm).toBe(true)
  expect(padEvents(readPad(pad([0, 1])), readPad(pad([1]))).confirm).toBe(false)
})

test('LB／L1 往前、RB／R1 往後切換，長按只切一次', () => {
  const left = readPad(pad([4]))
  const right = readPad(pad([5]))
  expect(padEvents(NEUTRAL, left).shift).toBe(-1)
  expect(padEvents(NEUTRAL, right).shift).toBe(1)
  expect(padEvents(right, right).shift).toBe(0)
  expect(padEvents(NEUTRAL, readPad(pad([4, 5]))).shift).toBe(0)
})
