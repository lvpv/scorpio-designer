<script setup lang="ts">
import { RouterLink, RouterView, useRoute } from 'vue-router'

const route = useRoute()
const links = [
  { to: '/', label: '工作台', name: 'home' },
  { to: '/apps', label: '应用', name: 'apps' },
  { to: '/inbox', label: '动态', name: 'inbox' },
]
</script>

<template>
  <div class="st-shell">
    <aside class="st-nav">
      <div class="st-brand">
        <strong>Scorpio Studio</strong>
        <span>低代码生产验证宿主</span>
      </div>
      <RouterLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        :class="{ 'is-active': route.name === link.name }"
      >
        {{ link.label }}
      </RouterLink>
    </aside>
    <main class="st-main">
      <RouterView />
    </main>
  </div>
</template>
