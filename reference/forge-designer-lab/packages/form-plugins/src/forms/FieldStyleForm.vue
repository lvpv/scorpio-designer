<script setup>
import { inject } from 'vue'
import { designerKey } from '@forge/designer-core'

const designer = inject(designerKey)
const aligns = [
  { label: '左', value: 'left' },
  { label: '中', value: 'center' },
  { label: '右', value: 'right' },
]
</script>

<template>
  <n-form label-placement="top" size="small" :show-feedback="false">
    <n-form-item label="背景">
      <n-color-picker v-model:value="designer.selected.style.background" :show-alpha="false" />
    </n-form-item>
    <n-form-item label="文字颜色">
      <n-color-picker v-model:value="designer.selected.style.color" :show-alpha="false" />
    </n-form-item>
    <n-form-item label="字号">
      <n-input-number v-model:value="designer.selected.style.fontSize" :min="12" :max="32" style="width: 100%" />
    </n-form-item>
    <n-form-item label="对齐">
      <n-select v-model:value="designer.selected.style.align" :options="aligns" />
    </n-form-item>
    <n-form-item label="边框">
      <n-input v-model:value="designer.selected.style.border" placeholder="1px solid #e6e8eb" />
    </n-form-item>
    <n-form-item label="圆角">
      <n-input-number v-model:value="designer.selected.style.radius" :min="0" :max="24" style="width: 100%" />
    </n-form-item>
    <n-form-item label="内边距">
      <n-input-number v-model:value="designer.selected.style.padding" :min="0" :max="48" style="width: 100%" />
    </n-form-item>
    <n-form-item label="自定义 class">
      <n-input v-model:value="designer.selected.style.className" />
    </n-form-item>
    <div class="switches">
      <label><span>打印隐藏</span><n-switch v-model:value="designer.selected.print.hidden" size="small" /></label>
      <label><span>打印不分页截断</span><n-switch v-model:value="designer.selected.print.breakAvoid" size="small" /></label>
    </div>
  </n-form>
</template>

<style scoped>
.switches { display: grid; gap: 8px; }
label { display: flex; justify-content: space-between; font-size: 12px; }
</style>
