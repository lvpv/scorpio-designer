<script setup lang="ts">
/**
 * 主题作用域容器 · 对标 Ant Design <ConfigProvider theme={…}>
 * 把 createTheme / token 写到根节点 --sd-*，子树自动继承。
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  applyTheme,
  applyComponentTheme,
  clearTheme,
  type ThemeOverrides,
} from './tokenCatalog'
import { createTheme, type ThemeConfig, type ResolvedTheme } from './createTheme'

const props = withDefaults(
  defineProps<{
    /** 对标 Ant ConfigProvider.theme */
    theme?: ThemeConfig | ResolvedTheme | null
    /** 直接传 token 覆盖（简写，等价 theme.token） */
    token?: ThemeOverrides
    tag?: string
  }>(),
  {
    theme: null,
    token: undefined,
    tag: 'div',
  },
)

const rootRef = ref<HTMLElement | null>(null)

const resolved = computed(() => {
  if (props.theme && 'apply' in props.theme && typeof props.theme.apply === 'function') {
    return props.theme as ResolvedTheme
  }
  const cfg: ThemeConfig = {
    ...((props.theme as ThemeConfig | null) ?? {}),
    token: {
      ...((props.theme as ThemeConfig | null)?.token ?? {}),
      ...(props.token ?? {}),
    },
  }
  return createTheme(cfg)
})

function sync() {
  const el = rootRef.value
  if (!el) return
  clearTheme(el)
  if (Object.keys(resolved.value.overrides).length) {
    applyTheme(resolved.value.overrides, el)
  }
  if (resolved.value.components) {
    applyComponentTheme(resolved.value.components, el)
  }
}

watch(resolved, sync, { deep: true })
watch(rootRef, sync)

onBeforeUnmount(() => {
  if (rootRef.value) clearTheme(rootRef.value)
})

defineExpose({
  getTheme: () => resolved.value,
  el: rootRef,
})
</script>

<template>
  <component :is="tag" ref="rootRef" class="sd-config-provider">
    <slot />
  </component>
</template>

<style scoped>
/* 不用 display:contents：保证 style 上的 --sd-* 稳定继承到子树 */
.sd-config-provider {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  width: 100%;
  height: 100%;
}
</style>
