<script setup lang="ts">
import { DYNAMIS_ICONS, LINE_ICONS, WORLD_ICONS } from '@/domain/icons'
import type { Debuff } from '@/domain/types'

const props = defineProps<{ debuff: Debuff; buffs: number[] }>()

const icons = computed<{ icon: number; label?: string }[]>(() => {
  const { dynamis, line, world } = props.debuff
  const list: { icon: number; label?: string }[] = []
  const stack = DYNAMIS_ICONS[dynamis]
  if (stack) list.push({ icon: stack, label: `Dynamis ${dynamis} 層` })
  if (line) list.push({ icon: LINE_ICONS[line], label: line === 1 ? 'Ⅰ' : 'Ⅱ' })
  if (world) list.push({ icon: WORLD_ICONS[world], label: world === 'near' ? 'Near' : 'Far' })
  return [...list, ...props.buffs.map((icon) => ({ icon }))]
})
</script>

<template>
  <div class="flex shrink-0 items-center gap-1">
    <GameIcon
      v-for="item in icons"
      :key="item.icon"
      :icon="item.icon"
      :label="item.label"
      class="h-10 w-7.5 object-contain"
    />
  </div>
</template>
