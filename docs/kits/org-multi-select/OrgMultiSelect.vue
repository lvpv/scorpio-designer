<script setup lang="ts">
/**
 * 人员 / 部门选择器（运行态下拉）。
 * 人员：搜索 + 人员|我的部门 + 左树右人，多选带全选。
 * 部门：搜索 + 部门|我的部门 + 全宽树，多选勾选。
 * 数据由 tree 或 load 传入，不使用设计器 fieldAdapters。
 */
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import OrgCheck from './OrgCheck.vue'
import OrgTree from './OrgTree.vue'
import {
  buildOrgLookup,
  collectOrgSubtreeIds,
  filterUsersByOrgScope,
  flattenOrgTree,
  normalizeOrgSelection,
  orgAvatarLetter,
  orgDeptsOnly,
  orgSelectionModel,
  orgUsersFlat,
  scopeOrgTreeByConfig,
  type OrgEntity,
  type OrgEntityKind,
  type OrgSelectValue,
} from './orgModel'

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
    /** null/不传 = 不限制；空数组或含哨兵 = 无可选 */
    scopeIds?: string[] | null
    scopeIncludeChildren?: boolean
    /** entity：回写 {id,name,kind}；id：只回写 id */
    valueAs?: 'entity' | 'id'
    /** 组织树。人员模式需同时含 kind=dept 与 kind=user */
    tree?: OrgEntity[] | null
    /** 未传 tree 时打开面板调用 */
    load?: () => Promise<OrgEntity[] | null | undefined>
    /** 「我的部门」页签用的当前用户部门 id */
    currentOrgId?: string
    /** 不传则读 html[data-sd-theme] */
    theme?: 'light' | 'dark'
    label?: string
    required?: boolean
  }>(),
  {
    modelValue: null,
    mode: 'user',
    multiple: true,
    placeholder: '请选择',
    clearable: true,
    disabled: false,
    readonly: false,
    size: 'md',
    scopeIds: null,
    scopeIncludeChildren: true,
    valueAs: 'entity',
    tree: null,
    currentOrgId: '',
    required: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: OrgSelectValue]
  change: [value: OrgSelectValue]
  pick: [entities: OrgEntity[]]
}>()

const open = ref(false)
const query = ref('')
const tab = ref<'all' | 'mine'>('all')
const loadedTree = ref<OrgEntity[]>([])
const activeDeptId = ref<string | null>(null)
const expanded = ref<Record<string, boolean>>({})
const rootRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const panelPos = ref({ top: 0, left: 0 })
const themeLive = ref<'light' | 'dark'>('light')
const selectedCache = ref<Map<string, OrgEntity>>(new Map())
const localSelected = ref<OrgEntity[]>([])

const locked = computed(() => props.disabled || props.readonly)

const themeAttr = computed<'light' | 'dark'>(() => {
  if (props.theme === 'dark' || props.theme === 'light') return props.theme
  return themeLive.value
})

const sourceTree = computed(() => {
  if (props.tree?.length) return props.tree
  return loadedTree.value
})

const lookup = computed(() => buildOrgLookup(sourceTree.value))

function readDocTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.dataset.sdTheme === 'dark' ? 'dark' : 'light'
}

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
  return normalizeOrgSelection(raw, props.multiple, lookup.value).map(enrichEntity)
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
  if (tab.value === 'mine' && props.currentOrgId) {
    const ids = new Set(collectOrgSubtreeIds(deptTree.value, props.currentOrgId))
    list = list.filter((d) => ids.has(d.id))
  }
  const q = query.value.trim().toLowerCase()
  if (q) list = list.filter((d) => d.name.toLowerCase().includes(q))
  return list
})

const visibleUsers = computed(() => {
  let list = allUsers.value
  if (activeDeptId.value) {
    const deptId = activeDeptId.value
    list = list.filter((u) => u.parentId === deptId)
  } else if (tab.value === 'mine' && props.currentOrgId) {
    list = list.filter((u) => u.parentId === props.currentOrgId)
  }
  const q = query.value.trim().toLowerCase()
  if (q) list = list.filter((u) => u.name.toLowerCase().includes(q))
  return list
})

const allVisibleSelected = computed(() => {
  if (!props.multiple || !visibleUsers.value.length) return false
  return visibleUsers.value.every((u) => selectedIds.value.includes(u.id))
})

const panelWidth = 450

function findDeptChildren(parentId: string | null): OrgEntity[] {
  if (parentId == null) {
    if (tab.value === 'mine' && props.currentOrgId) {
      const hit = flattenOrgTree(deptTree.value).find(
        (n) => n.id === props.currentOrgId,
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
    loadedTree.value = props.tree
  } else if (props.load) {
    loadedTree.value = (await props.load()) || []
  }
  syncExpanded()
  if (props.mode === 'user') {
    activeDeptId.value =
      tab.value === 'mine' && props.currentOrgId
        ? props.currentOrgId
        : deptTree.value[0]?.id || null
  }
}

function syncExpanded() {
  const exp: Record<string, boolean> = { ...expanded.value }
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
  const left = Math.min(Math.max(8, r.left), window.innerWidth - panelWidth - 8)
  const top = Math.min(r.bottom + 4, window.innerHeight - 470)
  panelPos.value = { top: Math.max(8, top), left }
}

function emitValue(entities: OrgEntity[]) {
  const copy = entities.map((e) => ({ ...e }))
  rememberEntities(copy)
  localSelected.value = copy.map(enrichEntity)
  let next: OrgSelectValue
  if (props.valueAs === 'id') {
    next = props.multiple ? copy.map((e) => e.id) : (copy[0]?.id ?? null)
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
    themeLive.value = readDocTheme()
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
  themeLive.value = readDocTheme()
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

watch(
  () => props.tree,
  (t) => {
    if (t?.length) loadedTree.value = t
  },
  { deep: true },
)

function setTab(next: 'all' | 'mine') {
  if (tab.value === next) return
  tab.value = next
  activeDeptId.value =
    next === 'mine' && props.currentOrgId
      ? props.currentOrgId
      : deptTree.value[0]?.id || null
  query.value = ''
  syncExpanded()
}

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

/** 字母头像固定 #107fff，不随主题主色变 */
function avatarColor(): string {
  return '#107fff'
}
</script>

<template>
  <div class="sd-org-field" :data-sd-theme="themeAttr">
    <div v-if="label" class="sd-org-field__label">
      <span v-if="required" class="sd-org-field__required">*</span>
      <span class="sd-org-field__main">{{ label }}</span>
    </div>
    <div
      ref="rootRef"
      class="sd-org-select"
      :data-sd-theme="themeAttr"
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
          localSelected.length
            ? localSelected.map((e) => e.name).join('、')
            : placeholder
        "
        @click="toggleOpen"
      >
        <div class="sd-org-select__body">
          <template v-if="localSelected.length">
            <span
              v-for="e in localSelected"
              :key="e.id"
              class="sd-org-chip"
              :class="e.kind === 'dept' ? 'is-dept' : 'is-user'"
            >
              <span
                v-if="e.kind !== 'dept'"
                class="sd-org-avatar is-sm"
                aria-hidden="true"
                :style="{ background: avatarColor() }"
                >{{ orgAvatarLetter(e.name) }}</span
              >
              <span v-else class="sd-org-dept-ico is-sm" aria-hidden="true">
                <svg
                  class="sd-org-ico"
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="M3 9h18" />
                  <path d="M9 21V9" />
                </svg>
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
                <svg
                  class="sd-org-ico"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </span>
          </template>
          <span v-else class="sd-org-select__ph">{{ placeholder }}</span>
        </div>
        <span v-if="!localSelected.length" class="sd-org-select__suffix">
          <svg
            class="sd-org-ico"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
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
              <OrgTree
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
                <OrgCheck :model-value="allVisibleSelected" />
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
                    <OrgCheck :model-value="isSelected(u.id)" />
                  </span>
                  <span
                    class="sd-org-avatar is-lg"
                    aria-hidden="true"
                    :style="{ background: avatarColor() }"
                    >{{ orgAvatarLetter(u.name) }}</span
                  >
                  <span class="sd-org-panel__person-name" :title="u.name">{{
                    u.name
                  }}</span>
                </span>
              </button>
              <p v-if="!visibleUsers.length" class="sd-org-panel__empty">暂无人员</p>
            </div>

            <div v-else class="sd-org-panel__tree sd-org-panel__tree--full">
              <OrgTree
                :nodes="visibleDeptRoots"
                :expanded="expanded"
                :active-id="multiple ? null : selectedIds[0] || null"
                :selected-ids="selectedIds"
                :checkable="multiple"
                :show-tick="false"
                :solid-active="!multiple"
                @toggle="toggleExpand"
                @select="onDeptSelect"
                @check="onDeptSelect"
              />
              <p v-if="!visibleDeptRoots.length" class="sd-org-panel__empty">
                暂无部门
              </p>
            </div>
          </div>
        </div>
      </Teleport>
    </div>
  </div>
</template>

<style src="./org-picker.css"></style>
