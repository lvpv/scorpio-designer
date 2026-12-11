<script setup lang="ts">
/**
 * 人员 / 部门选择原语 · 对标氚云下拉面板
 * - 触发器：芯片 + 占位 + 下拉箭头
 * - 人员：搜索 / 人员|我的部门 Tab / 左树右人；单选蓝勾、多选勾选+全选
 * - 部门：搜索 / 部门|我的部门 Tab / 全宽树；单选点击、多选勾选
 */
import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import SdIcon from '../icons/SdIcon.vue'
import SdCheckbox from './SdCheckbox.vue'
import SdOrgTreeList from './SdOrgTreeList.vue'
import { fieldAdaptersKey } from '../fieldAdapters'
import {
  buildOrgLookup,
  buildOrgTree,
  collectOrgSubtreeIds,
  flattenOrgTree,
  normalizeOrgSelection,
  orgAvatarLetter,
  orgDeptsOnly,
  orgSelectionModel,
  orgUsersFlat,
  type OrgEntity,
  type OrgEntityKind,
  type OrgSelectValue,
} from '../orgCatalog'
import {
  filterUsersByOrgScope,
  scopeOrgTreeByConfig,
} from '../orgScope'

const props = withDefaults(
  defineProps<{
    modelValue?: OrgSelectValue
    mode?: OrgEntityKind
    multiple?: boolean
    placeholder?: string
    clearable?: boolean
    disabled?: boolean
    readonly?: boolean
    size?: 'sm' | 'md'
    scopeIds?: string[] | null
    /** 范围含部门时是否包含下级，默认 true */
    scopeIncludeChildren?: boolean
    valueAs?: 'entity' | 'id'
    tree?: OrgEntity[] | null
  }>(),
  {
    modelValue: null,
    mode: 'user',
    multiple: false,
    placeholder: '请选择',
    clearable: true,
    disabled: false,
    readonly: false,
    size: 'md',
    scopeIds: null,
    scopeIncludeChildren: true,
    valueAs: 'entity',
    tree: null,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: OrgSelectValue]
  change: [value: OrgSelectValue]
  pick: [entities: OrgEntity[]]
}>()

const adapters = inject(fieldAdaptersKey, null)

const open = ref(false)
const query = ref('')
const tab = ref<'all' | 'mine'>('all')
const loadedTree = ref<OrgEntity[]>([])
const activeDeptId = ref<string | null>(null)
const expanded = ref<Record<string, boolean>>({})
const myOrgId = ref('')
const rootRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const panelPos = ref({ top: 0, left: 0 })
const themeAttr = ref<'light' | 'dark'>('light')
const selectedCache = ref<Map<string, OrgEntity>>(new Map())
/**
 * 本地选中草稿：emit 后立刻驱动面板/芯片渲染。
 * 避免「父级已写入 modelValue 但子树未重渲染」时勾选与芯片不刷新。
 * （selected 曾依赖 selectedCache，watch 再写回 cache，形成环，易漏更。）
 */
const localSelected = ref<OrgEntity[]>([])

const locked = computed(() => props.disabled || props.readonly)

const sourceTree = computed(() => {
  if (props.tree?.length) return props.tree
  return loadedTree.value
})

const lookup = computed(() => buildOrgLookup(sourceTree.value, props.mode))

function enrichEntity(e: OrgEntity): OrgEntity {
  const cached = selectedCache.value.get(e.id)
  const hit = lookup.value.get(e.id)
  const next: OrgEntity = {
    id: e.id,
    name: hit?.name || cached?.name || e.name,
    kind: hit?.kind || cached?.kind || e.kind || props.mode,
  }
  const avatar = hit?.avatar || cached?.avatar || e.avatar
  const deptName = hit?.deptName || cached?.deptName || e.deptName
  const parentId = hit?.parentId ?? cached?.parentId ?? e.parentId
  if (avatar) next.avatar = avatar
  if (deptName) next.deptName = deptName
  if (parentId != null) next.parentId = parentId
  return next
}

function resolveFromModel(raw: unknown): OrgEntity[] {
  return normalizeOrgSelection(raw, props.multiple, lookup.value).map(
    enrichEntity,
  )
}

function rememberEntities(list: OrgEntity[]) {
  const next = new Map(selectedCache.value)
  const keep = new Set(list.map((e) => e.id))
  for (const e of list) next.set(e.id, { ...e })
  for (const id of [...next.keys()]) {
    if (!keep.has(id)) next.delete(id)
  }
  selectedCache.value = next
}

const selected = computed((): OrgEntity[] => localSelected.value)

const selectedIds = computed(() => localSelected.value.map((e) => e.id))

watch(
  () => props.modelValue,
  (v) => {
    const list = resolveFromModel(v)
    rememberEntities(list)
    localSelected.value = list
  },
  { immediate: true, deep: true },
)

const scopedTree = computed(() =>
  scopeOrgTreeByConfig(
    sourceTree.value,
    props.scopeIds,
    props.scopeIncludeChildren !== false,
  ),
)

const deptTree = computed(() => orgDeptsOnly(scopedTree.value))

const allUsers = computed(() =>
  filterUsersByOrgScope(
    orgUsersFlat(sourceTree.value),
    sourceTree.value,
    props.scopeIds,
    props.scopeIncludeChildren !== false,
  ),
)

const visibleDepts = computed(() => {
  let list = flattenOrgTree(deptTree.value)
  if (tab.value === 'mine' && myOrgId.value) {
    const ids = new Set(collectOrgSubtreeIds(deptTree.value, myOrgId.value))
    list = list.filter((d) => ids.has(d.id))
  }
  const q = query.value.trim().toLowerCase()
  if (q) list = list.filter((d) => d.name.toLowerCase().includes(q))
  return list
})

const visibleUsers = computed(() => {
  let list = allUsers.value
  // 氚云：右侧只列当前选中部门的直属人员（不含子部门）
  if (activeDeptId.value) {
    const deptId = activeDeptId.value
    list = list.filter((u) => u.parentId === deptId)
  } else if (tab.value === 'mine' && myOrgId.value) {
    list = list.filter((u) => u.parentId === myOrgId.value)
  }
  const q = query.value.trim().toLowerCase()
  if (q) list = list.filter((u) => u.name.toLowerCase().includes(q))
  return list
})

const allVisibleSelected = computed(() => {
  if (!props.multiple || !visibleUsers.value.length) return false
  return visibleUsers.value.every((u) => selectedIds.value.includes(u.id))
})

/** 氚云实测：人员/部门下拉同为 450 */
const panelWidth = computed(() => 450)

function findDeptChildren(parentId: string | null): OrgEntity[] {
  if (parentId == null) {
    if (tab.value === 'mine' && myOrgId.value) {
      const hit = flattenOrgTree(deptTree.value).find(
        (n) => n.id === myOrgId.value,
      )
      return hit ? [{ ...hit }] : []
    }
    return deptTree.value
  }
  const walk = (nodes: OrgEntity[]): OrgEntity[] => {
    for (const n of nodes) {
      if (n.id === parentId) {
        return (n.children || []).filter((c) => c.kind === 'dept')
      }
      if (n.children?.length) {
        const hit = walk(n.children)
        if (hit.length) return hit
      }
    }
    return []
  }
  return walk(deptTree.value)
}

const visibleDeptRoots = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (props.mode === 'dept' && q) {
    return visibleDepts.value.map((d) => ({ ...d, children: undefined }))
  }
  return findDeptChildren(null)
})

async function bootstrap() {
  if (props.tree?.length) {
    loadedTree.value = buildOrgTree(props.tree)
  } else {
    const load = props.mode === 'user' ? adapters?.listUsers : adapters?.listOrgs
    const data = (await load?.()) || []
    // 宿主可能回扁平 parentId；统一成嵌套 children 以显示层级
    loadedTree.value = buildOrgTree(data)
  }
  const ctx = await adapters?.getCurrentUserContext?.()
  myOrgId.value = ctx?.orgId || ''
  syncExpanded()
  if (props.mode === 'user') {
    activeDeptId.value =
      tab.value === 'mine' && myOrgId.value
        ? myOrgId.value
        : deptTree.value[0]?.id || null
  }
}

function syncExpanded() {
  const exp: Record<string, boolean> = { ...expanded.value }
  // 氚云默认：仅展开根节点，子级收起（右三角）
  for (const n of deptTree.value) {
    if (exp[n.id] == null) exp[n.id] = true
  }
  for (const n of flattenOrgTree(deptTree.value)) {
    if (exp[n.id] == null) exp[n.id] = false
  }
  expanded.value = exp
}

function placePanel() {
  const el = rootRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const width = panelWidth.value
  const left = Math.min(
    Math.max(8, r.left),
    window.innerWidth - width - 8,
  )
  const top = Math.min(r.bottom + 4, window.innerHeight - 470)
  panelPos.value = { top: Math.max(8, top), left }
}

function emitValue(entities: OrgEntity[]) {
  const copy = entities.map((e) => ({ ...e }))
  rememberEntities(copy)
  localSelected.value = copy.map(enrichEntity)
  let next: OrgSelectValue
  if (props.valueAs === 'id') {
    next = props.multiple
      ? copy.map((e) => e.id)
      : copy[0]?.id ?? null
  } else {
    next = orgSelectionModel(copy, props.multiple)
  }
  emit('update:modelValue', next)
  emit('change', next)
  emit('pick', copy)
}

function toggleOpen() {
  if (locked.value) return
  open.value = !open.value
  if (open.value) {
    themeAttr.value =
      typeof document !== 'undefined' &&
      document.documentElement.dataset.sdTheme === 'dark'
        ? 'dark'
        : 'light'
    query.value = ''
    tab.value = 'all'
    void bootstrap().then(() => nextTick(placePanel))
  }
}

function close() {
  open.value = false
}

function onDocPointer(e: MouseEvent) {
  if (!open.value) return
  const t = e.target as Node
  if (rootRef.value?.contains(t) || panelRef.value?.contains(t)) return
  close()
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) close()
}

onMounted(() => {
  document.addEventListener('mousedown', onDocPointer, true)
  document.addEventListener('keydown', onKey)
  void bootstrap()
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocPointer, true)
  document.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', placePanel)
  window.removeEventListener('scroll', placePanel, true)
})

watch(open, (v) => {
  if (v) {
    nextTick(placePanel)
    window.addEventListener('resize', placePanel)
    window.addEventListener('scroll', placePanel, true)
  } else {
    window.removeEventListener('resize', placePanel)
    window.removeEventListener('scroll', placePanel, true)
  }
})

function setTab(next: 'all' | 'mine') {
  if (tab.value === next) return
  tab.value = next
  activeDeptId.value =
    next === 'mine' && myOrgId.value
      ? myOrgId.value
      : deptTree.value[0]?.id || null
  query.value = ''
  syncExpanded()
}

watch(tab, () => {
  activeDeptId.value =
    tab.value === 'mine' && myOrgId.value
      ? myOrgId.value
      : deptTree.value[0]?.id || null
  syncExpanded()
})

function isSelected(id: string) {
  return selectedIds.value.includes(id)
}

function toggleEntity(item: OrgEntity) {
  if (locked.value) return
  if (!props.multiple) {
    emitValue([{ ...item }])
    close()
    return
  }
  if (isSelected(item.id)) {
    emitValue(localSelected.value.filter((e) => e.id !== item.id))
  } else {
    emitValue([...localSelected.value, { ...item }])
  }
}

function toggleSelectAll() {
  if (!props.multiple || locked.value || props.mode !== 'user') return
  if (allVisibleSelected.value) {
    const drop = new Set(visibleUsers.value.map((u) => u.id))
    emitValue(localSelected.value.filter((e) => !drop.has(e.id)))
  } else {
    const map = new Map(localSelected.value.map((e) => [e.id, e]))
    for (const u of visibleUsers.value) map.set(u.id, { ...u })
    emitValue([...map.values()])
  }
}

function removeTag(id: string, e?: Event) {
  e?.preventDefault()
  e?.stopPropagation()
  if (locked.value || !props.clearable) return
  if (!props.multiple) {
    emitValue([])
    return
  }
  emitValue(localSelected.value.filter((x) => x.id !== id))
}

function toggleExpand(id: string) {
  expanded.value = { ...expanded.value, [id]: !expanded.value[id] }
}

function selectDeptFilter(id: string) {
  activeDeptId.value = id
}

function onDeptSelect(id: string) {
  const n = lookup.value.get(id)
  if (n) toggleEntity({ ...n, kind: 'dept' })
}

function onDeptCheck(id: string) {
  const n = lookup.value.get(id)
  if (n) toggleEntity({ ...n, kind: 'dept' })
}

/** 氚云字母头像统一主色 #107fff（有照片时用 img，字母块不散色） */
function avatarColor(_id: string): string {
  return '#107fff'
}
</script>

<template>
  <div
    ref="rootRef"
    class="sd-org-select"
    :class="[
      `sd-org-select--${size}`,
      {
        'is-open': open,
        'is-disabled': disabled,
        'is-readonly': readonly && !disabled,
      },
    ]"
  >
    <button
      type="button"
      class="sd-org-select__trigger"
      :disabled="locked"
      :aria-label="
        selected.length
          ? selected.map((e) => e.name).join('、')
          : placeholder
      "
      @click="toggleOpen"
    >
      <div class="sd-org-select__body">
        <template v-if="selected.length">
          <span
            v-for="e in selected"
            :key="e.id"
            class="sd-org-chip"
            :class="e.kind === 'dept' ? 'is-dept' : 'is-user'"
          >
            <span
              v-if="e.kind !== 'dept'"
              class="sd-org-avatar is-sm"
              aria-hidden="true"
              :style="{ background: avatarColor(e.id) }"
              >{{ orgAvatarLetter(e.name) }}</span
            >
            <span v-else class="sd-org-dept-ico is-sm" aria-hidden="true">
              <SdIcon name="layout" :size="11" />
            </span>
            <span class="sd-org-chip__text" :title="e.name">{{ e.name }}</span>
            <button
              v-if="!locked && clearable"
              type="button"
              class="sd-org-chip__x"
              tabindex="-1"
              aria-label="移除"
              @click="removeTag(e.id, $event)"
            >
              <SdIcon name="close" :size="12" />
            </button>
          </span>
        </template>
        <span v-else class="sd-org-select__ph">{{ placeholder }}</span>
      </div>
      <span v-if="!selected.length" class="sd-org-select__suffix">
        <SdIcon name="chevronDown" :size="14" />
      </span>
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="panelRef"
        class="sd-org-panel"
        :class="{ 'sd-org-panel--dept': mode === 'dept' }"
        :data-sd-theme="themeAttr"
        :style="{
          top: `${panelPos.top}px`,
          left: `${panelPos.left}px`,
          width: `${panelWidth}px`,
        }"
        @mousedown.stop
      >
        <div class="sd-org-panel__search">
          <div class="sd-org-panel__search-inner">
            <input
              class="sd-org-panel__search-input"
              type="text"
              maxlength="200"
              autocomplete="off"
              :placeholder="mode === 'user' ? '搜索人员' : '搜索部门'"
              :value="query"
              @input="query = ($event.target as HTMLInputElement).value"
            />
          </div>
        </div>
        <div class="sd-org-panel__tabs">
          <button
            type="button"
            class="sd-org-panel__tab"
            :class="{ 'is-active': tab === 'all' }"
            @click.stop="setTab('all')"
          >
            {{ mode === 'user' ? '人员' : '部门' }}
          </button>
          <button
            type="button"
            class="sd-org-panel__tab"
            :class="{ 'is-active': tab === 'mine' }"
            @click.stop="setTab('mine')"
          >
            {{ mode === 'user' ? '我的部门(选人员)' : '我的部门(选部门)' }}
          </button>
        </div>

        <div class="sd-org-panel__body">
          <aside v-if="mode === 'user'" class="sd-org-panel__tree">
            <SdOrgTreeList
              :nodes="visibleDeptRoots"
              :expanded="expanded"
              :active-id="activeDeptId"
              @toggle="toggleExpand"
              @select="selectDeptFilter"
            />
          </aside>

          <div v-if="mode === 'user'" class="sd-org-panel__list">
            <div
              v-if="multiple"
              class="sd-org-panel__select-all"
              @click="toggleSelectAll"
            >
              <SdCheckbox
                :model-value="allVisibleSelected"
                @click.stop
                @update:model-value="toggleSelectAll"
              />
              <span>全选</span>
            </div>
            <button
              v-for="u in visibleUsers"
              :key="u.id"
              type="button"
              class="sd-org-panel__person"
              :class="{
                'is-multi': multiple,
                'is-checked': multiple && isSelected(u.id),
                'is-picked': !multiple && isSelected(u.id),
              }"
              :aria-label="u.name"
              @click="toggleEntity(u)"
            >
              <span class="sd-org-panel__person-main">
                <span
                  v-if="multiple"
                  class="sd-org-panel__check"
                  @click.stop="toggleEntity(u)"
                >
                  <SdCheckbox :model-value="isSelected(u.id)" />
                </span>
                <span
                  class="sd-org-avatar is-lg"
                  aria-hidden="true"
                  :style="{ background: avatarColor(u.id) }"
                  >{{ orgAvatarLetter(u.name) }}</span
                >
                <span class="sd-org-panel__person-name" :title="u.name">{{
                  u.name
                }}</span>
              </span>
              <span
                v-if="!multiple && isSelected(u.id)"
                class="sd-org-panel__tick"
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 1024 1024"
                  width="14"
                  height="14"
                  fill="#1890ff"
                >
                  <path
                    d="M878.599877 193.5872c17.069292-17.786092 45.323815-18.368985 63.109908-1.299692 17.786092 17.069292 18.368985 45.323815 1.299692 63.109907l-555.602708 578.953847c-17.762462 18.510769-47.434831 18.274462-64.901907-0.515939l-247.5008-266.2912c-16.785723-18.053908-15.753846-46.300554 2.304-63.082338 18.057846-16.781785 46.300554-15.749908 63.082338 2.307938l215.327508 231.668185L878.599877 193.5872z"
                  />
                </svg>
              </span>
            </button>
            <p v-if="!visibleUsers.length" class="sd-org-panel__empty">
              暂无人员
            </p>
          </div>

          <div v-else class="sd-org-panel__tree sd-org-panel__tree--full">
            <SdOrgTreeList
              :nodes="visibleDeptRoots"
              :expanded="expanded"
              :active-id="multiple ? null : selectedIds[0] || null"
              :selected-ids="selectedIds"
              :checkable="multiple"
              :show-tick="false"
              :solid-active="!multiple"
              @toggle="toggleExpand"
              @select="onDeptSelect"
              @check="onDeptCheck"
            />
            <p v-if="!visibleDeptRoots.length" class="sd-org-panel__empty">
              暂无部门
            </p>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
