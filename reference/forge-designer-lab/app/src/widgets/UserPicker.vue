<script setup>
/**
 * 氚云风格人员选择器：搜索 + 人员/我的部门 + 左树右人
 * 单选：无勾选；多选：左侧勾选 + 全选
 * modelValue: 单选 string|null；多选 string[]
 */
import { computed, onMounted, ref, watch } from 'vue'
import Icon from '@/ui/Icon.vue'
import { dataSource } from '@/data'
import OrgTree from './OrgTree.vue'
import { avatarLetter, buildOrgTree, collectOrgSubtreeIds } from './orgUtils'
import './pickerShared.css'

const props = defineProps({
  modelValue: { default: null },
  multiple: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  placeholder: { type: String, default: '请选择' },
  clearable: { type: Boolean, default: true },
  /** 可选：限制可选人员 id 列表，空=全部 */
  scopeIds: { type: Array, default: null },
})

const emit = defineEmits(['update:modelValue'])

/** 去掉 Naive 外壳底色/阴影/内边距，只保留 .pk-panel 一层 */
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
const tab = ref('all') // all | mine
const orgs = ref([])
const users = ref([])
/** 已选人员快照：避免 users 尚未加载完时触发器空白 */
const selectedCache = ref(new Map())
const selectedOrgId = ref('')
const myOrgId = ref('')
const expandedKeys = ref([])

const selectedIds = computed(() => {
  if (props.multiple) {
    return Array.isArray(props.modelValue) ? props.modelValue.map(String) : []
  }
  return props.modelValue != null && props.modelValue !== '' ? [String(props.modelValue)] : []
})

const selectedUsers = computed(() =>
  selectedIds.value
    .map((id) => {
      const hit = users.value.find(u => String(u.id) === String(id))
        || selectedCache.value.get(String(id))
      return hit || null
    })
    .filter(Boolean),
)

watch(selectedIds, (ids) => {
  const next = new Map(selectedCache.value)
  for (const id of ids) {
    const hit = users.value.find(u => String(u.id) === String(id))
    if (hit)
      next.set(String(id), hit)
  }
  for (const key of [...next.keys()]) {
    if (!ids.includes(key))
      next.delete(key)
  }
  selectedCache.value = next
}, { immediate: true })

const scopedUsers = computed(() => {
  if (Array.isArray(props.scopeIds) && props.scopeIds.length)
    return users.value.filter(u => props.scopeIds.map(String).includes(String(u.id)))
  return users.value
})

const treeData = computed(() => {
  let list = orgs.value
  if (tab.value === 'mine' && myOrgId.value) {
    const ids = new Set(collectOrgSubtreeIds(orgs.value, myOrgId.value))
    list = orgs.value.filter(o => ids.has(o.id))
  }
  return buildOrgTree(list)
})

const visibleUsers = computed(() => {
  let list = scopedUsers.value
  if (selectedOrgId.value) {
    const ids = new Set(collectOrgSubtreeIds(orgs.value, selectedOrgId.value))
    list = list.filter(u => ids.has(u.orgId))
  }
  else if (tab.value === 'mine' && myOrgId.value) {
    const ids = new Set(collectOrgSubtreeIds(orgs.value, myOrgId.value))
    list = list.filter(u => ids.has(u.orgId))
  }
  const kw = keyword.value.trim().toLowerCase()
  if (kw)
    list = list.filter(u => u.name.toLowerCase().includes(kw))
  return list
})

const allVisibleSelected = computed(() => {
  if (!props.multiple || !visibleUsers.value.length)
    return false
  return visibleUsers.value.every(u => selectedIds.value.includes(u.id))
})

const someVisibleSelected = computed(() => {
  if (!props.multiple || !visibleUsers.value.length)
    return false
  const n = visibleUsers.value.filter(u => selectedIds.value.includes(u.id)).length
  return n > 0 && n < visibleUsers.value.length
})

watch(open, (v) => {
  if (v)
    bootstrap()
})

watch(tab, () => {
  selectedOrgId.value = tab.value === 'mine' ? myOrgId.value : (orgs.value.find(o => !o.parentId)?.id || '')
  syncExpanded()
})

onMounted(() => {
  bootstrap()
})

async function bootstrap() {
  const [orgList, userList, ctx] = await Promise.all([
    dataSource.listOrgs(),
    dataSource.listUsers(),
    dataSource.getCurrentUserContext?.() || Promise.resolve(null),
  ])
  orgs.value = orgList
  users.value = userList
  myOrgId.value = ctx?.orgId || ''
  if (!selectedOrgId.value) {
    selectedOrgId.value = tab.value === 'mine' && myOrgId.value
      ? myOrgId.value
      : (orgList.find(o => !o.parentId)?.id || '')
  }
  syncExpanded()
}

function syncExpanded() {
  if (tab.value === 'mine' && myOrgId.value) {
    expandedKeys.value = [myOrgId.value]
    return
  }
  const root = orgs.value.find(o => !o.parentId)
  expandedKeys.value = root ? [root.id] : []
}

function onTreeSelect(keys) {
  const key = keys?.[0]
  if (key)
    selectedOrgId.value = String(key)
}

function toggleUser(user) {
  if (props.disabled)
    return
  const cache = new Map(selectedCache.value)
  cache.set(String(user.id), user)
  selectedCache.value = cache
  if (!props.multiple) {
    emit('update:modelValue', user.id)
    open.value = false
    return
  }
  const id = String(user.id)
  const set = new Set(selectedIds.value)
  if (set.has(id))
    set.delete(id)
  else
    set.add(id)
  emit('update:modelValue', [...set])
}

function toggleSelectAll() {
  if (!props.multiple || props.disabled)
    return
  const set = new Set(selectedIds.value)
  if (allVisibleSelected.value) {
    for (const u of visibleUsers.value)
      set.delete(u.id)
  }
  else {
    for (const u of visibleUsers.value)
      set.add(u.id)
  }
  emit('update:modelValue', [...set])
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
          <template v-if="selectedUsers.length">
            <span
              v-for="u in selectedUsers"
              :key="u.id"
              class="pk-trigger__tag"
            >
              <span
                class="pk-avatar"
                :style="{ background: u.avatarColor || 'var(--accent)' }"
              >
                <img v-if="u.avatar" :src="u.avatar" alt="">
                <template v-else>{{ avatarLetter(u.name) }}</template>
              </span>
              <span class="pk-trigger__tag-text">{{ u.name }}</span>
              <button
                v-if="!disabled"
                type="button"
                class="pk-trigger__tag-x"
                @click="removeTag(u.id, $event)"
              >
                ×
              </button>
            </span>
          </template>
          <span v-else class="pk-trigger__ph">{{ placeholder }}</span>
        </div>
        <div v-if="!selectedUsers.length" class="pk-trigger__suffix">
          <Icon name="chevronDown" :size="14" />
        </div>
      </div>
    </template>

    <div class="pk-panel" @mousedown.prevent>
      <div class="pk-search">
        <n-input
          v-model:value="keyword"
          clearable
          placeholder="搜索人员"
        />
      </div>
      <div class="pk-tabs">
        <button
          type="button"
          class="pk-tab"
          :class="{ 'is-active': tab === 'all' }"
          @click="tab = 'all'"
        >
          人员
        </button>
        <button
          type="button"
          class="pk-tab"
          :class="{ 'is-active': tab === 'mine' }"
          @click="tab = 'mine'"
        >
          我的部门(选人员)
        </button>
      </div>
      <div class="pk-body">
        <div class="pk-tree">
          <OrgTree
            :data="treeData"
            :selected-keys="selectedOrgId ? [selectedOrgId] : []"
            :expanded-keys="expandedKeys"
            @update:selected-keys="onTreeSelect"
            @update:expanded-keys="(keys) => (expandedKeys = keys)"
          />
        </div>
        <div class="pk-list">
          <div
            v-if="multiple"
            class="pk-select-all"
            @click="toggleSelectAll"
          >
            <n-checkbox
              :checked="allVisibleSelected"
              :indeterminate="someVisibleSelected"
              @click.prevent
            />
            <span>全选</span>
          </div>
          <div
            v-for="u in visibleUsers"
            :key="u.id"
            class="pk-person"
            :class="{
              'is-checked': multiple && selectedIds.includes(String(u.id)),
              'is-picked': !multiple && selectedIds.includes(String(u.id)),
            }"
            @click="toggleUser(u)"
          >
            <n-checkbox
              v-if="multiple"
              :checked="selectedIds.includes(String(u.id))"
              @click.prevent
            />
            <span
              class="pk-avatar pk-avatar--lg"
              :style="{ background: u.avatarColor || 'var(--accent)' }"
            >
              <img v-if="u.avatar" :src="u.avatar" alt="">
              <template v-else>{{ avatarLetter(u.name) }}</template>
            </span>
            <div class="pk-person__meta">
              <span class="pk-person__name">{{ u.name }}</span>
            </div>
            <!-- 氚云单选：已选人员右侧蓝勾 -->
            <span
              v-if="!multiple && selectedIds.includes(String(u.id))"
              class="pk-person__tick"
              aria-hidden="true"
            >
              <svg viewBox="0 0 16 16" width="16" height="16">
                <path
                  d="M3.2 8.2l3.1 3.1 6.5-6.6"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
          </div>
          <div v-if="!visibleUsers.length" class="pk-empty">暂无人员</div>
        </div>
      </div>
    </div>
  </n-popover>
</template>
