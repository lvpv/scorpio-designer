<script setup>
import { computed, inject } from 'vue'
import Icon from '@/ui/Icon.vue'
import { designerKey } from './designerContext'
import './inspectorForm.css'

const designer = inject(designerKey)

const viewModes = [
  { label: '用户根据角色权限查看数据', value: 'role' },
  { label: '所有人可查看', value: 'all' },
  { label: '仅本人可查看', value: 'self' },
]

/** 线性图标 key（ICONS），禁止 emoji（DESIGN §7.3） */
const FORM_ICONS = [
  'form', 'file', 'list', 'layout', 'title',
  'rate', 'image', 'tabs', 'subtable', 'setting',
]

const capacity = computed(() => {
  const used = designer.fieldCount || 0
  const max = 200
  return {
    used,
    max,
    percent: Math.min(100, Math.round((used / max) * 100)),
  }
})

function setIcon(icon) {
  designer.commitBefore()
  designer.schema.icon = icon
}
</script>

<template>
  <div class="inspector-skin" @focusin="designer.commitBefore()">
    <div class="inspector-skin__body">
      <n-form label-placement="top" size="small" :show-feedback="false">
        <p class="inspector-skin__section">基本信息</p>
        <n-form-item label="表单编码">
          <n-input v-model:value="designer.schema.formKey" disabled />
        </n-form-item>
        <n-form-item label="表单名称">
          <n-input v-model:value="designer.schema.formName" />
        </n-form-item>
        <n-form-item label="表单描述">
          <n-input v-model:value="designer.schema.description" type="textarea" :rows="2" placeholder="可选" />
        </n-form-item>
        <n-form-item label="所属分组">
          <n-input v-model:value="designer.schema.groupName" placeholder="未分组" />
        </n-form-item>
        <n-form-item label="图标">
          <div class="icons">
            <button
              v-for="icon in FORM_ICONS"
              :key="icon"
              type="button"
              class="icon-btn"
              :class="{ on: designer.schema.icon === icon }"
              :title="icon"
              @click="setIcon(icon)"
            >
              <Icon :name="icon" :size="14" />
            </button>
          </div>
        </n-form-item>

        <p class="inspector-skin__section">数据与权限</p>
        <n-form-item label="数据标题">
          <n-select
            v-model:value="designer.schema.dataTitleField"
            clearable
            placeholder="选择字段作为列表标题"
            :options="designer.schema.components.map(item => ({
              label: item.label,
              value: item.fieldBinding?.fieldCode || item.id,
            }))"
          />
        </n-form-item>
        <n-form-item label="数据查看权限">
          <n-select v-model:value="designer.schema.viewPermissionMode" :options="viewModes" />
        </n-form-item>
        <n-form-item label="打开方式">
          <n-select
            v-model:value="designer.schema.layout.formOpenMode"
            :options="[
              { label: '弹窗', value: 'modal' },
              { label: '抽屉', value: 'drawer' },
              { label: '页面', value: 'page' },
            ]"
          />
        </n-form-item>
        <n-form-item label="表单控件容量">
          <div class="cap">
            <n-progress type="line" :percentage="capacity.percent" :height="6" :show-indicator="false" />
            <span>{{ capacity.used }} / {{ capacity.max }}（{{ capacity.percent }}%）</span>
          </div>
        </n-form-item>

        <p class="inspector-skin__section">行为开关</p>
        <div class="switches">
          <label><span>树形展示</span><n-switch v-model:value="designer.schema.treeDisplay" size="small" /></label>
          <label><span>单表模式</span><n-switch v-model:value="designer.schema.singleTableMode" size="small" disabled /></label>
          <label><span>操作日志</span><n-switch v-model:value="designer.schema.behavior.enableOpLog" size="small" /></label>
          <label><span>评论</span><n-switch v-model:value="designer.schema.behavior.enableComment" size="small" /></label>
          <label><span>任务提醒</span><n-switch v-model:value="designer.schema.behavior.enableRemind" size="small" /></label>
          <label><span>电脑端显示</span><n-switch v-model:value="designer.schema.behavior.showOnPc" size="small" /></label>
          <label><span>移动端显示</span><n-switch v-model:value="designer.schema.behavior.showOnMobile" size="small" /></label>
          <label><span>显示提交按钮</span><n-switch v-model:value="designer.schema.buttons.showSubmit" size="small" /></label>
          <label><span>显示取消按钮</span><n-switch v-model:value="designer.schema.buttons.showCancel" size="small" /></label>
        </div>
      </n-form>
    </div>
  </div>
</template>

<style scoped>
.icons {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: var(--radius-xs);
  background: #fff;
  color: var(--text-secondary);
  cursor: pointer;
  transition: border-color 120ms var(--ease), background 120ms var(--ease), color 120ms var(--ease);
}
.icon-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}
.icon-btn.on {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
}
.cap {
  display: grid;
  gap: 6px;
  width: 100%;
}
.cap span {
  color: var(--text-tertiary);
  font-size: 12px;
}
</style>
