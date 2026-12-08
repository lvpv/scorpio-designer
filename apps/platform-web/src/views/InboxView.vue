<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api, type EntryItem } from '../api/client'

const entries = ref<EntryItem[]>([])

onMounted(async () => {
  entries.value = (await api.listEntries()).items
})
</script>

<template>
  <div class="st-section-title">
    <div>
      <h2>业务动态</h2>
      <p>用时间线承载记录，而不是冷冰冰的大表格</p>
    </div>
  </div>
  <div class="st-feed">
    <div v-for="row in entries" :key="row.id" class="st-feed-item">
      <div
        class="st-feed-item__mark"
        :style="{
          background:
            row.status === 'approved'
              ? '#0f8f7b'
              : row.status === 'draft'
                ? '#5b6b76'
                : '#163a40',
        }"
      >
        {{ row.title.slice(0, 1) || '记' }}
      </div>
      <div>
        <h4>{{ row.title }}</h4>
        <p>{{ row.appId }} · {{ new Date(row.updatedAt).toLocaleString() }}</p>
      </div>
      <span class="st-status" :class="{ 'is-draft': row.status === 'draft' }">{{
        row.status
      }}</span>
    </div>
    <p v-if="!entries.length" style="color: var(--st-muted)">暂无动态</p>
  </div>
</template>
