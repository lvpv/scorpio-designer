<script setup lang="ts">
/**
 * Playground · 应用壳：顶栏（图标+名称 | 设计页签 | 保存/发布）+ 表单/流程工作台
 */
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { FormDesigner } from '@scorpio/form-designer'
import { FormRenderer } from '@scorpio/form-renderer'
import { FlowDesigner } from '@scorpio/flow-designer'
import { FlowViewer } from '@scorpio/flow-viewer'
import {
  SCHEMA_VERSION,
  createFormCode,
  validateSchema,
  type FormSchema,
} from '@scorpio/designer-core'
import {
  createEmptyFlowSchema,
  type FlowSchema,
} from '@scorpio/flow-schema'
import {
  ThemeEditor,
  SdIcon,
  applyColorMode,
  loadColorMode,
  createDemoChunkUpload,
  type ColorMode,
  type FieldAdapters,
  type UploadFileItem,
} from '@scorpio/designer-ui'
import { createRelatedFormPlugins } from '@scorpio/plugin-related-form'
import '@scorpio/designer-ui/style.css'
import '@scorpio/form-designer/style.css'
import '@scorpio/form-renderer/style.css'
import '@scorpio/flow-designer/style.css'
import '@scorpio/flow-viewer/style.css'

/** 可扩展设计页签（后续可加「列表设计」等） */
const DESIGN_TABS = [
  { id: 'form' as const, label: '表单设计' },
  { id: 'flow' as const, label: '流程设计' },
]

const studio = ref<'form' | 'flow'>('form')
const designerRef = ref<InstanceType<typeof FormDesigner> | null>(null)
const flowRef = ref<InstanceType<typeof FlowDesigner> | null>(null)

/** 公式编辑器 / 人员部门选择器演示组织树（部门展开 → 子部门/人员） */
const formulaOrgItems = [
  {
    id: 'org-root',
    name: '中国电信股份有限公司新疆长途传输局',
    kind: 'dept' as const,
    children: [
      {
        id: 'user-aizi',
        name: '艾孜提乌麦尔·努尔',
        kind: 'user' as const,
        parentId: 'org-root',
        deptName: '中国电信股份有限公司新疆长途传输局',
      },
      {
        id: 'user-test',
        name: '测试账号',
        kind: 'user' as const,
        parentId: 'org-root',
        deptName: '中国电信股份有限公司新疆长途传输局',
      },
      {
        id: 'user-liqinyu',
        name: '李沁雨',
        kind: 'user' as const,
        parentId: 'org-root',
        deptName: '中国电信股份有限公司新疆长途传输局',
      },
      {
        id: 'user-sha',
        name: '沙买买提艾沙',
        kind: 'user' as const,
        parentId: 'org-root',
        deptName: '中国电信股份有限公司新疆长途传输局',
      },
      {
        id: 'user-ma',
        name: '马红雷',
        kind: 'user' as const,
        parentId: 'org-root',
        deptName: '中国电信股份有限公司新疆长途传输局',
      },
      {
        id: 'user-han',
        name: '韩学伟',
        kind: 'user' as const,
        parentId: 'org-root',
        deptName: '中国电信股份有限公司新疆长途传输局',
      },
      {
        id: 'user-fei',
        name: '张飞',
        kind: 'user' as const,
        parentId: 'org-root',
        deptName: '中国电信股份有限公司新疆长途传输局',
      },
      {
        id: 'org-qj',
        name: '新疆长途传输局区局',
        kind: 'dept' as const,
        parentId: 'org-root',
      },
      {
        id: 'org-aks',
        name: '阿克苏长途传输分局',
        kind: 'dept' as const,
        parentId: 'org-root',
      },
      {
        id: 'org-alt',
        name: '阿勒泰长途传输分局',
        kind: 'dept' as const,
        parentId: 'org-root',
      },
      {
        id: 'org-cj',
        name: '昌吉长途传输分局',
        kind: 'dept' as const,
        parentId: 'org-root',
        children: [
          {
            id: 'org-cj-support',
            name: '昌吉综合支撑中心',
            kind: 'dept' as const,
            parentId: 'org-cj',
          },
          {
            id: 'user-zhang',
            name: '张三',
            kind: 'user' as const,
            parentId: 'org-cj',
            deptName: '昌吉长途传输分局',
            profile: {
              gender: '男',
              email: 'zhangsan@example.com',
              mobile: '13800138000',
              employeeNo: 'E001',
              position: '工程师',
              joinDate: '2020-03-01',
              department: '昌吉长途传输分局',
            },
          },
          {
            id: 'user-li',
            name: '李四',
            kind: 'user' as const,
            parentId: 'org-cj',
            deptName: '昌吉长途传输分局',
            profile: {
              gender: '女',
              email: 'lisi@example.com',
              mobile: '13900139000',
              employeeNo: 'E002',
              position: '经理',
              joinDate: '2018-06-15',
              department: '昌吉长途传输分局',
            },
          },
        ],
      },
      {
        id: 'org-kel',
        name: '库尔勒长途传输分局',
        kind: 'dept' as const,
        parentId: 'org-root',
        children: [
          {
            id: 'user-wang',
            name: '王五',
            kind: 'user' as const,
            parentId: 'org-kel',
            deptName: '库尔勒长途传输分局',
          },
        ],
      },
      {
        id: 'org-wlmq',
        name: '乌鲁木齐长途传输分局',
        kind: 'dept' as const,
        parentId: 'org-root',
      },
      {
        id: 'org-ks',
        name: '喀什长途传输分局',
        kind: 'dept' as const,
        parentId: 'org-root',
      },
      {
        id: 'org-ht',
        name: '和田长途传输分局',
        kind: 'dept' as const,
        parentId: 'org-root',
      },
    ],
  },
]
const formulaRoleItems = [
  { id: 'role-admin', name: '管理员' },
  { id: 'role-handler', name: '故障处理员' },
]

const formTitle = ref('未命名表单')
const flowTitle = ref('演示流程')
const appTitle = computed({
  get: () => (studio.value === 'form' ? formTitle.value : flowTitle.value),
  set: (v: string) => {
    if (studio.value === 'form') {
      formTitle.value = v
      designerRef.value?.setTitle?.(v)
    } else {
      flowTitle.value = v
      flowRef.value?.setTitle?.(v)
    }
  },
})

const showRender = ref(false)
const showJson = ref(false)
const showFlowView = ref(false)
const showThemeEditor = ref(false)
const colorMode = ref<ColorMode>(loadColorMode())
const jsonText = ref('')
const jsonError = ref('')
const publishHint = ref('')

onMounted(() => {
  applyColorMode(colorMode.value)
})

function toggleColorModeUi() {
  colorMode.value = colorMode.value === 'dark' ? 'light' : 'dark'
  applyColorMode(colorMode.value)
}

/** 演示组织树（人员嵌在部门下，对齐氚云左树右人） */
const demoOrgTree = formulaOrgItems

/**
 * 宿主适配器演示：地图选点 / 非图片附件预览 / 人员部门目录。
 * 正式宿主可对接在线预览服务；此处 PDF/Office 用新窗口打开 url。
 * 禁用周末请用日期属性「禁用周末」；更复杂规则再 provide disabledDate。
 */
function findUserProfile(userId: string) {
  const stack = [...demoOrgTree]
  while (stack.length) {
    const n = stack.pop()!
    if (n.id === userId && n.kind === 'user') return n.profile ?? null
    if (n.children?.length) stack.push(...n.children)
  }
  return null
}

const relatedFormPlugins = createRelatedFormPlugins()

const demoFieldAdapters: FieldAdapters = {
  upload: createDemoChunkUpload({ chunkSize: 128 * 1024, delayMs: 45 }),
  pickLocation: async () => ({
    lng: 116.397428,
    lat: 39.90923,
    address: '北京市东城区天安门广场（演示坐标）',
  }),
  previewFile: async (file: UploadFileItem) => {
    if (!file.url) return 'fallback'
    window.open(file.url, '_blank', 'noopener,noreferrer')
    return 'handled'
  },
  listUsers: async () => demoOrgTree,
  listOrgs: async () => demoOrgTree,
  getCurrentUserContext: async () => ({
    userId: 'user-zhang',
    userName: '张三',
    orgId: 'org-cj',
    orgName: '昌吉长途传输分局',
  }),
  pickDept: async () => ({
    id: 'org-cj',
    name: '昌吉长途传输分局',
  }),
  resolveUserProfile: async (userId) => findUserProfile(userId),
  pickRelatedRecord: async ({ sourceKey }) => {
    const key = sourceKey || 'demo'
    return {
      id: `rec-${Date.now()}`,
      label: `演示记录（${key}）`,
      title: `演示记录（${key}）`,
      amount: 1280,
      status: '进行中',
      code: 'DEMO-001',
    }
  },
  getSystemValue: (key) => {
    if (key === 'createdBy') {
      return { id: 'user-zhang', name: '张三' }
    }
    if (key === 'ownerDept') {
      return { id: 'org-cj', name: '昌吉长途传输分局' }
    }
    if (key === 'createdTime' || key === 'modifiedTime') {
      return '2026-11-25 10:00:00'
    }
    if (key === 'seqNo') return '202611250001'
    return null
  },
}

const emptyPreview = (): FormSchema => ({
  schemaVersion: SCHEMA_VERSION,
  code: createFormCode(),
  title: '预览表单',
  fieldSeq: 0,
  fields: [],
  rules: [],
})

const previewSchema = shallowRef<FormSchema>(emptyPreview())
const formData = ref<Record<string, unknown>>({})
const lastSubmit = ref('')
const flowSchema = shallowRef<FlowSchema>(createEmptyFlowSchema(flowTitle.value))
const flowViewSchema = shallowRef<FlowSchema | null>(null)

watch(
  () => designerRef.value?.getSchema?.()?.title,
  (t) => {
    if (studio.value === 'form' && t != null && t !== '') formTitle.value = t
  },
)

const nodeStates = computed(() => {
  const s = flowViewSchema.value
  if (!s?.nodes.length) return {}
  const map: Record<string, 'todo' | 'active' | 'done'> = {}
  s.nodes.forEach((n, i) => {
    map[n.id] = i === 0 ? 'done' : i === 1 ? 'active' : 'todo'
  })
  return map
})

const edgeStates = computed(() => {
  const s = flowViewSchema.value
  if (!s?.edges.length) return {}
  const map: Record<string, 'todo' | 'active' | 'done'> = {}
  s.edges.forEach((e, i) => {
    map[e.id] = i === 0 ? 'done' : i === 1 ? 'active' : 'todo'
  })
  return map
})

function syncToPreview(schema?: FormSchema) {
  const s = schema ?? designerRef.value?.getSchema()
  if (!s) return
  previewSchema.value = JSON.parse(JSON.stringify(s)) as FormSchema
  showRender.value = true
}

function onFormSave(schema: FormSchema) {
  formTitle.value = schema.title || formTitle.value
  syncToPreview(schema)
}

function onFlowSave(schema: FlowSchema) {
  flowTitle.value = schema.title || flowTitle.value
  flowSchema.value = JSON.parse(JSON.stringify(schema)) as FlowSchema
  flowViewSchema.value = flowSchema.value
  showFlowView.value = true
}

function onFlowSchemaUpdate(schema: FlowSchema) {
  flowSchema.value = schema
  if (schema.title) flowTitle.value = schema.title
}

function onSave() {
  if (studio.value === 'form') {
    const s = designerRef.value?.getSchema()
    if (s) onFormSave(s)
  } else {
    flowRef.value?.onSave?.()
    const s = flowRef.value?.getSchema()
    if (s) onFlowSave(s)
  }
}

function onPublish() {
  publishHint.value = '发布：宿主对接后在此触发（playground 占位）'
  window.setTimeout(() => {
    publishHint.value = ''
  }, 2400)
}

function openJson(schema?: FormSchema | FlowSchema) {
  if (schema) {
    jsonText.value = JSON.stringify(schema, null, 2)
  } else if (studio.value === 'form') {
    const s = designerRef.value?.getSchema()
    if (!s) return
    jsonText.value = JSON.stringify(s, null, 2)
  } else {
    const s = flowRef.value?.getSchema() ?? flowSchema.value
    jsonText.value = JSON.stringify(s, null, 2)
  }
  jsonError.value = ''
  showJson.value = true
}

function onExport(schema: FormSchema | FlowSchema) {
  openJson(schema)
}

async function copyJson() {
  try {
    await navigator.clipboard.writeText(jsonText.value)
  } catch {
    jsonError.value = '复制失败，请手动全选复制'
  }
}

function applyJson() {
  jsonError.value = ''
  let parsed: unknown
  try {
    parsed = JSON.parse(jsonText.value)
  } catch {
    jsonError.value = 'JSON 解析失败'
    return
  }
  if (studio.value === 'form') {
    const result = validateSchema(parsed)
    if (!result.ok) {
      jsonError.value =
        result.issues.map((e) => `${e.path}: ${e.message}`).join('；') ||
        'schema 校验失败'
      return
    }
    const schema = parsed as FormSchema
    designerRef.value?.setSchema(schema)
    formTitle.value = schema.title || formTitle.value
    previewSchema.value = JSON.parse(JSON.stringify(schema)) as FormSchema
  } else {
    flowRef.value?.setSchema(parsed as FlowSchema)
    flowSchema.value = parsed as FlowSchema
    if ((parsed as FlowSchema).title) flowTitle.value = (parsed as FlowSchema).title
  }
  showJson.value = false
}

function onSubmit(values: Record<string, unknown>) {
  lastSubmit.value = JSON.stringify(values, null, 2)
}

function onTitleChange(e: Event) {
  appTitle.value = (e.target as HTMLInputElement).value
}
</script>

<template>
  <div class="app">
    <header class="app__bar">
      <div class="app__identity">
        <span class="app__mark" :class="{ 'is-flow': studio === 'flow' }" aria-hidden="true">
          {{ studio === 'form' ? '表' : '流' }}
        </span>
        <input
          class="app__title"
          :value="appTitle"
          :aria-label="studio === 'form' ? '表单名称' : '流程名称'"
          @change="onTitleChange"
        />
      </div>

      <nav class="app__tabs" aria-label="设计页签">
        <button
          v-for="tab in DESIGN_TABS"
          :key="tab.id"
          type="button"
          class="app__tab"
          :class="{ 'is-on': studio === tab.id }"
          @click="studio = tab.id"
        >
          {{ tab.label }}
        </button>
        <!-- 宿主可在此扩展：列表设计 等 -->
      </nav>

      <div class="app__actions">
        <button
          type="button"
          class="app__btn app__btn--icon"
          :title="colorMode === 'dark' ? '切换为亮色' : '切换为暗色'"
          :aria-label="colorMode === 'dark' ? '切换为亮色' : '切换为暗色'"
          :aria-pressed="colorMode === 'dark'"
          @click="toggleColorModeUi"
        >
          <SdIcon :name="colorMode === 'dark' ? 'sun' : 'moon'" :size="16" />
        </button>
        <button
          type="button"
          class="app__btn app__btn--icon"
          title="主题编辑器"
          aria-label="主题编辑器"
          @click="showThemeEditor = true"
        >
          <SdIcon name="palette" :size="16" />
          <span>主题</span>
        </button>
        <button
          type="button"
          class="app__btn app__btn--optional"
          title="Schema JSON"
          @click="openJson()"
        >
          Schema
        </button>
        <button type="button" class="app__btn" title="保存" @click="onSave">保存</button>
        <button type="button" class="app__btn app__btn--primary" title="发布" @click="onPublish">
          发布
        </button>
      </div>
    </header>

    <ThemeEditor v-model:open="showThemeEditor" :color-mode="colorMode" />

    <p v-if="publishHint" class="app__toast">{{ publishHint }}</p>

    <div class="app__body">
      <FormDesigner
        v-if="studio === 'form'"
        ref="designerRef"
        class="app__designer"
        :plugins="relatedFormPlugins"
        :field-adapters="demoFieldAdapters"
        :formula-org-items="formulaOrgItems"
        :formula-role-items="formulaRoleItems"
        @save="onFormSave"
        @export="onExport"
      />
      <FlowDesigner
        v-else
        ref="flowRef"
        class="app__designer"
        :schema="flowSchema"
        @save="onFlowSave"
        @update:schema="onFlowSchemaUpdate"
        @export="onExport"
      />
    </div>

    <div v-if="showJson" class="app__drawer" role="dialog" aria-label="Schema JSON">
      <header class="app__drawer-head">
        <strong>Schema JSON</strong>
        <div class="app__drawer-actions">
          <button type="button" @click="copyJson">复制</button>
          <button type="button" @click="applyJson">应用到设计器</button>
          <button type="button" @click="showJson = false">关闭</button>
        </div>
      </header>
      <div class="app__drawer-body">
        <textarea
          v-model="jsonText"
          class="app__json"
          spellcheck="false"
          aria-label="schema JSON"
        />
        <p v-if="jsonError" class="app__error">{{ jsonError }}</p>
      </div>
    </div>

    <div
      v-if="showRender && studio === 'form'"
      class="app__drawer"
      role="dialog"
      aria-label="运行预览"
    >
      <header class="app__drawer-head">
        <strong>运行态渲染</strong>
        <button type="button" @click="showRender = false">关闭</button>
      </header>
      <div class="app__drawer-body">
        <p v-if="!previewSchema.fields.length" class="app__hint">
          先在设计器添加控件
        </p>
        <FormRenderer
          v-else
          :schema="previewSchema"
          v-model="formData"
          :field-adapters="demoFieldAdapters"
          @submit="onSubmit"
        />
        <details v-if="lastSubmit" class="app__submit">
          <summary>最近一次提交数据</summary>
          <pre>{{ lastSubmit }}</pre>
        </details>
      </div>
    </div>

    <div
      v-if="showFlowView && studio === 'flow' && flowViewSchema"
      class="app__drawer app__drawer--wide"
      role="dialog"
      aria-label="流程查看"
    >
      <header class="app__drawer-head">
        <strong>流程查看（示例着色）</strong>
        <button type="button" @click="showFlowView = false">关闭</button>
      </header>
      <div class="app__drawer-body app__drawer-body--fill">
        <FlowViewer
          :schema="flowViewSchema"
          :node-states="nodeStates"
          :edge-states="edgeStates"
        />
      </div>
    </div>
  </div>
</template>

<style>
html,
body,
#app {
  margin: 0;
  height: 100%;
  overflow: hidden;
  background: var(--sd-color-chrome, #fff);
  font-family: var(--sd-font-family);
  color: var(--sd-color-fg);
  -webkit-font-smoothing: antialiased;
}
</style>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: var(--sd-color-chrome, #fff);
}
.app__bar {
  flex: none;
  display: grid;
  /* 中间页签按内容宽，不被两侧挤成竖排 */
  grid-template-columns: minmax(0, 1fr) max-content minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  height: 52px;
  padding: 0 16px 0 14px;
  border-bottom: 1px solid var(--sd-color-border, #e5e6eb);
  background: var(--sd-color-chrome, #fff);
  box-shadow: var(--sd-shadow-bar, 0 1px 0 rgba(31, 35, 41, 0.04));
  overflow: hidden;
  z-index: 20;
}
.app__identity {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  justify-self: start;
}
.app__mark {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--sd-radius-sm, 6px);
  color: var(--sd-color-primary-fg, #fff);
  font: 600 12px/1 var(--sd-font-family);
  letter-spacing: 0.02em;
  background: var(--sd-color-primary, #3370ff);
  box-shadow: 0 1px 2px rgba(51, 112, 255, 0.28);
}
.app__mark.is-flow {
  background: var(--sd-color-success, #00b42a);
  box-shadow: 0 1px 2px rgba(0, 180, 42, 0.28);
}
.app__title {
  min-width: 0;
  width: 100%;
  max-width: 220px;
  height: 32px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: var(--sd-radius-xs, 4px);
  background: transparent;
  font: 600 14px/30px var(--sd-font-family);
  color: var(--sd-color-fg);
}
.app__title:hover {
  background: var(--sd-color-surface, #f7f8fa);
}
.app__title:focus {
  outline: none;
  border-color: var(--sd-color-primary);
  background: var(--sd-color-bg, #fff);
  box-shadow: 0 0 0 3px var(--sd-color-ring);
}
.app__tabs {
  display: flex;
  flex: none;
  justify-content: center;
  gap: 2px;
  padding: 3px;
  border-radius: var(--sd-radius-md, 8px);
  background: var(--sd-color-surface, #f7f8fa);
  border: 1px solid var(--sd-color-divider, #eff0f1);
  justify-self: center;
  white-space: nowrap;
}
.app__tab {
  flex: none;
  height: 28px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--sd-radius-sm, 6px);
  background: transparent;
  font: 500 13px/28px var(--sd-font-family);
  color: var(--sd-color-secondary, #646a73);
  white-space: nowrap;
  cursor: pointer;
  transition:
    color 140ms var(--sd-ease),
    background 140ms var(--sd-ease),
    box-shadow 140ms var(--sd-ease);
}
.app__tab:hover:not(.is-on) {
  color: var(--sd-color-fg);
}
.app__tab.is-on {
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-primary, #3370ff);
  font-weight: 600;
  box-shadow: var(--sd-shadow-xs);
}
.app__actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  min-width: 0;
  justify-self: end;
  flex-wrap: nowrap;
}
.app__btn {
  flex: none;
  height: 32px;
  padding: 0 14px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: var(--sd-radius-xs, 4px);
  background: var(--sd-color-bg, #fff);
  font: 500 13px/30px var(--sd-font-family);
  color: var(--sd-color-fg, #1f2329);
  white-space: nowrap;
  cursor: pointer;
  transition:
    border-color 140ms var(--sd-ease),
    background 140ms var(--sd-ease),
    color 140ms var(--sd-ease),
    box-shadow 140ms var(--sd-ease);
}
.app__btn--icon {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
}
.app__btn:hover {
  border-color: var(--sd-color-border-strong);
  background: var(--sd-color-surface);
}
.app__btn--primary {
  border-color: var(--sd-color-primary, #3370ff);
  background: var(--sd-color-primary, #3370ff);
  color: var(--sd-color-primary-fg, #fff);
  box-shadow: var(--sd-shadow-xs);
}
.app__btn--primary:hover {
  border-color: var(--sd-color-primary-hover, #4e83fd);
  background: var(--sd-color-primary-hover, #4e83fd);
}

/* 窄屏：压缩两侧，页签保持单行 */
@media (max-width: 960px) {
  .app__bar {
    gap: 8px;
    padding: 0 10px 0 10px;
  }
  .app__title {
    max-width: 140px;
  }
  .app__tab {
    padding: 0 12px;
  }
  .app__btn {
    padding: 0 10px;
  }
  .app__btn--icon {
    padding: 0 8px;
  }
  .app__btn--icon span {
    display: none;
  }
}

@media (max-width: 720px) {
  .app__bar {
    gap: 6px;
  }
  .app__title {
    max-width: 96px;
  }
  .app__tab {
    padding: 0 10px;
    font-size: 12px;
  }
  .app__actions {
    gap: 6px;
  }
  .app__btn--optional {
    display: none;
  }
}
.app__toast {
  position: fixed;
  top: 60px;
  left: 50%;
  z-index: 60;
  transform: translateX(-50%);
  margin: 0;
  padding: 8px 14px;
  border-radius: var(--sd-radius-sm, 6px);
  background: rgba(31, 35, 41, 0.9);
  color: #fff;
  font-size: 12px;
  box-shadow: var(--sd-shadow-pop);
}
.app__body {
  flex: 1;
  min-height: 0;
}
.app__designer {
  height: 100%;
}
.app__drawer {
  position: fixed;
  inset: 52px 0 0;
  z-index: 50;
  display: flex;
  flex-direction: column;
  background: var(--sd-color-bg, #fff);
}
.app__drawer--wide .app__drawer-body--fill {
  padding: 0;
  min-height: 0;
}
.app__drawer-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 48px;
  padding: 0 16px;
  border-bottom: 1px solid var(--sd-color-border, #e5e6eb);
  background: var(--sd-color-chrome);
}
.app__drawer-head strong {
  font: 600 14px var(--sd-font-family);
}
.app__drawer-actions {
  display: flex;
  gap: 8px;
}
.app__drawer-actions button,
.app__drawer-head > button {
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--sd-color-border);
  border-radius: var(--sd-radius-xs);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg);
  cursor: pointer;
  font: 500 12px var(--sd-font-family);
  transition: background 140ms var(--sd-ease), border-color 140ms var(--sd-ease);
}
.app__drawer-actions button:hover,
.app__drawer-head > button:hover {
  background: var(--sd-color-surface);
  border-color: var(--sd-color-border-strong);
}
.app__drawer-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 20px;
  background: var(--sd-color-app);
}
.app__drawer-body--fill {
  display: flex;
  flex-direction: column;
  padding: 0;
  background: var(--sd-color-bg, #fff);
}
.app__json {
  box-sizing: border-box;
  width: 100%;
  height: min(60vh, 520px);
  padding: 14px;
  border: 1px solid var(--sd-color-border);
  border-radius: var(--sd-radius-sm);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg);
  font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;
  resize: vertical;
  box-shadow: var(--sd-shadow-paper);
}
.app__error {
  color: var(--sd-color-danger);
  font-size: 12px;
}
.app__hint {
  color: var(--sd-color-muted);
  font-size: 13px;
}
.app__submit {
  margin-top: 16px;
  font-size: 12px;
}
.app__submit pre {
  margin: 8px 0 0;
  padding: 12px;
  border-radius: var(--sd-radius-sm);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg);
  border: 1px solid var(--sd-color-border);
  overflow: auto;
}
</style>
