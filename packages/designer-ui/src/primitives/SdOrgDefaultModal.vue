<script setup lang="ts">
/**
 * 人员/部门「默认值」弹窗 · 对标氚云 org-modal（默认值）
 * - 标题「默认值」；居中 640 宽
 * - Tabs：人员|动态参数（人员控件）/ 部门|动态参数（部门控件）
 * - 人员：左部门树 + 右人员列表；动态参数：当前用户
 * - 部门：部门树；动态参数：当前用户部门
 * - 动态参数写入 defaultValueMode=currentUser|currentDept（固定值壳下）
 */
import { computed, inject, ref, watch } from 'vue'
import SdIcon from '../icons/SdIcon.vue'
import SdCheckbox from './SdCheckbox.vue'
import SdOrgTreeList from './SdOrgTreeList.vue'
import { fieldAdaptersKey } from '../fieldAdapters'
import {
  buildOrgLookup,
  flattenOrgTree,
  normalizeOrgSelection,
  orgAvatarLetter,
  orgDeptsOnly,
  orgSelectionModel,
  orgUsersFlat,
  type OrgEntity,
  type OrgSelectValue,
} from '../orgCatalog'
import type { OrgDefaultConfirm } from '../orgScope'

defineOptions({ name: 'SdOrgDefaultModal' })

const props = withDefaults(
  defineProps<{
    open: boolean
    mode?: 'user' | 'dept'
    multiple?: boolean
    /** 当前 defaultValueMode */
    valueMode?: string
    modelValue?: OrgSelectValue
    title?: string
  }>(),
  {
    mode: 'user',
    multiple: false,
    valueMode: 'static',
    modelValue: null,
    title: '默认值',
  },
)

const emit = defineEmits<{
  'update:open': [value: boolean]
  confirm: [payload: OrgDefaultConfirm]
}>()

const adapters = inject(fieldAdaptersKey, null)

type TabKey = 'entity' | 'dynamic'

const tab = ref<TabKey>('entity')
const query = ref('')
const tree = ref<OrgEntity[]>([])
const expanded = ref<Record<string, boolean>>({})
const activeDeptId = ref<string | null>(null)
const draft = ref<OrgEntity[]>([])
const draftDynamic = ref<'none' | 'currentUser' | 'currentDept'>('none')
const themeAttr = ref<'light' | 'dark'>('light')

const isUser = computed(() => props.mode === 'user')

const tabs = computed(() => [
  { key: 'entity' as const, label: isUser.value ? '人员' : '部门' },
  { key: 'dynamic' as const, label: '动态参数' },
])

const dynamicOptions = computed(() =>
  isUser.value
    ? [{ key: 'currentUser' as const, label: '当前用户' }]
    : [{ key: 'currentDept' as const, label: '当前用户部门' }],
)

const lookup = computed(() => buildOrgLookup(tree.value))

const deptRoots = computed(() => {
  const list = orgDeptsOnly(tree.value)
  const q = query.value.trim().toLowerCase()
  /* 人员页搜索只过滤右侧人员；部门默认值才按关键字拍平过滤 */
  if (!q || isUser.value) return list
  const flat = flattenOrgTree(list).filter((d) =>
    d.name.toLowerCase().includes(q),
  )
  return flat.map((d) => ({ ...d, children: undefined }))
})

const visibleUsers = computed(() => {
  let list = orgUsersFlat(tree.value)
  if (activeDeptId.value) {
    list = list.filter((u) => u.parentId === activeDeptId.value)
  }
  const q = query.value.trim().toLowerCase()
  if (q) list = list.filter((u) => u.name.toLowerCase().includes(q))
  return list
})

const selectedIds = computed(() => draft.value.map((e) => e.id))

const pickedLabels = computed(() => {
  if (draftDynamic.value === 'currentUser') return ['当前用户']
  if (draftDynamic.value === 'currentDept') return ['当前用户部门']
  return draft.value.map((e) => e.name)
})

function syncTheme() {
  if (typeof document === 'undefined') return
  themeAttr.value =
    document.documentElement.dataset.sdTheme === 'dark' ? 'dark' : 'light'
}

async function loadTree() {
  const data = (await adapters?.listOrgs?.()) || []
  tree.value = data
  const depts = orgDeptsOnly(data)
  const exp: Record<string, boolean> = {}
  for (const n of depts) exp[n.id] = true
  for (const n of flattenOrgTree(depts)) {
    if (exp[n.id] == null) exp[n.id] = false
  }
  expanded.value = exp
  if (!activeDeptId.value && depts[0]) activeDeptId.value = depts[0].id
}

function resetDraftFromProps() {
  const vm = String(props.valueMode || 'static')
  if (vm === 'currentUser') {
    draftDynamic.value = 'currentUser'
    draft.value = []
    tab.value = 'dynamic'
    return
  }
  if (vm === 'currentDept') {
    draftDynamic.value = 'currentDept'
    draft.value = []
    tab.value = 'dynamic'
    return
  }
  draftDynamic.value = 'none'
  draft.value = normalizeOrgSelection(
    props.modelValue,
    props.multiple,
    lookup.value,
  )
  tab.value = 'entity'
}

watch(
  () => props.open,
  (o) => {
    if (typeof document === 'undefined') return
    if (o) {
      syncTheme()
      document.body.style.overflow = 'hidden'
      query.value = ''
      void loadTree().then(() => resetDraftFromProps())
    } else {
      document.body.style.overflow = ''
    }
  },
)

function close() {
  emit('update:open', false)
}

function confirm() {
  if (draftDynamic.value === 'currentUser') {
    emit('confirm', { mode: 'currentUser', value: null })
  } else if (draftDynamic.value === 'currentDept') {
    emit('confirm', { mode: 'currentDept', value: null })
  } else {
    emit('confirm', {
      mode: 'static',
      value: orgSelectionModel(draft.value, props.multiple),
    })
  }
  close()
}

function clearDynamic() {
  draftDynamic.value = 'none'
}

function pickDynamic(key: 'currentUser' | 'currentDept') {
  draftDynamic.value = key
  draft.value = []
}

function toggleExpand(id: string) {
  expanded.value = { ...expanded.value, [id]: !expanded.value[id] }
}

function onDeptActivate(id: string) {
  activeDeptId.value = id
  if (!isUser.value) {
    /* 部门默认值：点树选部门 */
    const n = flattenOrgTree(tree.value).find((x) => x.id === id)
    if (!n || n.kind === 'user') return
    clearDynamic()
    if (props.multiple) {
      const on = selectedIds.value.includes(id)
      draft.value = on
        ? draft.value.filter((e) => e.id !== id)
        : [...draft.value, { id: n.id, name: n.name, kind: 'dept' }]
    } else {
      draft.value = [{ id: n.id, name: n.name, kind: 'dept' }]
    }
  }
}

function onDeptCheck(id: string) {
  if (isUser.value) {
    activeDeptId.value = id
    return
  }
  onDeptActivate(id)
}

function isUserPicked(id: string) {
  return selectedIds.value.includes(id)
}

function pickUser(u: OrgEntity) {
  clearDynamic()
  if (props.multiple) {
    if (isUserPicked(u.id)) {
      draft.value = draft.value.filter((e) => e.id !== u.id)
    } else {
      draft.value = [...draft.value, { ...u }]
    }
  } else {
    draft.value = [{ ...u }]
  }
}

function removeAt(index: number) {
  if (draftDynamic.value !== 'none') {
    draftDynamic.value = 'none'
    return
  }
  draft.value = draft.value.filter((_, i) => i !== index)
}

const searchPlaceholder = computed(() => {
  if (tab.value === 'dynamic') return ''
  return isUser.value ? '搜索人员' : '搜索部门'
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="sd-org-default-modal"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      :data-sd-theme="themeAttr"
      @keydown.esc.prevent="close"
    >
      <div class="sd-org-default-modal__mask" @click="close" />
      <div class="sd-org-default-modal__card">
        <button
          type="button"
          class="sd-org-default-modal__x"
          aria-label="关闭"
          @click="close"
        >
          <SdIcon name="close" :size="16" />
        </button>
        <header class="sd-org-default-modal__header">
          <h2 class="sd-org-default-modal__title">{{ title }}</h2>
        </header>

        <div class="sd-org-default-modal__content">
          <div class="sd-org-default-modal__picked">
            <template v-if="pickedLabels.length">
              <span
                v-for="(label, idx) in pickedLabels"
                :key="`${label}-${idx}`"
                class="sd-org-default-modal__chip"
              >
                <span
                  class="sd-org-default-modal__chip-icon"
                  aria-hidden="true"
                  >{{ orgAvatarLetter(label) }}</span
                >
                <span
                  class="sd-org-default-modal__chip-text"
                  :title="label"
                  >{{ label }}</span
                >
                <button
                  type="button"
                  class="sd-org-default-modal__chip-x"
                  aria-label="移除"
                  @click="removeAt(idx)"
                >
                  <SdIcon name="close" :size="10" />
                </button>
              </span>
            </template>
            <span v-else class="sd-org-default-modal__picked-ph"
              >请从下方选择内容</span
            >
          </div>

          <div class="sd-org-default-modal__tabs">
            <button
              v-for="t in tabs"
              :key="t.key"
              type="button"
              class="sd-org-default-modal__tab"
              :class="{ 'is-active': tab === t.key }"
              @click="
                tab = t.key;
                query = '';
              "
            >
              {{ t.label }}
            </button>
          </div>

          <div class="sd-org-default-modal__main">
            <div v-if="tab === 'entity'" class="sd-org-default-modal__search">
              <div class="sd-org-default-modal__search-inner">
                <input
                  class="sd-org-default-modal__search-input"
                  type="text"
                  :placeholder="searchPlaceholder"
                  :value="query"
                  @input="query = ($event.target as HTMLInputElement).value"
                />
              </div>
            </div>

            <div
              class="sd-org-default-modal__body"
              :class="{ 'is-dynamic': tab === 'dynamic' }"
            >
              <template v-if="tab === 'entity' && isUser">
                <div class="sd-org-default-modal__split">
                  <div class="sd-org-default-modal__panel-left">
                    <SdOrgTreeList
                      :nodes="deptRoots"
                      :expanded="expanded"
                      :active-id="activeDeptId"
                      @toggle="toggleExpand"
                      @select="onDeptActivate"
                    />
                  </div>
                  <div class="sd-org-default-modal__panel-right">
                    <button
                      v-for="u in visibleUsers"
                      :key="u.id"
                      type="button"
                      class="sd-org-default-modal__user-row"
                      :class="{ 'is-active': isUserPicked(u.id) }"
                      @click="pickUser(u)"
                    >
                      <SdCheckbox
                        v-if="multiple"
                        :model-value="isUserPicked(u.id)"
                        @update:model-value="pickUser(u)"
                        @click.stop
                      />
                      <span
                        class="sd-org-default-modal__user-avatar"
                        aria-hidden="true"
                        >{{ orgAvatarLetter(u.name) }}</span
                      >
                      <span class="sd-org-default-modal__user-name">{{
                        u.name
                      }}</span>
                      <SdIcon
                        v-if="!multiple && isUserPicked(u.id)"
                        name="check"
                        :size="14"
                        class="sd-org-default-modal__user-check"
                      />
                    </button>
                    <p
                      v-if="!visibleUsers.length"
                      class="sd-org-default-modal__empty"
                    >
                      暂无人员
                    </p>
                  </div>
                </div>
              </template>

              <template v-else-if="tab === 'entity'">
                <div class="sd-org-default-modal__tree">
                  <SdOrgTreeList
                    :nodes="deptRoots"
                    :expanded="expanded"
                    :active-id="multiple ? null : selectedIds[0] || null"
                    :selected-ids="selectedIds"
                    :checkable="multiple"
                    :show-tick="!multiple"
                    @toggle="toggleExpand"
                    @select="onDeptActivate"
                    @check="onDeptCheck"
                  />
                  <p
                    v-if="!deptRoots.length"
                    class="sd-org-default-modal__empty"
                  >
                    暂无部门
                  </p>
                </div>
              </template>

              <template v-else>
                <div class="sd-org-default-modal__list">
                  <button
                    v-for="opt in dynamicOptions"
                    :key="opt.key"
                    type="button"
                    class="sd-org-default-modal__dyn-row"
                    :class="{ 'is-active': draftDynamic === opt.key }"
                    @click="pickDynamic(opt.key)"
                  >
                    <span class="sd-org-default-modal__user-name">{{
                      opt.label
                    }}</span>
                    <SdIcon
                      v-if="draftDynamic === opt.key"
                      name="check"
                      :size="14"
                      class="sd-org-default-modal__user-check"
                    />
                  </button>
                </div>
              </template>
            </div>
          </div>
        </div>

        <footer class="sd-org-default-modal__footer">
          <div class="sd-org-default-modal__actions">
            <button
              type="button"
              class="sd-org-default-modal__btn"
              @click="close"
            >
              取消
            </button>
            <button
              type="button"
              class="sd-org-default-modal__btn is-primary"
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
