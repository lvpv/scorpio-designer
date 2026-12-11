<script setup lang="ts">
/**
 * 组织部门树 · 对标氚云 ant-tree（h3-246 覆盖）：
 * - treenode: height 32 / width 100% / padding-left 10
 * - indent-unit 18 · switcher 28 · caret 12
 * - 悬停/选中背景在整行 treenode（#f3f7ff / #f3f5f8），content 透明
 * - 部门单选 solid：整行主色底（directory 风格）
 */
import SdCheckbox from './SdCheckbox.vue'
import type { OrgEntity } from '../orgCatalog'

defineOptions({ name: 'SdOrgTreeList' })

const props = withDefaults(
  defineProps<{
    nodes: OrgEntity[]
    depth?: number
    expanded: Record<string, boolean>
    activeId?: string | null
    selectedIds?: string[]
    checkable?: boolean
    showTick?: boolean
    solidActive?: boolean
  }>(),
  {
    depth: 0,
    activeId: null,
    selectedIds: () => [],
    checkable: false,
    showTick: false,
    solidActive: false,
  },
)

const emit = defineEmits<{
  toggle: [id: string]
  select: [id: string]
  check: [id: string]
}>()

function kidsOf(n: OrgEntity): OrgEntity[] {
  return (n.children || []).filter((c) => c.kind === 'dept')
}
</script>

<template>
  <div class="sd-org-tree">
    <div v-for="n in nodes" :key="n.id" class="sd-org-tree__block">
      <div
        class="sd-org-tree__item"
        :class="{
          'is-active': !checkable && activeId === n.id,
          'is-solid': solidActive && !checkable && activeId === n.id,
          'is-checked': checkable && selectedIds.includes(n.id),
        }"
      >
        <span
          class="sd-org-tree__indent"
          aria-hidden="true"
          :style="{ width: `${Math.max(0, depth) * 18}px` }"
        />
        <span
          class="sd-org-tree__sw"
          :class="{
            'is-leaf': !kidsOf(n).length,
            'is-expanded': kidsOf(n).length && expanded[n.id] !== false,
          }"
          @click.stop="
            kidsOf(n).length ? emit('toggle', n.id) : undefined
          "
        >
          <!-- 叶子也渲染占位 caret 盒，宽度与有子节点一致，文字列对齐 -->
          <svg
            class="sd-org-tree__caret"
            :class="{ 'is-noop': !kidsOf(n).length }"
            viewBox="0 0 1024 1024"
            width="12"
            height="12"
            aria-hidden="true"
          >
            <path
              v-if="kidsOf(n).length"
              d="M840.4 300H183.6c-19.7 0-30.7 20.8-18.5 35l328.4 380.8c9.4 10.9 27.5 10.9 37 0L858.9 335c12.2-14.2 1.2-35-18.5-35z"
              fill="currentColor"
            />
          </svg>
        </span>
        <SdCheckbox
          v-if="checkable"
          class="sd-org-tree__check"
          :model-value="selectedIds.includes(n.id)"
          @click.stop
          @update:model-value="emit('check', n.id)"
        />
        <button
          type="button"
          class="sd-org-tree__content"
          :title="n.name"
          @click="checkable ? emit('check', n.id) : emit('select', n.id)"
        >
          <span class="sd-org-tree__label">{{ n.name }}</span>
          <span
            v-if="showTick && !checkable && activeId === n.id"
            class="sd-org-panel__tick"
            aria-hidden="true"
          >
            <svg viewBox="0 0 1024 1024" width="14" height="14" fill="#1890ff">
              <path
                d="M878.599877 193.5872c17.069292-17.786092 45.323815-18.368985 63.109908-1.299692 17.786092 17.069292 18.368985 45.323815 1.299692 63.109907l-555.602708 578.953847c-17.762462 18.510769-47.434831 18.274462-64.901907-0.515939l-247.5008-266.2912c-16.785723-18.053908-15.753846-46.300554 2.304-63.082338 18.057846-16.781785 46.300554-15.749908 63.082338 2.307938l215.327508 231.668185L878.599877 193.5872z"
              />
            </svg>
          </span>
        </button>
      </div>
      <SdOrgTreeList
        v-if="kidsOf(n).length && expanded[n.id] !== false"
        :nodes="kidsOf(n)"
        :depth="depth + 1"
        :expanded="expanded"
        :active-id="activeId"
        :selected-ids="selectedIds"
        :checkable="checkable"
        :show-tick="showTick"
        :solid-active="solidActive"
        @toggle="emit('toggle', $event)"
        @select="emit('select', $event)"
        @check="emit('check', $event)"
      />
    </div>
  </div>
</template>
