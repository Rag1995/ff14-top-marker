<script setup lang="ts">
import { memberById } from '@/domain/party'
import { PANEL } from '@/input/cursor'
import { useDrillStore } from '@/stores/drill'

defineProps<{ cursor: number; padConnected: boolean }>()
defineEmits<{ press: [index: number]; focus: [index: number] }>()

const drill = useDrillStore()

const label = (key: (typeof PANEL)[number]) =>
  key === 'clear' ? '清除全部標記' : `標記第 ${key} 位 ${memberById(drill.order[key - 1]!).id}`
</script>

<template>
  <section aria-labelledby="panel-title">
    <div class="mb-2 flex h-8 items-center justify-between">
      <h2 id="panel-title" class="font-semibold">標記面板</h2>
      <span class="text-sm" :class="padConnected ? 'text-cyan' : 'text-dim'">
        {{ padConnected ? '手把已連線' : '按手把任一鍵連線' }}
      </span>
    </div>
    <div
      class="grid grid-cols-3 gap-3 rounded-lg border border-line bg-panel p-4"
      :class="{ 'opacity-60': drill.status !== 'running' }"
    >
      <button
        v-for="(key, index) in PANEL"
        :key="key"
        class="aspect-square outline-none rounded-md font-extrabold select-none active:translate-y-0.5"
        :class="[
          key === 'clear'
            ? 'border-2 border-line bg-void text-base text-ink'
            : 'border-2 border-gold-deep bg-linear-to-b from-gold to-gold-deep text-5xl text-navy',
          cursor === index && drill.status === 'running' ? 'ring-4 ring-cyan ring-offset-2 ring-offset-panel' : '',
        ]"
        :aria-label="label(key)"
        :disabled="drill.status !== 'running'"
        @focus="$emit('focus', index)"
        @click="$emit('press', index)"
      >
        <template v-if="key === 'clear'">清除<br />全部</template>
        <template v-else>{{ key }}</template>
      </button>
    </div>
    <dl class="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm text-dim">
      <dt class="text-ink">手把</dt>
      <dd>十字鍵或左搖桿移動，○✕△□／ABXY 確認，OPTIONS／START 重新開始，LB／RB（L1／R1、L／R）切換機制</dd>
      <dt class="text-ink">鍵盤</dt>
      <dd>1～8 標記，0 清除全部，方向鍵移動，Enter 確認</dd>
      <dt class="text-ink">取消</dt>
      <dd>對標過的人再按一次</dd>
    </dl>
  </section>
</template>
