import type { Marks, MemberId } from './types'

export const emptyMarks = (): Marks => [null, null, null, null]

const replaceAt = (marks: Marks, index: number, value: MemberId | null): Marks =>
  marks.map((mark, i) => (i === index ? value : mark))

/** 沒標過就附加最小的空號，標過就取消；四個都用掉時不變動 */
export const toggleMark = (marks: Marks, id: MemberId): Marks => {
  const current = marks.indexOf(id)
  if (current >= 0) return replaceAt(marks, current, null)
  const free = marks.indexOf(null)
  return free >= 0 ? replaceAt(marks, free, id) : marks
}
