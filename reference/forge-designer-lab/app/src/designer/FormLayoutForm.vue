<script setup>
import { inject } from 'vue'
import { designerKey } from './designerContext'

const designer = inject(designerKey)
const openModes = [
  { label: '弹窗', value: 'modal' },
  { label: '抽屉', value: 'drawer' },
  { label: '页面', value: 'page' },
]
const placements = [
  { label: '右侧', value: 'right' },
  { label: '左侧', value: 'left' },
]
const sizes = [
  { label: '小', value: 'small' },
  { label: '中', value: 'medium' },
  { label: '大', value: 'large' },
]
const labelPlacements = [
  { label: '左侧', value: 'left' },
  { label: '顶部', value: 'top' },
]
const aligns = [
  { label: '左', value: 'left' },
  { label: '右', value: 'right' },
]
</script>

<template>
  <n-form label-placement="top" size="small" :show-feedback="false">
    <n-form-item label="打开方式">
      <n-select v-model:value="designer.schema.layout.formOpenMode" :options="openModes" />
    </n-form-item>
    <n-form-item label="弹窗宽度">
      <n-input v-model:value="designer.schema.layout.modalWidth" />
    </n-form-item>
    <n-form-item label="抽屉方向">
      <n-select v-model:value="designer.schema.layout.drawerPlacement" :options="placements" />
    </n-form-item>
    <n-form-item label="列数">
      <div class="presets">
        <button
          v-for="count in [1, 2, 3, 4]"
          :key="count"
          type="button"
          :class="{ on: designer.schema.layout.columns === count }"
          @click="designer.schema.layout.columns = count"
        >
          {{ count }}
        </button>
      </div>
      <n-input-number v-model:value="designer.schema.layout.columns" :min="1" :max="12" style="width: 100%" />
    </n-form-item>
    <n-form-item label="尺寸">
      <n-select v-model:value="designer.schema.layout.size" :options="sizes" />
    </n-form-item>
    <n-form-item label="标签位置">
      <n-select v-model:value="designer.schema.layout.labelPlacement" :options="labelPlacements" />
    </n-form-item>
    <n-form-item label="标签对齐">
      <n-select v-model:value="designer.schema.layout.labelAlign" :options="aligns" />
    </n-form-item>
    <n-form-item label="标签宽度">
      <n-input v-model:value="designer.schema.layout.labelWidth" />
    </n-form-item>
    <n-form-item label="行间距">
      <n-input-number v-model:value="designer.schema.layout.rowGap" :min="0" :max="48" style="width: 100%" />
    </n-form-item>
    <n-form-item label="列间距">
      <n-input-number v-model:value="designer.schema.layout.columnGap" :min="0" :max="48" style="width: 100%" />
    </n-form-item>
    <label class="switch"><span>字段过多时折叠</span><n-switch v-model:value="designer.schema.layout.collapseOverflow" size="small" /></label>
    <n-form-item v-if="designer.schema.layout.collapseOverflow" label="默认显示字段数">
      <n-input-number v-model:value="designer.schema.layout.visibleFieldCount" :min="1" :max="50" style="width: 100%" />
    </n-form-item>
  </n-form>
</template>

<style scoped>
.presets { display: flex; gap: 6px; margin-bottom: 8px; }
.presets button { height: 28px; padding: 0 10px; border: 1px solid #e6e8eb; border-radius: 6px; background: #fff; cursor: pointer; }
.presets button.on { border-color: #1677ff; color: #1677ff; }
.switch { display: flex; justify-content: space-between; margin: 8px 0; font-size: 12px; }
</style>
