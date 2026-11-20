<script setup>
import { inject } from 'vue'
import { designerKey } from './designerContext'

const designer = inject(designerKey)
</script>

<template>
  <n-form label-placement="top" size="small" :show-feedback="false">
    <n-form-item label="内边距">
      <n-input-number v-model:value="designer.schema.style.padding" :min="0" :max="64" style="width: 100%" />
    </n-form-item>
    <n-form-item label="背景">
      <n-color-picker v-model:value="designer.schema.style.background" :show-alpha="false" />
    </n-form-item>
    <n-form-item label="圆角">
      <n-input-number v-model:value="designer.schema.style.radius" :min="0" :max="24" style="width: 100%" />
    </n-form-item>
    <n-form-item label="标签颜色">
      <n-color-picker v-model:value="designer.schema.style.labelColor" :show-alpha="false" />
    </n-form-item>
    <n-form-item label="自定义 class">
      <n-input v-model:value="designer.schema.style.className" />
    </n-form-item>
  </n-form>
</template>
