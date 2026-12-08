<script setup lang="ts">
/**
 * 流程设计器壳：货架 / 画布 / 氚云式属性面板（基础·高级·流程设置）
 */
import {
  computed,
  onBeforeUnmount,
  onMounted,
  provide,
  reactive,
  ref,
  watch,
  type Component,
} from 'vue'
import type { FlowSchema } from '@scorpio/flow-schema'
import { useFlowDesigner } from '../composables/useFlowDesigner'
import { usePanelResize } from '../composables/usePanelResize'
import {
  flowDesignerKey,
  type FlowCatalog,
  type FlowDesignerContext,
} from '../tritium/keys'
import OrgTreeView from '../tritium/OrgTreeView.vue'
import FlowCanvas from './FlowCanvas.vue'
import { SdIcon } from '@scorpio/designer-ui'
import NodeCatalog from './NodeCatalog.vue'
import FlowSettingsPanel from '../tritium/panels/FlowSettingsPanel.vue'
import EdgePropsPanel from '../tritium/panels/EdgePropsPanel.vue'
import NodeInspector from '../tritium/panels/NodeInspector.vue'
import { useFlowPlayback } from '../playback/useFlowPlayback'
import PlaybackBar from '../playback/PlaybackBar.vue'

const props = defineProps<{
  schema?: FlowSchema
  /** 宿主覆盖演示目录（组织/人员/角色/表单字段） */
  catalog?: Partial<FlowCatalog>
  /** 宿主注入组织树（如 Naive n-tree）；默认内置 OrgTreeView */
  orgTree?: Component
}>()

const emit = defineEmits<{
  save: [schema: FlowSchema]
  'update:schema': [schema: FlowSchema]
  export: [schema: FlowSchema]
}>()

const canvasRef = ref<InstanceType<typeof FlowCanvas> | null>(null)

const api = useFlowDesigner({ schema: props.schema })
const {
  schema,
  selectedId,
  selectedIds,
  selectedKind,
  selectedNode,
  selectedEdge,
  linkTool,
  linkWarn,
  canUndo,
  canRedo,
  getSchema,
  setSchema,
  select,
  selectNode,
  selectNodes,
  selectEdge,
  commitBefore,
  undo,
  redo,
  placeNode,
  patchNode,
  patchNodeProps,
  patchEdge,
  patchSettings,
  removeSelected,
  connect,
  setEdgePoints,
  setEdgeLabelPosition,
  reattachEdge,
  moveSelectionBy,
  alignSelection,
  setTitle,
  toggleLinkTool,
} = api

const rightTab = ref<'item' | 'flow'>('flow')
const previewing = ref(false)
const leftCollapsed = ref(false)
const rightCollapsed = ref(false)
const benchRef = ref<HTMLElement | null>(null)

let getRightOccupied = () => 0
let getLeftOccupied = () => 0

const leftPanel = usePanelResize({
  side: 'left',
  defaultWidth: 200,
  minWidth: 160,
  maxWidth: 320,
  canvasMin: 360,
  storageKey: 'scorpio.flow-designer.panel.left',
  getBenchEl: () => benchRef.value,
  getOtherWidth: () => getRightOccupied(),
  collapsed: leftCollapsed,
})
const rightPanel = usePanelResize({
  side: 'right',
  defaultWidth: 300,
  minWidth: 240,
  maxWidth: 480,
  canvasMin: 360,
  storageKey: 'scorpio.flow-designer.panel.right',
  getBenchEl: () => benchRef.value,
  getOtherWidth: () => getLeftOccupied(),
  collapsed: rightCollapsed,
})
getRightOccupied = () => (rightCollapsed.value ? 0 : rightPanel.width.value)
getLeftOccupied = () => (leftCollapsed.value ? 0 : leftPanel.width.value)

const benchStyle = computed(() => ({
  '--sd-panel-left': `${leftPanel.width.value}px`,
  '--sd-panel-right': `${rightPanel.width.value}px`,
}))
const panelResizing = computed(() => leftPanel.resizing.value || rightPanel.resizing.value)

function toggleLeft() {
  leftCollapsed.value = !leftCollapsed.value
}
function toggleRight() {
  rightCollapsed.value = !rightCollapsed.value
}

let syncingOut = false

/** lab：点击货架 → 相对当前选中节点偏移放置 */
function onCatalogPlace(type: string) {
  if (linkTool.value) toggleLinkTool(false)
  const selected = selectedNode.value
  placeNode(
    type,
    (selected?.x ?? 40) + 160,
    (selected?.y ?? 80) + 100,
  )
}

const playback = useFlowPlayback(() => schema.value, previewing)
const playStatus = computed(() => playback.status.value)
const playDancingId = computed(() => playback.dancingId.value)
const playDancerPhase = computed(() => playback.dancerPhase.value)
const playFlowingEdgeId = computed(() => playback.flowingEdgeId.value)
const playFlowProgress = computed(() => playback.flowProgress.value)
const playFlowedEdgeIds = computed(() => playback.flowedEdgeIds.value)
const playPendingEdgeIds = computed(() => playback.pendingEdgeIds.value)
const playProgress = computed(() => Math.round(playback.progress.value * 100))
const playNodeStatus = computed(() => playback.nodeStatus.value)

function togglePreview() {
  previewing.value = !previewing.value
}

/** 演示目录（宿主可覆盖注入）；对齐 lab 自测可点选 */
const defaultCatalog: FlowCatalog = {
  users: [
    { id: 'u1', name: '张三', orgId: 'org-rd' },
    { id: 'u2', name: '李四', orgId: 'org-rd' },
    { id: 'u3', name: '王五', orgId: 'org-hr' },
  ],
  roles: [
    { id: 'dept_manager', name: '部门经理', roleKey: 'dept_manager' },
    { id: 'hr', name: '人事', roleKey: 'hr' },
  ],
  orgs: [
    { id: 'org-root', name: '示例公司' },
    { id: 'org-rd', name: '研发部', parentId: 'org-root' },
    { id: 'org-hr', name: '人事部', parentId: 'org-root' },
  ],
  forms: [
    {
      formKey: 'demo_form',
      name: '演示表单',
      fields: [
        { code: 'Title', name: '标题' },
        { code: 'Amount', name: '金额' },
        { code: 'Applicant', name: '申请人' },
        { code: 'Dept', name: '所属部门' },
      ],
    },
  ],
}

const catalog = reactive<FlowCatalog>({ ...defaultCatalog })

watch(
  () => props.catalog,
  (c) => {
    catalog.users = c?.users ?? defaultCatalog.users
    catalog.roles = c?.roles ?? defaultCatalog.roles
    catalog.orgs = c?.orgs ?? defaultCatalog.orgs
    catalog.forms = c?.forms ?? defaultCatalog.forms
  },
  { immediate: true, deep: true },
)

const designerCtx: FlowDesignerContext = {
  schema,
  selectedNode,
  selectedEdge,
  selectedIds,
  linkTool,
  linkWarn,
  commitBefore,
  patchNode,
  patchNodeProps,
  patchEdge,
  patchSettings,
  catalog,
  OrgTree: props.orgTree || OrgTreeView,
}

watch(
  () => props.orgTree,
  (comp) => {
    designerCtx.OrgTree = comp || OrgTreeView
  },
)

provide(flowDesignerKey, designerCtx)

watch(
  () => props.schema,
  (s) => {
    if (!s || syncingOut) return
    try {
      if (JSON.stringify(s) === JSON.stringify(schema.value)) return
    } catch {
      /* ignore */
    }
    setSchema(s, { clearSelection: false })
  },
)

watch(
  schema,
  () => {
    syncingOut = true
    emit('update:schema', getSchema())
    queueMicrotask(() => {
      syncingOut = false
    })
  },
  { deep: true },
)

watch([selectedId, selectedKind], ([id, kind]) => {
  if (id && kind) rightTab.value = 'item'
  else rightTab.value = 'flow'
})

const itemTabLabel = computed(() => {
  if (selectedKind.value === 'edge') return '连接线'
  return '节点'
})

const showAlign = computed(
  () => selectedKind.value === 'node' && selectedIds.value.length > 1,
)

function onSave() {
  emit('save', getSchema())
}

function onExport() {
  emit('export', getSchema())
}

function canvasZoomIn() {
  canvasRef.value?.zoomIn()
}
function canvasZoomOut() {
  canvasRef.value?.zoomOut()
}
function canvasReset() {
  canvasRef.value?.resetView()
}

function seedDemo() {
  commitBefore()
  const startId = 'demo_start'
  const fillId = 'demo_fill'
  const apprId = 'demo_approver'
  const endId = 'demo_end'
  /** 开始/结束 100；经办/审批更宽；竖列居中于 COL_CX=420 */
  const SE_W = 100
  const TASK_W = 160
  const CX = 420
  setSchema({
    ...getSchema(),
    title: getSchema().title || '演示流程',
    nodes: [
      { id: startId, type: 'start', name: '开始', x: CX - SE_W / 2, y: 100, width: SE_W, height: 42 },
      { id: fillId, type: 'fillSheet', name: '经办', x: CX - TASK_W / 2, y: 220, width: TASK_W, height: 42 },
      { id: apprId, type: 'approver', name: '审批', x: CX - TASK_W / 2, y: 340, width: TASK_W, height: 42 },
      { id: endId, type: 'end', name: '结束', x: CX - SE_W / 2, y: 460, width: SE_W, height: 42 },
    ],
    edges: [
      { id: 'demo_e1', source: startId, target: fillId, startDirection: 'bottom', endDirection: 'top' },
      { id: 'demo_e2', source: fillId, target: apprId, startDirection: 'bottom', endDirection: 'top' },
      { id: 'demo_e3', source: apprId, target: endId, startDirection: 'bottom', endDirection: 'top' },
    ],
  })
  select(null)
  rightTab.value = 'flow'
}

function onSelectNode(id: string, additive?: boolean) {
  selectNode(id, { additive: Boolean(additive) })
}

function onConnect(payload: {
  source: string
  target: string
  startDirection: string
  endDirection: string
}) {
  connect(payload.source, payload.target, {
    startDirection: payload.startDirection,
    endDirection: payload.endDirection,
  })
  if (linkTool.value) toggleLinkTool(false)
}

function onKey(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement)?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) {
    return
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    if (e.shiftKey) redo()
    else undo()
    return
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
    e.preventDefault()
    redo()
    return
  }
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (selectedId.value || selectedIds.value.length) {
      e.preventDefault()
      removeSelected()
    }
  }
}

function onWindowResize() {
  leftPanel.reclamp()
  rightPanel.reclamp()
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('resize', onWindowResize)
  onWindowResize()
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onWindowResize)
})

defineExpose({ getSchema, setSchema, setTitle, schema, onSave })
</script>

<template>
  <!-- 工作台：左节点 | 中(工具栏+画布) | 右属性；应用顶栏由宿主提供 -->
  <div class="sd-flow" :class="{ 'is-preview': previewing }">
    <div
      ref="benchRef"
      class="sd-flow__bench"
      :class="{
        'no-left': leftCollapsed,
        'no-right': rightCollapsed,
        'is-resizing': panelResizing,
      }"
      :style="benchStyle"
    >
      <aside v-if="!leftCollapsed" class="sd-flow__left">
        <NodeCatalog
          :link-tool="linkTool"
          @place="onCatalogPlace"
          @toggle-link="toggleLinkTool()"
        />
      </aside>

      <section class="sd-flow__center">
        <header class="sd-flow__canvas-bar" role="toolbar" aria-label="画布工具栏">
          <div class="sd-flow__bar-left">
            <button type="button" class="sd-flow__tool" :disabled="!canUndo" title="撤销" @click="undo">
              <SdIcon name="undo" />
              <span>撤销</span>
            </button>
            <button type="button" class="sd-flow__tool" :disabled="!canRedo" title="重做" @click="redo">
              <SdIcon name="redo" />
              <span>重做</span>
            </button>
            <button
              type="button"
              class="sd-flow__tool"
              :disabled="!selectedId && !selectedIds.length"
              title="删除"
              @click="removeSelected()"
            >
              <SdIcon name="trash" />
              <span>删除</span>
            </button>
            <span class="sd-flow__sep" />
            <button
              type="button"
              class="sd-flow__tool"
              :class="{ 'is-on': linkTool }"
              title="连接线工具"
              @click="toggleLinkTool()"
            >
              <SdIcon name="link" />
              <span>连线</span>
            </button>
            <button type="button" class="sd-flow__tool" title="示例图" @click="seedDemo">
              <SdIcon name="demo" />
              <span>示例</span>
            </button>
            <template v-if="showAlign">
              <span class="sd-flow__sep" />
              <button type="button" class="sd-flow__tool" title="左对齐" @click="alignSelection('left')">
                <SdIcon name="align" />
                <span>对齐</span>
              </button>
              <button type="button" class="sd-flow__tool" title="水平居中" @click="alignSelection('centerX')">
                <span>水平居中</span>
              </button>
              <button type="button" class="sd-flow__tool" title="垂直居中" @click="alignSelection('centerY')">
                <span>垂直居中</span>
              </button>
              <button type="button" class="sd-flow__tool" title="等大小" @click="alignSelection('equalSize')">
                <span>等大小</span>
              </button>
            </template>
            <slot name="toolbar-left" />
          </div>
          <div class="sd-flow__bar-right">
            <button type="button" class="sd-flow__tool" title="放大" @click="canvasZoomIn">
              <SdIcon name="zoomIn" />
            </button>
            <button type="button" class="sd-flow__tool" title="缩小" @click="canvasZoomOut">
              <SdIcon name="zoomOut" />
            </button>
            <button type="button" class="sd-flow__tool" title="复位" @click="canvasReset">
              <SdIcon name="reset" />
              <span>复位</span>
            </button>
            <slot name="toolbar-right">
              <button
                v-if="!previewing"
                type="button"
                class="sd-flow__tool"
                title="预览回放"
                @click="togglePreview"
              >
                <SdIcon name="eye" />
                <span>预览</span>
              </button>
              <button
                v-else
                type="button"
                class="sd-flow__tool sd-flow__tool--primary"
                title="关闭预览"
                @click="togglePreview"
              >
                <SdIcon name="close" />
                <span>关闭</span>
              </button>
              <button type="button" class="sd-flow__tool" title="导出 Schema" @click="onExport">
                <SdIcon name="export" />
                <span>导出</span>
              </button>
            </slot>
          </div>
        </header>

        <main class="sd-flow__stage">
          <PlaybackBar
            v-if="previewing"
            :status="playStatus"
            :progress="playProgress"
            @toggle="playback.toggle()"
            @stop="playback.stop()"
          />
          <FlowCanvas
            ref="canvasRef"
            hide-tools
            :nodes="schema.nodes"
            :edges="schema.edges"
            :selected-id="selectedId"
            :selected-ids="selectedIds"
            :selected-kind="selectedKind"
            :link-tool="linkTool"
            :link-warn="linkWarn"
            :previewing="previewing"
            :node-play="playNodeStatus"
            :dancing-id="playDancingId"
            :dancer-phase="playDancerPhase"
            :flowing-edge-id="playFlowingEdgeId"
            :flow-progress="playFlowProgress"
            :flowed-edge-ids="playFlowedEdgeIds"
            :pending-edge-ids="playPendingEdgeIds"
            @select-node="onSelectNode"
            @select-nodes="selectNodes"
            @select-edge="selectEdge"
            @blank="select(null)"
            @move-node="(id, x, y) => patchNode(id, { x, y })"
            @move-selection="moveSelectionBy"
            @resize-node="(id, patch) => patchNode(id, patch)"
            @connect="onConnect"
            @patch-edge="(id, patch) => patchEdge(id, patch)"
            @set-edge-points="setEdgePoints"
            @label-pos="setEdgeLabelPosition"
            @reattach="
              (p) => reattachEdge(p.edgeId, p.which, p.nodeId, p.direction)
            "
            @drop-node="(type, x, y) => placeNode(type, x, y)"
            @commit-before="commitBefore"
          />
        </main>
      </section>

      <aside v-if="!rightCollapsed" class="sd-flow__right sd-flow__props">
        <div class="sd-flow__tabs" role="tablist">
          <button
            type="button"
            class="sd-flow__tab"
            :class="{ on: rightTab === 'item' }"
            :disabled="!selectedId"
            @click="rightTab = 'item'"
          >
            {{ itemTabLabel }}
          </button>
          <button
            type="button"
            class="sd-flow__tab"
            :class="{ on: rightTab === 'flow' }"
            @click="rightTab = 'flow'"
          >
            流程
          </button>
        </div>

        <NodeInspector v-if="rightTab === 'item' && selectedNode" />
        <EdgePropsPanel v-else-if="rightTab === 'item' && selectedEdge" />
        <p v-else-if="rightTab === 'item'" class="sd-flow__hint">
          选中节点或连线后编辑其属性。
        </p>
        <FlowSettingsPanel v-else />
      </aside>

      <div
        v-if="!previewing && !leftCollapsed"
        class="sd-flow__resize sd-flow__resize--left"
        role="separator"
        aria-orientation="vertical"
        aria-label="调整节点面板宽度"
        @pointerdown="leftPanel.onPointerDown"
      />
      <div
        v-if="!previewing && !rightCollapsed"
        class="sd-flow__resize sd-flow__resize--right"
        role="separator"
        aria-orientation="vertical"
        aria-label="调整属性面板宽度"
        @pointerdown="rightPanel.onPointerDown"
      />

      <button
        v-if="!previewing"
        type="button"
        class="sd-flow__fold sd-flow__fold--left"
        :title="leftCollapsed ? '展开节点面板' : '收起节点面板'"
        @click="toggleLeft"
      >
        <SdIcon :name="leftCollapsed ? 'caretRight' : 'caretLeft'" :size="10" />
      </button>
      <button
        v-if="!previewing"
        type="button"
        class="sd-flow__fold sd-flow__fold--right"
        :title="rightCollapsed ? '展开属性面板' : '收起属性面板'"
        @click="toggleRight"
      >
        <SdIcon :name="rightCollapsed ? 'caretLeft' : 'caretRight'" :size="10" />
      </button>
    </div>
  </div>
</template>
