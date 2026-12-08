<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, type AppItem, type EntryItem } from '../api/client'

const router = useRouter()
const apps = ref<AppItem[]>([])
const entries = ref<EntryItem[]>([])

onMounted(async () => {
  const [a, e] = await Promise.all([api.listApps(), api.listEntries()])
  apps.value = a.items
  entries.value = e.items.slice(0, 5)
})
</script>

<template>
  <section class="st-hero">
    <div>
      <h1>设计一次，<br />到处运行。</h1>
      <p>
        接入 @scorpio 设计器与渲染器的真实宿主：应用编排、在线设计、填报流转。
        不是堆砌表格，而是面向业务的工作台。
      </p>
      <div class="st-hero__cta">
        <button class="st-btn st-btn--primary" type="button" @click="router.push('/apps')">
          进入应用库
        </button>
        <button
          class="st-btn st-btn--ghost"
          type="button"
          @click="apps[0] && router.push(`/apps/${apps[0].id}/design`)"
        >
          打开设计器
        </button>
      </div>
    </div>
    <aside class="st-hero__aside">
      <strong>{{ apps.length }}</strong>
      <span>已发布应用</span>
      <div style="height: 14px" />
      <strong>{{ entries.length }}</strong>
      <span>近期填报动态</span>
    </aside>
  </section>

  <div class="st-section-title">
    <div>
      <h2>精选应用</h2>
      <p>点卡片进入设计或发起填报</p>
    </div>
  </div>
  <div class="st-grid">
    <article v-for="app in apps.slice(0, 3)" :key="app.id" class="st-app-card">
      <div class="st-app-card__cover" :class="app.coverTone">
        <span>{{ app.coverTone }}</span>
      </div>
      <div class="st-app-card__body">
        <h3>{{ app.name }}</h3>
        <p>{{ app.subtitle }}</p>
        <div class="st-app-card__actions">
          <button class="st-chip st-chip--accent" type="button" @click="router.push(`/apps/${app.id}/design`)">
            设计
          </button>
          <button class="st-chip" type="button" @click="router.push(`/apps/${app.id}/fill`)">
            填报
          </button>
        </div>
      </div>
    </article>
  </div>

  <div class="st-section-title" style="margin-top: 32px">
    <div>
      <h2>最近动态</h2>
      <p>提交与审批节奏一目了然</p>
    </div>
  </div>
  <div class="st-feed">
    <div v-if="!entries.length" class="st-feed-item">
      <div class="st-feed-item__mark" style="background: #0f8f7b">+</div>
      <div>
        <h4>还没有填报记录</h4>
        <p>从任一应用发起一次真实提交，验证设计器 → 渲染器 → API 闭环</p>
      </div>
    </div>
    <div v-for="row in entries" :key="row.id" class="st-feed-item">
      <div class="st-feed-item__mark" style="background: #163a40">
        {{ row.title.slice(0, 1) }}
      </div>
      <div>
        <h4>{{ row.title }}</h4>
        <p>{{ row.appId }} · {{ new Date(row.createdAt).toLocaleString() }}</p>
      </div>
      <span class="st-status" :class="{ 'is-draft': row.status === 'draft' }">{{
        row.status
      }}</span>
    </div>
  </div>
</template>
