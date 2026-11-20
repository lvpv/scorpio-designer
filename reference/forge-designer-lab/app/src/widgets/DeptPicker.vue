<script setup>
/**
 * 氚云风格部门选择器：搜索 + 部门/我的部门 + 树
 * 单选：点击节点选中（无勾选）；多选：勾选树
 * modelValue: 单选 string|null；多选 string[]
 */
import { computed, onMounted, ref, watch } from 'vue'
import Icon from '@/ui/Icon.vue'
import { dataSource } from '@/data'
import OrgTree from './OrgTree.vue'
import { buildOrgTree, collectOrgSubtreeIds } from './orgUtils'
import './pickerShared.css'

const props = defineProps({
  modelValue: { default: null },
  multiple: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  placeholder: { type: String, default: '请选择' },
  clearable: { type: Boolean, default: true },
  /** 可选：限制可选部门 id 列表，空=全部 */
  scopeIds: { type: Array, default: null },
})

const emit = defineEmits(['update:modelValue'])

const popoverContentStyle = {
  padding: '0',
  background: 'transparent',
  boxShadow: 'none',
  border: 'none',
  overflow: 'visible',
}
const popoverThemeOverrides = {
  padding: '0',
  color: 'transparent',
  boxShadow: 'none',
  borderRadius: '0',
}

const open = ref(false)
const keyword = ref('')
const tab = ref('all')
const orgs = ref([])
const myOrgId = ref('')
const expandedKeys = ref([])

const selectedIds = computed(() => {
  if (props.multiple) {
    return Array.isArray(props.modelValue) ? props.modelValue.map(String) : []
  }
  return props.modelValue != null && props.modelValue !== '' ? [String(props.modelValue)] : []
})

const selectedOrgs = computed(() =>
  selectedIds.value
    .map(id => orgs.value.find(o => o.id === id))
    .filter(Boolean),
)

const scopedOrgs = computed(() => {
  let list = orgs.value
  if (tab.value === 'mine' && myOrgId.value) {
    const ids = new Set(collectOrgSubtreeIds(orgs.value, myOrgId.value))
    list = orgs.value.filter(o => ids.has(o.id))
  }
  if (Array.isArray(props.scopeIds) && props.scopeIds.length) {
    const allow = new Set(props.scopeIds.map(String))
    // 保留命中节点的祖先，树不断裂
    const byId = new Map(orgs.value.map(o => [o.id, o]))
    const keep = new Set()
    for (const id of allow) {
      let cur = byId.get(id)
      while (cur) {
        keep.add(cur.id)
        cur = cur.parentId ? byId.get(cur.parentId) : null
      }
    }
    list = list.filter(o => keep.has(o.id))
  }
  return list
})

const filteredOrgs = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw)
    return scopedOrgs.value
  const hit = new Set(scopedOrgs.value.filter(o => o.name.toLowerCase().includes(kw)).map(o => o.id))
  if (!hit.size)
    return []
  const byId = new Map(orgs.value.map(o => [o.id, o]))
  const keep = new Set(hit)
  for (const id of hit) {
    let cur = byId.get(id)
    while (cur?.parentId) {
      keep.add(cur.parentId)
      cur = byId.get(cur.parentId)
    }
  }
  return scopedOrgs.value.filter(o => keep.has(o.id))
})

const treeData = computed(() => buildOrgTree(filteredOrgs.value))

watch(open, (v) => {
  if (v)
    bootstrap()
})

watch([tab, () => scopedOrgs.value], () => {
  syncExpanded()
}, { immediate: true })

onMounted(() => {
  bootstrap()
})

async function bootstrap() {
  const [orgList, ctx] = await Promise.all([
    dataSource.listOrgs(),
    dataSource.getCurrentUserContext?.() || Promise.resolve(null),
  ])
  orgs.value = orgList
  myOrgId.value = ctx?.orgId || ''
  syncExpanded()
}

function syncExpanded() {
  if (tab.value === 'mine' && myOrgId.value) {
    expandedKeys.value = [myOrgId.value]
    return
  }
  const root = scopedOrgs.value.find(o => !o.parentId || !scopedOrgs.value.some(x => x.id === o.parentId))
  expandedKeys.value = root ? [root.id] : []
}

function onSelectKeys(keys) {
  if (props.disabled || props.multiple)
    return
  const id = keys?.[0] ? String(keys[0]) : null
  // 范围限制：仅允许选中 scope 内节点
  if (id && Array.isArray(props.scopeIds) && props.scopeIds.length
    && !props.scopeIds.map(String).includes(id))
    return
  emit('update:modelValue', id)
  if (id)
    open.value = false
}

function onCheckedKeys(keys) {
  if (props.disabled || !props.multiple)
    return
  let next = (keys || []).map(String)
  if (Array.isArray(props.scopeIds) && props.scopeIds.length) {
    const allow = new Set(props.scopeIds.map(String))
    next = next.filter(id => allow.has(id))
  }
  emit('update:modelValue', next)
}

function removeTag(id, e) {
  e?.stopPropagation()
  if (props.disabled)
    return
  if (!props.multiple) {
    emit('update:modelValue', null)
    return
  }
  emit('update:modelValue', selectedIds.value.filter(x => x !== id))
}

</script>

<template>
  <n-popover
    v-model:show="open"
    trigger="click"
    placement="bottom-start"
    :disabled="disabled"
    :show-arrow="false"
    :content-style="popoverContentStyle"
    :theme-overrides="popoverThemeOverrides"
    class="pk-popover-host"
  >
    <template #trigger>
      <div
        class="pk-trigger"
        :class="{ 'is-open': open, 'is-disabled': disabled }"
        tabindex="0"
      >
        <div class="pk-trigger__body">
          <template v-if="selectedOrgs.length">
            <span
              v-for="o in selectedOrgs"
              :key="o.id"
              class="pk-trigger__tag pk-trigger__tag--dept"
            >
              <span class="pk-org-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M9 3h6v5H9V3zm-5 8h6v5H4v-5zm10 0h6v5h-6v-5zM12 8v3M7 16v2h10v-2" />
                </svg>
              </span>
              <span class="pk-trigger__tag-text">{{ o.name }}</span>
              <button
                v-if="!disabled"
                type="button"
                class="pk-trigger__tag-x"
                @click="removeTag(o.id, $event)"
              >
                ×
              </button>
            </span>
          </template>
          <span v-else class="pk-trigger__ph">{{ placeholder }}</span>
        </div>
        <div v-if="!selectedOrgs.length" class="pk-trigger__suffix">
          <Icon name="chevronDown" :size="14" />
        </div>
      </div>
    </template>

    <div class="pk-panel pk-panel--dept" @mousedown.prevent>
      <div class="pk-search">
        <n-input
          v-model:value="keyword"
          clearable
          placeholder="搜索部门"
        />
      </div>
      <div class="pk-tabs">
        <button
          type="button"
          class="pk-tab"
          :class="{ 'is-active': tab === 'all' }"
          @click="tab = 'all'"
        >
          部门
        </button>
        <button
          type="button"
          class="pk-tab"
          :class="{ 'is-active': tab === 'mine' }"
          @click="tab = 'mine'"
        >
          我的部门(选部门)
        </button>
      </div>
      <div class="pk-body">
        <div class="pk-tree pk-tree--full">
          <OrgTree
            v-if="treeData.length && multiple"
            checkable
            :data="treeData"
            :checked-keys="selectedIds"
            :expanded-keys="expandedKeys"
            @update:checked-keys="onCheckedKeys"
            @update:expanded-keys="(keys) => (expandedKeys = keys)"
          />
          <OrgTree
            v-else-if="treeData.length"
            :data="treeData"
            :selected-keys="selectedIds"
            :expanded-keys="expandedKeys"
            @update:selected-keys="onSelectKeys"
            @update:expanded-keys="(keys) => (expandedKeys = keys)"
          />
          <div v-else class="pk-empty">暂无部门</div>
        </div>
      </div>
    </div>
  </n-popover>
</template>
