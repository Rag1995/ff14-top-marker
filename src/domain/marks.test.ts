import { expect, test } from 'vitest'

import { emptyMarks, toggleMark } from './marks'

test('依序附加、再按取消、空號優先補上', () => {
  const two = toggleMark(toggleMark(emptyMarks(), 'a'), 'b')
  expect(two).toEqual(['a', 'b', null, null])
  const one = toggleMark(two, 'a')
  expect(one).toEqual([null, 'b', null, null])
  expect(toggleMark(one, 'c')).toEqual(['c', 'b', null, null])
})

test('四個都標滿後，標其他人不變動', () => {
  const full = ['a', 'b', 'c', 'd'].reduce(toggleMark, emptyMarks())
  expect(toggleMark(full, 'e')).toEqual(['a', 'b', 'c', 'd'])
})
