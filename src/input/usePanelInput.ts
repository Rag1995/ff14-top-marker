import { useDrillStore } from '@/stores/drill'

import { CENTER, type Dir, moveCursor, PANEL } from './cursor'
import { NEUTRAL, padEvents, type PadState, readPad } from './gamepad'

const ARROWS: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }

/** 鍵盤、手把與滑鼠共用的面板操作 */
export const usePanelInput = () => {
  const drill = useDrillStore()
  const cursor = ref(CENTER)
  const padConnected = ref(false)
  const padStates = new Map<number, PadState>()

  const press = (index: number) => {
    const key = PANEL[index]
    if (key === undefined) return
    cursor.value = index
    if (key === 'clear') drill.clearAll()
    else drill.pressSlot(key)
  }

  const restart = () => drill.start(drill.phase ?? 'sigma')

  useEventListener('keydown', (event: KeyboardEvent) => {
    // 待機時不攔截，讓方向鍵捲動、Enter 按下目前選取的按鈕
    if (drill.status !== 'running' || event.ctrlKey || event.metaKey || event.altKey) return
    const dir = ARROWS[event.key]
    if (dir) {
      event.preventDefault()
      cursor.value = moveCursor(cursor.value, dir)
      return
    }
    const isDigit = /^[0-8]$/.test(event.key)
    if (!isDigit && event.key !== 'Enter') return
    // 避免 Enter 同時觸發滑鼠剛點過的按鈕
    event.preventDefault()
    if (event.repeat) return
    if (event.key === 'Enter') press(cursor.value)
    else press(event.key === '0' ? CENTER : PANEL.indexOf(Number(event.key) as 1))
  })

  useRafFn(() => {
    drill.tick()
    const pads = (navigator.getGamepads?.() ?? []).filter((pad) => pad !== null)
    padConnected.value = pads.length > 0
    for (const pad of pads) {
      const next = readPad(pad)
      const events = padEvents(padStates.get(pad.index) ?? NEUTRAL, next)
      padStates.set(pad.index, next)
      if (events.dir) cursor.value = moveCursor(cursor.value, events.dir)
      if (events.confirm) press(cursor.value)
      if (events.restart) restart()
      if (events.shift) drill.shiftPhase(events.shift)
    }
  })

  watch(
    () => drill.status,
    (status) => {
      if (status === 'running') cursor.value = CENTER
    },
  )

  return { cursor, padConnected, press }
}
