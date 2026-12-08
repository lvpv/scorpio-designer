<script setup lang="ts">
/**
 * 分组标题
 * - 装饰线：左/右竖线盖主+副标题；居中为与主标题同宽的底横线
 * - 分割线：始终全宽；居中时与装饰横线重叠在同一水平线
 * - 折叠箭头相对标题块垂直居中；折叠态由画布持有（不落 schema）
 */
import { computed } from 'vue'
import type { SdFieldProps } from '../types'
import SdIcon from '../icons/SdIcon.vue'

const props = withDefaults(
  defineProps<
    SdFieldProps & {
      collapsed?: boolean
      designing?: boolean
    }
  >(),
  {
    collapsed: false,
    designing: true,
  },
)

const emit = defineEmits<{
  'toggle-collapse': []
}>()

const title = computed(
  () => props.node.label || String(props.node.props?.title ?? '分组标题'),
)
const subtitle = computed(() => String(props.node.props?.subtitle ?? ''))
const alignment = computed(() => {
  const v = String(props.node.props?.alignment ?? 'left')
  if (v === 'center' || v === 'right' || v === 'left') return v
  return 'left'
})

function onHeaderClick(e: MouseEvent) {
  if (props.designing) return
  e.stopPropagation()
  emit('toggle-collapse')
}

function onToggle(e: Event) {
  e.stopPropagation()
  e.preventDefault()
  emit('toggle-collapse')
}
</script>

<template>
  <div
    class="sd-group-title"
    :class="[
      `sd-group-title--${alignment}`,
      { 'is-collapsed': collapsed, 'is-preview': !designing },
    ]"
  >
    <div class="sd-group-title__header" @click="onHeaderClick">
      <div class="sd-group-title__body">
        <div class="sd-group-title__cluster">
          <span
            v-if="alignment !== 'center'"
            class="sd-group-title__accent"
            aria-hidden="true"
          />
          <div class="sd-group-title__main">
            <h3 class="sd-group-title__text">{{ title }}</h3>
            <p v-if="subtitle" class="sd-group-title__sub">{{ subtitle }}</p>
          </div>
        </div>
      </div>
      <button
        type="button"
        class="sd-group-title__toggle"
        title="折叠/展开"
        aria-label="折叠/展开"
        :aria-expanded="!collapsed"
        @click="onToggle"
        @mousedown.stop
        @pointerdown.stop
      >
        <SdIcon name="chevronDown" :size="16" />
      </button>
    </div>
    <!-- 底栏：全宽分割线；居中时装饰横线叠在同一中线 -->
    <div class="sd-group-title__foot" aria-hidden="true">
      <div class="sd-group-title__divider" />
      <span
        v-if="alignment === 'center'"
        class="sd-group-title__accent is-bottom"
      >
        <i class="sd-group-title__accent-sizer">{{ title }}</i>
      </span>
    </div>
  </div>
</template>
