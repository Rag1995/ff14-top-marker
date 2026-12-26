import type { Dir } from './cursor'

/** confirm 記錄目前按住的是哪幾顆確認鍵 */
export type PadState = { confirm: readonly number[]; dir: Dir | null; restart: boolean }
export type PadEvents = { confirm: boolean; dir: Dir | null; restart: boolean }

export const NEUTRAL: PadState = { confirm: [], dir: null, restart: false }

const STICK_THRESHOLD = 0.5
const CONFIRM_BUTTONS = [0, 1, 2, 3] // ✕○□△／ABXY
const RESTART_BUTTON = 9 // OPTIONS／START
const DPAD: readonly [number, Dir][] = [
  [12, 'up'],
  [13, 'down'],
  [14, 'left'],
  [15, 'right'],
]

const readStick = (x: number, y: number): Dir | null => {
  if (Math.max(Math.abs(x), Math.abs(y)) < STICK_THRESHOLD) return null
  if (Math.abs(x) > Math.abs(y)) return x < 0 ? 'left' : 'right'
  return y < 0 ? 'up' : 'down'
}

export const readPad = (pad: Pick<Gamepad, 'buttons' | 'axes'>): PadState => {
  const pressed = (index: number) => pad.buttons[index]?.pressed ?? false
  return {
    confirm: CONFIRM_BUTTONS.filter(pressed),
    dir: DPAD.find(([index]) => pressed(index))?.[1] ?? readStick(pad.axes[0] ?? 0, pad.axes[1] ?? 0),
    restart: pressed(RESTART_BUTTON),
  }
}

/** 只回報這次新按下的輸入，長按不連發 */
export const padEvents = (prev: PadState, next: PadState): PadEvents => ({
  confirm: next.confirm.some((button) => !prev.confirm.includes(button)),
  dir: next.dir !== prev.dir ? next.dir : null,
  restart: next.restart && !prev.restart,
})
