import { StorageSerializers } from '@vueuse/core'

import { dealBuffs } from '@/domain/buffs'
import { deal } from '@/domain/deal'
import { judge } from '@/domain/judge'
import { emptyMarks, toggleMark } from '@/domain/marks'
import { DEFAULT_ORDER, normalizeBest, normalizeOrder } from '@/domain/party'
import { type Debuffs, type Marks, type MemberId, type Phase, PHASES } from '@/domain/types'

export const useDrillStore = defineStore('drill', () => {
  const savedOrder = useStorage<unknown>('ff14-top-marker:order', null, undefined, {
    serializer: StorageSerializers.object,
  })
  const savedBest = useStorage<unknown>('ff14-top-marker:best', null, undefined, {
    serializer: StorageSerializers.object,
  })
  const order = computed(() => normalizeOrder(savedOrder.value))
  const best = computed(() => normalizeBest(savedBest.value))

  const phase = ref<Phase | null>(null)
  const status = ref<'idle' | 'running' | 'cleared'>('idle')
  const debuffs = ref<Debuffs>({})
  const buffs = ref<Record<MemberId, number[]>>({})
  const marks = ref<Marks>(emptyMarks())
  const startedAt = ref(0)
  const elapsedMs = ref(0)
  const isNewBest = ref(false)

  const judgement = computed(() =>
    phase.value && status.value !== 'idle'
      ? judge(phase.value, debuffs.value, marks.value)
      : { full: false, ok: false, errors: [] },
  )

  const start = (next: Phase) => {
    phase.value = next
    debuffs.value = deal(next, DEFAULT_ORDER)
    buffs.value = dealBuffs(debuffs.value)
    marks.value = emptyMarks()
    isNewBest.value = false
    elapsedMs.value = 0
    startedAt.value = performance.now()
    status.value = 'running'
  }

  /** 切到前一個（-1）或下一個（1）機制，頭尾相接 */
  const shiftPhase = (step: -1 | 1) => {
    const from = phase.value ? PHASES.indexOf(phase.value) : step === 1 ? -1 : 0
    start(PHASES[(from + step + PHASES.length) % PHASES.length]!)
  }

  const stop = () => {
    status.value = 'idle'
    debuffs.value = {}
    buffs.value = {}
    marks.value = emptyMarks()
    elapsedMs.value = 0
  }

  const tick = () => {
    if (status.value === 'running') elapsedMs.value = performance.now() - startedAt.value
  }

  const pressSlot = (slot: number) => {
    const id = order.value[slot - 1]
    if (status.value !== 'running' || !phase.value || !id) return
    marks.value = toggleMark(marks.value, id)
    if (!judgement.value.ok) return
    tick()
    status.value = 'cleared'
    const previous = best.value[phase.value]
    isNewBest.value = previous === null || elapsedMs.value < previous
    if (isNewBest.value) savedBest.value = { ...best.value, [phase.value]: elapsedMs.value }
  }

  const clearAll = () => {
    if (status.value === 'running') marks.value = emptyMarks()
  }

  const moveMember = (from: number, to: number) => {
    if (status.value === 'running' || to < 0 || to >= order.value.length) return
    const next = [...order.value]
    const [moved] = next.splice(from, 1)
    if (!moved) return
    next.splice(to, 0, moved)
    savedOrder.value = next
  }

  const resetOrder = () => {
    if (status.value !== 'running') savedOrder.value = [...DEFAULT_ORDER]
  }

  return {
    order,
    best,
    phase,
    status,
    debuffs,
    buffs,
    marks,
    elapsedMs,
    isNewBest,
    judgement,
    start,
    shiftPhase,
    stop,
    tick,
    pressSlot,
    clearAll,
    moveMember,
    resetOrder,
  }
})
