<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, type AppItem } from '../api/client'

const router = useRouter()
const apps = ref<AppItem[]>([])

onMounted(async () => {
  apps.value = (await api.listApps()).items
})
</script>

<template>
  <div class="st-section-title">
    <div>
      <h2>应用库</h2>
      <p>每个应用绑定一份 FormSchema，可设计、可填报</p>
    </div>
  </div>
  <div class="st-grid">
    <article v-for="app in apps" :key="app.id" class="st-app-card">
      <div class="st-app-card__cover" :class="app.coverTone">
        <span>{{ app.id }}</span>
      </div>
      <div class="st-app-card__body">
        <h3>{{ app.name }}</h3>
        <p>{{ app.subtitle }}</p>
        <div class="st-app-card__actions">
          <button class="st-chip st-chip--accent" type="button" @click="router.push(`/apps/${app.id}/design`)">
            打开设计器
          </button>
          <button class="st-chip" type="button" @click="router.push(`/apps/${app.id}/fill`)">
            发起填报
          </button>
        </div>
      </div>
    </article>
  </div>
</template>
