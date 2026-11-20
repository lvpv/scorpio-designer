<script setup>
import { computed, inject } from 'vue'
import { flowRuntimeKey } from '@forge/designer-core'
import SubProcessForm from '../forms/SubProcessForm.vue'

const runtime = inject(flowRuntimeKey, null)
const Form = computed(() => runtime?.SubProcessForm || SubProcessForm)
</script>

<template>
  <component :is="Form" pane="advanced" />
</template>
