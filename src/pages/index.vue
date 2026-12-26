<script setup lang="ts">
import { ALL_BUFFS } from '@/domain/buffs'
import { ATTACK_ICONS, DYNAMIS_ICONS, iconUrl, LINE_ICONS, WORLD_ICONS } from '@/domain/icons'
import type { Phase } from '@/domain/types'
import { usePanelInput } from '@/input/usePanelInput'
import { useDrillStore } from '@/stores/drill'

const drill = useDrillStore()
const { cursor, padConnected, press } = usePanelInput()

const phases: { id: Phase; name: string }[] = [
  { id: 'sigma', name: 'Sigma' },
  { id: 'omega1', name: 'Omega 1' },
  { id: 'omega2', name: 'Omega 2' },
]

// 先載入所有圖示，避免開始計時後才出現
onMounted(() => {
  const icons = [
    ...ATTACK_ICONS,
    ...DYNAMIS_ICONS,
    ...Object.values(LINE_ICONS),
    ...Object.values(WORLD_ICONS),
    ...ALL_BUFFS,
  ]
  for (const icon of icons) if (icon) new Image().src = iconUrl(icon)
})

const seconds = (ms: number) => (ms / 1000).toFixed(3)

const message = computed(() => {
  if (drill.status === 'idle') return '選一個階段開始練習'
  if (drill.status === 'cleared') return drill.isNewBest ? '全部正確，刷新最佳時間！' : '全部正確！'
  const wrong = drill.judgement.errors.length
  return wrong ? `標錯 ${wrong} 位，取消後重標` : '標滿攻擊 1～4'
})
</script>

<template>
  <main class="mx-auto grid max-w-5xl gap-6 px-4 py-6">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold">絕歐自標模擬器</h1>
        <p class="text-sm text-dim">P5 一人標全隊，LilyDoll 打法</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="item in phases"
          :key="item.id"
          class="min-w-28 rounded-lg border px-4 py-2 text-left"
          :class="drill.phase === item.id ? 'border-cyan bg-cyan/15' : 'border-line bg-panel hover:border-dim'"
          @click="drill.start(item.id)"
        >
          <span class="block font-semibold">{{ item.name }}</span>
          <span class="block text-sm text-dim tabular-nums">
            最佳 {{ drill.best[item.id] === null ? '—' : seconds(drill.best[item.id]!) }}
          </span>
        </button>
      </div>
    </header>

    <div class="flex min-h-14 flex-wrap items-center gap-x-5 gap-y-1">
      <div role="timer" class="text-5xl font-bold tabular-nums" :class="{ 'text-cyan': drill.status === 'cleared' }">
        {{ seconds(drill.elapsedMs) }}
      </div>
      <p
        class="text-lg"
        :class="drill.judgement.errors.length ? 'text-red-300' : drill.status === 'cleared' ? 'text-cyan' : 'text-dim'"
        role="status"
      >
        {{ message }}
      </p>
      <button
        v-if="drill.status !== 'idle'"
        class="ml-auto rounded-lg border border-line px-4 py-2 text-sm hover:border-dim"
        @click="drill.stop"
      >
        結束並調整隊伍
      </button>
    </div>

    <div class="grid items-start gap-6 md:grid-cols-[1fr_20rem]">
      <PartyList />
      <MarkerPanel :cursor="cursor" :pad-connected="padConnected" @press="press" @focus="cursor = $event" />
    </div>

    <StrategyGuide :phase="drill.phase" />

    <footer class="text-sm text-dim">
      FINAL FANTASY XIV © 2010 - 2026 SQUARE ENIX CO., LTD. All Rights Reserved. 圖示由 XIVAPI
      提供，本站為非營利玩家作品。
    </footer>
  </main>
</template>
