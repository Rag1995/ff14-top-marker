import { expect, test } from 'vitest'

import { dealBuffs } from './buffs'
import { deal } from './deal'
import { DEFAULT_ORDER } from './party'

test.each(['sigma', 'omega1', 'omega2'] as const)('%s：每人的圖示剛好補滿 5 個且不重複', (phase) => {
  for (let i = 0; i < 300; i++) {
    const debuffs = deal(phase, DEFAULT_ORDER)
    const buffs = dealBuffs(debuffs)
    for (const id of DEFAULT_ORDER) {
      const { dynamis, world, line } = debuffs[id]!
      const real = [dynamis, world, line].filter(Boolean).length
      expect(buffs[id]).toHaveLength(5 - real)
      expect(new Set(buffs[id]).size).toBe(5 - real)
    }
  }
})
