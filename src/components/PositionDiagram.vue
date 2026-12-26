<script setup lang="ts">
import type { Spot } from '@/domain/guide'
import { ATTACK_ICONS, iconUrl, WORLD_ICONS } from '@/domain/icons'

defineProps<{ spots: Spot[]; north: string }>()

const iconOf = (who: Spot['who']) => {
  if (who === 'none') return null
  return typeof who === 'number' ? ATTACK_ICONS[who - 1]! : WORLD_ICONS[who]
}
const nameOf = (who: Spot['who']) => {
  if (who === 'none') return '不標'
  return typeof who === 'number' ? `攻擊 ${who}` : who === 'near' ? 'Near' : 'Far'
}
</script>

<template>
  <figure>
    <figcaption class="mb-2 text-center text-sm text-dim">↑ 北：{{ north }}</figcaption>
    <div class="relative mx-auto aspect-square w-full max-w-72 rounded-full border border-line bg-void">
      <div
        v-for="(spot, index) in spots"
        :key="index"
        class="absolute grid -translate-1/2 justify-items-center gap-0.5 text-xs whitespace-nowrap"
        :style="{ left: `${spot.x}%`, top: `${spot.y}%` }"
      >
        <img v-if="iconOf(spot.who)" :src="iconUrl(iconOf(spot.who)!)" alt="" class="size-9 object-contain" />
        <span v-else class="size-6 rounded-full border-2 border-dim" />
        <span>{{ nameOf(spot.who) }}</span>
      </div>
    </div>
  </figure>
</template>
