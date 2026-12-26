<script setup lang="ts">
import { iconUrl } from '@/domain/icons'

defineProps<{ icon: number; label?: string }>()
</script>

<template>
  <img :src="iconUrl(icon)" :alt="label ?? ''" :title="label" draggable="false" />
</template>
