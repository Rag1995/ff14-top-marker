<script setup lang="ts">
import { GUIDES, SOURCES } from '@/domain/guide'
import { DYNAMIS_ICONS, LINE_ICONS, WORLD_ICONS } from '@/domain/icons'
import type { Phase } from '@/domain/types'

const props = defineProps<{ phase: Phase | null }>()

const selected = ref<Phase>(props.phase ?? 'sigma')
const guide = computed(() => GUIDES.find((item) => item.phase === selected.value)!)

// 開始練習時，說明自動切到同一個階段
watch(
  () => props.phase,
  (phase) => {
    if (phase) selected.value = phase
  },
)

const legend = [
  { icon: DYNAMIS_ICONS[1], name: 'Dynamis（右上為層數）' },
  { icon: LINE_ICONS[1], name: 'Ⅰ' },
  { icon: LINE_ICONS[2], name: 'Ⅱ' },
  { icon: WORLD_ICONS.near, name: 'Near' },
  { icon: WORLD_ICONS.far, name: 'Far' },
]
</script>

<template>
  <details class="rounded-lg border border-line bg-panel px-4 py-3" open>
    <summary class="cursor-pointer font-semibold">LilyDoll 打法說明</summary>

    <div class="mt-4 flex flex-wrap gap-2" role="group" aria-label="選擇階段">
      <button
        v-for="item in GUIDES"
        :key="item.phase"
        class="rounded-md border px-4 py-1.5"
        :class="item.phase === selected ? 'border-cyan bg-cyan/15' : 'border-line text-dim hover:text-ink'"
        :aria-pressed="item.phase === selected"
        @click="selected = item.phase"
      >
        {{ item.title }}
      </button>
    </div>

    <div class="mt-5 grid gap-6 md:grid-cols-[1fr_18rem]">
      <div>
        <p class="mb-3"><b>時機</b>：{{ guide.timing }}</p>
        <dl class="border-t border-line">
          <div
            v-for="step in guide.steps"
            :key="step.marks"
            class="grid gap-x-4 border-b border-line py-3 sm:grid-cols-[5.5rem_1fr]"
          >
            <dt class="font-semibold">{{ step.marks }}</dt>
            <dd>
              {{ step.who }}
              <span class="block text-sm text-dim">{{ step.job }}</span>
            </dd>
          </div>
        </dl>
        <ul class="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-dim">
          <li v-for="tip in guide.tips" :key="tip">{{ tip }}</li>
        </ul>
      </div>
      <PositionDiagram :spots="guide.spots" :north="guide.north" />
    </div>

    <ul class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-dim">
      <li v-for="item in legend" :key="item.icon" class="flex items-center gap-1.5">
        <GameIcon :icon="item.icon" class="h-8 w-6 object-contain" />{{ item.name }}
      </li>
      <li>其他圖示是一般 buff，不影響標記</li>
    </ul>

    <p class="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-dim">
      <span>站位為示意圖，完整處理請看：</span>
      <a
        v-for="source in SOURCES"
        :key="source.url"
        :href="source.url"
        target="_blank"
        rel="noopener"
        class="text-cyan underline underline-offset-4"
      >
        {{ source.name }}
      </a>
    </p>
  </details>
</template>
