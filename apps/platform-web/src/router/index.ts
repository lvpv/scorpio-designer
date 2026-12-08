import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('../layouts/StudioLayout.vue'),
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('../views/HomeView.vue'),
        },
        {
          path: 'apps',
          name: 'apps',
          component: () => import('../views/AppsView.vue'),
        },
        {
          path: 'inbox',
          name: 'inbox',
          component: () => import('../views/InboxView.vue'),
        },
      ],
    },
    {
      path: '/apps/:id/design',
      name: 'design',
      component: () => import('../views/DesignView.vue'),
    },
    {
      path: '/apps/:id/fill',
      name: 'fill',
      component: () => import('../views/FillView.vue'),
    },
  ],
})
