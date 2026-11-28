<script setup lang="ts">
/**
 * 第 12 节：组件基础
 *
 * 单条记录组件：通过 props 接收数据，通过 emit 通知父组件删除。
 */
import type { Homework } from '../types'

// 父组件通过 :record="..." 传入数据
defineProps<{ record: Homework }>()

// 删除时只向上报 id，具体怎么删由父组件决定
const emit = defineEmits<{
  remove: [id: number]
}>()
</script>

<template>
  <li class="record">
    <div class="record-main">
      <strong>{{ record.studentId }} {{ record.name }}</strong>
      <a :href="record.url" target="_blank" rel="noopener">{{ record.url }}</a>
      <span v-if="record.note" class="note">{{ record.note }}</span>
    </div>
    <button type="button" class="delete" @click="emit('remove', record.id)">删除</button>
  </li>
</template>

<style scoped>
.record {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.6rem 0;
  border-bottom: 1px solid #eceef2;
}

.record:last-child {
  border-bottom: none;
}

.record-main {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

a {
  color: #2f9e7f;
  font-size: 0.9rem;
  word-break: break-all;
}

.note {
  color: #889;
  font-size: 0.85rem;
}

button.delete {
  padding: 0.25rem 0.6rem;
  border: 1px solid #e7b8b4;
  border-radius: 6px;
  background: transparent;
  color: #c0392b;
  font-size: 0.85rem;
  cursor: pointer;
}

button.delete:hover {
  background: #fdecea;
}
</style>
