<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { SdCheckbox } from '@scorpio/designer-ui'
import { flowDesignerKey } from '../keys'
import { participantLabel } from '../defaults'
import {
  displayParticipantTokens,
  parseParticipants,
} from '../participantExpr'
import PermissionMatrix from './PermissionMatrix.vue'
import DataMapModal, { type DataMapRow } from './DataMapModal.vue'
import ParticipantModal from './ParticipantModal.vue'

const ctx = inject(flowDesignerKey)!
const node = computed(() => ctx.selectedNode.value)
const cfg = computed(() => (node.value?.props || {}) as Record<string, unknown>)
const type = computed(() => node.value?.type || '')
const showMaps = ref(false)
const showPart = ref(false)

function setProp(key: string, value: unknown) {
  if (!node.value) return
  ctx.patchNodeProps(node.value.id, { [key]: value }, { commit: true })
}
function setName(v: string) {
  if (!node.value) return
  ctx.commitBefore()
  ctx.patchNode(node.value.id, { name: v })
}
function onMaps(rows: DataMapRow[]) {
  setProp('dataMaps', rows)
}
function onPart(expr: string) {
  setProp('assigneeSource', expr)
  setProp('assignee', expr)
  setProp('expression', expr)
}

const partExpr = computed(() =>
  String(cfg.value.assigneeSource || cfg.value.expression || ''),
)
const partChips = computed(() =>
  displayParticipantTokens(parseParticipants(partExpr.value), {
    users: ctx.catalog.users,
    roles: ctx.catalog.roles,
    orgs: ctx.catalog.orgs,
  }),
)
</script>

<template>
  <div v-if="node" class="sd-flow-panel">
    <label>节点名称</label>
    <input
      :value="node.name"
      @change="setName(($event.target as HTMLInputElement).value)"
    />

    <template v-if="type === 'start'">
      <p class="sd-flow-panel__hint">开始节点：流程入口。通常与首个经办相连；不可作为连线终点。</p>
    </template>

    <template v-else-if="type === 'end'">
      <p class="sd-flow-panel__hint">结束节点：流程出口。不可作为连线起点。</p>
      <div class="sd-flow-panel__row">
        <span>结束时通知发起人</span>
        <SdCheckbox
          :model-value="Boolean(cfg.notifyOriginator)"
          @update:model-value="setProp('notifyOriginator', $event)"
        />
      </div>
    </template>

    <template v-else-if="type === 'join'">
      <p class="sd-flow-panel__hint">汇合点：多分支汇聚。连线条件写在边上，本节点仅作汇聚。</p>
      <label>汇合类型</label>
      <select
        :value="String(cfg.joinType || 'all')"
        @change="setProp('joinType', ($event.target as HTMLSelectElement).value)"
      >
        <option value="all">全部到达</option>
        <option value="any">任一到达</option>
      </select>
    </template>

    <template v-else-if="type === 'carbonCopy'">
      <label>{{ participantLabel('carbonCopy') }}</label>
      <div class="chip-row" @click="showPart = true">
        <template v-if="partChips.length">
          <span v-for="(c, i) in partChips" :key="`${c}-${i}`" class="chip">{{
            c
          }}</span>
        </template>
        <span v-else class="ph">点击设置</span>
        <button type="button" class="add-btn" @click.stop="showPart = true">+</button>
      </div>
      <PermissionMatrix mode="circulate" />
      <div class="sd-flow-panel__row">
        <span>发送通知</span>
        <SdCheckbox
          :model-value="Boolean(cfg.notify !== false)"
          @update:model-value="setProp('notify', $event)"
        />
      </div>
      <ParticipantModal
        :open="showPart"
        :model-value="String(cfg.assigneeSource || cfg.expression || '')"
        :roles="ctx.catalog.roles"
        :users="ctx.catalog.users"
        :orgs="ctx.catalog.orgs"
        @update:open="showPart = $event"
        @confirm="onPart"
      />
    </template>

    <template v-else-if="type === 'subProcess'">
      <label>子流程编码</label>
      <input
        :value="String(cfg.schemaCode || cfg.calledElement || '')"
        @change="
          setProp('schemaCode', ($event.target as HTMLInputElement).value);
          setProp('calledElement', ($event.target as HTMLInputElement).value)
        "
      />
      <label>{{ participantLabel('subProcess') }}</label>
      <div class="chip-row" @click="showPart = true">
        <template v-if="partChips.length">
          <span v-for="(c, i) in partChips" :key="`${c}-${i}`" class="chip">{{
            c
          }}</span>
        </template>
        <span v-else class="ph">点击设置</span>
        <button type="button" class="add-btn" @click.stop="showPart = true">+</button>
      </div>
      <div class="sd-flow-panel__row">
        <span>等待子流程结束（同步）</span>
        <SdCheckbox
          :model-value="Boolean(cfg.sync || cfg.waitFinish)"
          @update:model-value="
            setProp('sync', $event);
            setProp('waitFinish', $event)
          "
        />
      </div>
      <div class="sd-flow-panel__row">
        <span>发起后自动提交首节点</span>
        <SdCheckbox
          :model-value="Boolean(cfg.finishStartActivity)"
          @update:model-value="setProp('finishStartActivity', $event)"
        />
      </div>
      <button type="button" class="link-btn" @click="showMaps = true">
        数据流转规则
      </button>
      <p class="sd-flow-panel__hint">
        已映射 {{ ((cfg.dataMaps as unknown[]) || []).length }} 条
      </p>
      <DataMapModal
        :open="showMaps"
        :model-value="(cfg.dataMaps as DataMapRow[]) || []"
        @update:open="showMaps = $event"
        @confirm="onMaps"
      />
      <ParticipantModal
        :open="showPart"
        :model-value="String(cfg.assigneeSource || '{Originator}')"
        :roles="ctx.catalog.roles"
        :users="ctx.catalog.users"
        :orgs="ctx.catalog.orgs"
        @update:open="showPart = $event"
        @confirm="onPart"
      />
    </template>

    <template v-else>
      <label>类型</label>
      <input :value="node.type" disabled />
      <p class="sd-flow-panel__hint">未知类型：属性写在 props，可由宿主 Plugin 接管面板。</p>
    </template>

    <label>ID</label>
    <input :value="node.id" disabled />
  </div>
</template>

<style scoped>
.chip-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  margin-bottom: 12px;
  padding: 6px 8px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  cursor: pointer;
  background: #fafafa;
}
.chip {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 4px;
  background: #e8f1ff;
  color: #2d7bff;
  font-size: 12px;
}
.ph {
  flex: 1;
  color: #8f959e;
  font-size: 12px;
}
.add-btn {
  width: 22px;
  height: 22px;
  border: 1px dashed #c9cdd4;
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  cursor: pointer;
}
.link-btn {
  margin-bottom: 8px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid #2d7bff;
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  color: #2d7bff;
  cursor: pointer;
  font: inherit;
}
</style>
