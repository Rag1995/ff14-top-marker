<script setup lang="ts">
import { ATTACK_ICONS } from '@/domain/icons'
import { memberById } from '@/domain/party'
import { useDrillStore } from '@/stores/drill'

const drill = useDrillStore()

const dragFrom = ref<number | null>(null)
const dragOver = ref<number | null>(null)

const locked = computed(() => drill.status === 'running')
const rows = computed(() =>
  drill.order.map((id) => ({
    member: memberById(id),
    debuff: drill.debuffs[id],
    buffs: drill.buffs[id] ?? [],
    mark: drill.marks.indexOf(id) + 1,
    error: drill.judgement.errors.find((x) => x.id === id)?.reason,
  })),
)

const startDrag = (event: DragEvent, index: number) => {
  dragFrom.value = index
  // Firefox 需要帶資料才會開始拖曳
  event.dataTransfer?.setData('text/plain', String(index))
}

const drop = (index: number) => {
  if (dragFrom.value !== null) drill.moveMember(dragFrom.value, index)
  endDrag()
}

const endDrag = () => {
  dragFrom.value = null
  dragOver.value = null
}
</script>

<template>
  <section aria-labelledby="party-title">
    <div class="mb-2 flex h-8 items-center justify-between">
      <h2 id="party-title" class="font-semibold">隊伍列表</h2>
      <span v-if="locked" class="text-sm text-dim">練習中不能排序</span>
      <button
        v-else
        class="text-sm text-dim underline-offset-4 hover:text-ink hover:underline"
        @click="drill.resetOrder"
      >
        還原預設順序
      </button>
    </div>
    <ol class="overflow-hidden rounded-lg border border-line bg-panel">
      <li
        v-for="(row, index) in rows"
        :key="row.member.id"
        :draggable="!locked"
        class="flex h-14 items-center gap-3 border-t border-line px-3 first:border-t-0"
        :class="{
          'cursor-grab': !locked,
          'opacity-40': dragFrom === index,
          'bg-cyan/15': dragOver === index && dragFrom !== index,
          'bg-attack/20': row.error,
        }"
        @dragstart="startDrag($event, index)"
        @dragover.prevent="dragOver = index"
        @drop.prevent="drop(index)"
        @dragend="endDrag"
      >
        <span class="w-4 text-center text-lg font-bold text-dim tabular-nums">{{ index + 1 }}</span>
        <span class="relative size-11 shrink-0">
          <GameIcon :icon="row.member.icon" class="size-full" />
          <GameIcon
            v-if="row.mark"
            :icon="ATTACK_ICONS[row.mark - 1]!"
            :label="`攻擊 ${row.mark}`"
            class="absolute inset-0 size-full"
          />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate leading-tight">
            <b>{{ row.member.id }}</b>
            <span class="ml-2 text-sm text-dim max-sm:hidden">{{ row.member.job }}</span>
          </span>
          <span v-if="row.error" class="block text-sm leading-tight text-red-200">{{ row.error }}</span>
        </span>
        <DebuffIcons v-if="row.debuff" :debuff="row.debuff" :buffs="row.buffs" />
        <span v-if="!locked && !row.debuff" class="flex gap-1">
          <button
            class="size-9 rounded border border-line text-dim enabled:hover:text-ink disabled:opacity-30"
            :disabled="index === 0"
            :aria-label="`${row.member.id} 上移`"
            @click="drill.moveMember(index, index - 1)"
          >
            ↑
          </button>
          <button
            class="size-9 rounded border border-line text-dim enabled:hover:text-ink disabled:opacity-30"
            :disabled="index === rows.length - 1"
            :aria-label="`${row.member.id} 下移`"
            @click="drill.moveMember(index, index + 1)"
          >
            ↓
          </button>
        </span>
      </li>
    </ol>
  </section>
</template>
