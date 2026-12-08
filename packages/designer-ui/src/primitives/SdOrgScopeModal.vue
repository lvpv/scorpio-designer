<script setup lang="ts">
/**
 * 选人范围 / 部门范围 · 对标氚云 org-modal
 * Tabs：部门 | 角色 | 部门控件 | 其他参数（部门控件模式无「角色」）
 */
import { computed, inject, ref, watch } from 'vue'
import SdIcon from '../icons/SdIcon.vue'
import SdCheckbox from './SdCheckbox.vue'
import SdOrgTreeList from './SdOrgTreeList.vue'
import { fieldAdaptersKey } from '../fieldAdapters'
import {
  flattenOrgTree,
  orgDeptsOnly,
  type OrgEntity,
} from '../orgCatalog'
import {
  ORG_SCOPE_PRESET_CURRENT_DEPT,
  type OrgScopeItem,
} from '../orgScope'

defineOptions({ name: 'SdOrgScopeModal' })

const props = withDefaults(
  defineProps<{
    open: boolean
    /** user → 选人范围；dept → 部门范围 */
    mode?: 'user' | 'dept'
    modelValue?: OrgScopeItem[]
    includeChildren?: boolean
    /** 表单内可关联的部门控件 { id: code, name: label } */
    deptFields?: Array<{ id: string; name: string }>
    title?: string
  }>(),
  {
    mode: 'user',
    modelValue: () => [],
    includeChildren: true,
    deptFields: () => [],
    title: '',
  },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
  confirm: [items: OrgScopeItem[], includeChildren: boolean]
}>()

const adapters = inject(fieldAdaptersKey, null)

type TabKey = 'dept' | 'role' | 'field' | 'other'

const draft = ref<OrgScopeItem[]>([])
const draftInclude = ref(true)
const tab = ref<TabKey>('dept')
const query = ref('')
const tree = ref<OrgEntity[]>([])
const expanded = ref<Record<string, boolean>>({})
const themeAttr = ref<'light' | 'dark'>('light')

const titleText = computed(
  () =>
    props.title ||
    (props.mode === 'user' ? '选人范围' : '部门范围'),
)

const tabs = computed(() => {
  if (props.mode === 'dept') {
    return [
      { key: 'dept' as const, label: '部门' },
      { key: 'field' as const, label: '部门控件' },
      { key: 'other' as const, label: '其他参数' },
    ]
  }
  return [
    { key: 'dept' as const, label: '部门' },
    { key: 'role' as const, label: '角色' },
    { key: 'field' as const, label: '部门控件' },
    { key: 'other' as const, label: '其他参数' },
  ]
})

const deptRoots = computed(() => {
  let list = orgDeptsOnly(tree.value)
  const q = query.value.trim().toLowerCase()
  if (!q) return list
  const flat = flattenOrgTree(list).filter((d) =>
    d.name.toLowerCase().includes(q),
  )
  return flat.map((d) => ({ ...d, children: undefined }))
})

const fieldOptions = computed(() => {
  const q = query.value.trim().toLowerCase()
  return (props.deptFields || []).filter(
    (f) => !q || f.name.toLowerCase().includes(q) || f.id.toLowerCase().includes(q),
  )
})

const otherOptions = computed(() => [ORG_SCOPE_PRESET_CURRENT_DEPT])

const selectedIds = computed(() => draft.value.map((x) => x.id))

function syncTheme() {
  if (typeof document === 'undefined') return
  themeAttr.value =
    document.documentElement.dataset.sdTheme === 'dark' ? 'dark' : 'light'
}

async function loadTree() {
  const data = (await adapters?.listOrgs?.()) || []
  tree.value = data
  const exp: Record<string, boolean> = {}
  for (const n of orgDeptsOnly(data)) {
    exp[n.id] = true
  }
  for (const n of flattenOrgTree(orgDeptsOnly(data))) {
    if (exp[n.id] == null) exp[n.id] = false
  }
  expanded.value = exp
}

watch(
  () => props.open,
  (o) => {
    if (typeof document === 'undefined') return
    if (o) {
      syncTheme()
      document.body.style.overflow = 'hidden'
      draft.value = (props.modelValue || []).map((x) => ({ ...x }))
      draftInclude.value = props.includeChildren !== false
      tab.value = 'dept'
      query.value = ''
      void loadTree()
    } else {
      document.body.style.overflow = ''
    }
  },
)

function close() {
  emit('update:open', false)
}

function confirm() {
  emit(
    'confirm',
    draft.value.map((x) => ({ ...x })),
    draftInclude.value,
  )
  close()
}

function isPicked(id: string) {
  return selectedIds.value.includes(id)
}

function setItem(item: OrgScopeItem, on: boolean) {
  if (on) {
    if (!isPicked(item.id)) draft.value = [...draft.value, { ...item }]
  } else if (isPicked(item.id)) {
    draft.value = draft.value.filter((x) => x.id !== item.id)
  }
}

function toggleItem(item: OrgScopeItem) {
  setItem(item, !isPicked(item.id))
}

function removeItem(id: string) {
  draft.value = draft.value.filter((x) => x.id !== id)
}

function toggleExpand(id: string) {
  expanded.value = { ...expanded.value, [id]: !expanded.value[id] }
}

function onDeptCheck(id: string) {
  const n = flattenOrgTree(tree.value).find((x) => x.id === id)
  if (!n) return
  toggleItem({ id: n.id, name: n.name, kind: 'dept' })
}

function toggleFieldAll(on: boolean) {
  const opts = fieldOptions.value
  if (on) {
    const map = new Map(draft.value.map((x) => [x.id, x]))
    for (const f of opts) {
      map.set(f.id, { id: f.id, name: f.name, kind: 'field' })
    }
    draft.value = [...map.values()]
  } else {
    const drop = new Set(opts.map((f) => f.id))
    draft.value = draft.value.filter((x) => !drop.has(x.id))
  }
}

const allFieldsSelected = computed(() => {
  const opts = fieldOptions.value
  if (!opts.length) return false
  return opts.every((f) => isPicked(f.id))
})

const searchPlaceholder = computed(() => {
  if (tab.value === 'dept') return '搜索部门'
  if (tab.value === 'role') return '搜索角色'
  if (tab.value === 'field') return '搜索部门控件'
  return '搜索'
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="sd-org-scope-modal"
      role="dialog"
      aria-modal="true"
      :aria-label="titleText"
      :data-sd-theme="themeAttr"
      @keydown.esc.prevent="close"
    >
      <div class="sd-org-scope-modal__mask" @click="close" />
      <div class="sd-org-scope-modal__card">
        <button
          type="button"
          class="sd-org-scope-modal__x"
          aria-label="关闭"
          @click="close"
        >
          <SdIcon name="close" :size="16" />
        </button>
        <header class="sd-org-scope-modal__header">
          <h2 class="sd-org-scope-modal__title">{{ titleText }}</h2>
        </header>

        <div class="sd-org-scope-modal__content">
          <div class="sd-org-scope-modal__picked">
            <template v-if="draft.length">
              <span
                v-for="it in draft"
                :key="`${it.kind}:${it.id}`"
                class="sd-org-scope-modal__chip"
              >
                <span class="sd-org-scope-modal__chip-icon" aria-hidden="true">{{
                  it.name.slice(0, 1)
                }}</span>
                <span class="sd-org-scope-modal__chip-text" :title="it.name">{{
                  it.name
                }}</span>
                <button
                  type="button"
                  class="sd-org-scope-modal__chip-x"
                  aria-label="移除"
                  @click="removeItem(it.id)"
                >
                  <SdIcon name="close" :size="10" />
                </button>
              </span>
            </template>
            <span v-else class="sd-org-scope-modal__picked-ph"
              >请从下方选择内容</span
            >
          </div>

          <div class="sd-org-scope-modal__tabs">
            <button
              v-for="t in tabs"
              :key="t.key"
              type="button"
              class="sd-org-scope-modal__tab"
              :class="{ 'is-active': tab === t.key }"
              @click="
                tab = t.key;
                query = '';
              "
            >
              {{ t.label }}
            </button>
          </div>

          <div class="sd-org-scope-modal__main">
            <div v-if="tab !== 'other'" class="sd-org-scope-modal__search">
              <div class="sd-org-scope-modal__search-inner">
                <input
                  class="sd-org-scope-modal__search-input"
                  type="text"
                  :placeholder="searchPlaceholder"
                  :value="query"
                  @input="query = ($event.target as HTMLInputElement).value"
                />
              </div>
            </div>

            <div
              class="sd-org-scope-modal__body"
              :class="{ 'is-no-search': tab === 'other' }"
            >
              <div v-if="tab === 'dept'" class="sd-org-scope-modal__tree">
                <SdOrgTreeList
                  :nodes="deptRoots"
                  :expanded="expanded"
                  :selected-ids="selectedIds"
                  checkable
                  @toggle="toggleExpand"
                  @check="onDeptCheck"
                />
                <p v-if="!deptRoots.length" class="sd-org-scope-modal__empty">
                  暂无部门
                </p>
              </div>

              <div v-else-if="tab === 'role'" class="sd-org-scope-modal__list">
                <p class="sd-org-scope-modal__empty">暂无角色数据</p>
              </div>

              <div v-else-if="tab === 'field'" class="sd-org-scope-modal__list">
                <label
                  v-if="fieldOptions.length"
                  class="sd-org-scope-modal__row"
                >
                  <SdCheckbox
                    :model-value="allFieldsSelected"
                    @update:model-value="toggleFieldAll(Boolean($event))"
                  />
                  <span>全选</span>
                </label>
                <label
                  v-for="f in fieldOptions"
                  :key="f.id"
                  class="sd-org-scope-modal__row"
                >
                  <SdCheckbox
                    :model-value="isPicked(f.id)"
                    @update:model-value="
                      setItem(
                        { id: f.id, name: f.name, kind: 'field' },
                        Boolean($event),
                      )
                    "
                  />
                  <span>{{ f.name }}</span>
                </label>
                <p v-if="!fieldOptions.length" class="sd-org-scope-modal__empty">
                  暂无部门控件，请先在表单中添加部门单选/多选
                </p>
              </div>

              <div v-else class="sd-org-scope-modal__list">
                <label
                  v-for="o in otherOptions"
                  :key="o.id"
                  class="sd-org-scope-modal__row"
                >
                  <SdCheckbox
                    :model-value="isPicked(o.id)"
                    @update:model-value="setItem({ ...o }, Boolean($event))"
                  />
                  <span>{{ o.name }}</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <footer class="sd-org-scope-modal__footer is-with-include">
          <label class="sd-org-scope-modal__include">
            <SdCheckbox
              :model-value="draftInclude"
              @update:model-value="draftInclude = Boolean($event)"
            />
            <span>包含下级</span>
            <span
              class="sd-org-scope-modal__include-tip"
              title="开启后，范围包含所选部门的全部下级部门及人员"
              >ⓘ</span
            >
          </label>
          <div class="sd-org-scope-modal__actions">
            <button
              type="button"
              class="sd-org-scope-modal__btn"
              @click="close"
            >
              取消
            </button>
            <button
              type="button"
              class="sd-org-scope-modal__btn is-primary"
              @click="confirm"
            >
              确定
            </button>
          </div>
        </footer>
      </div>
    </div>
  </Teleport>
</template>
