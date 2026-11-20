<script setup>
import { computed, inject } from 'vue'
import { flowRuntimeKey } from '@forge/designer-core'
import ApproverAssigneeForm from '../forms/ApproverAssigneeForm.vue'
import ApproverPermissionForm from '../forms/ApproverPermissionForm.vue'

const runtime = inject(flowRuntimeKey, null)
const Assignee = computed(() => runtime?.ApproverAssigneeForm || ApproverAssigneeForm)
const Permission = computed(() => runtime?.ApproverPermissionForm || ApproverPermissionForm)
</script>

<template>
  <component :is="Assignee" />
  <component :is="Permission" mode="circulate" />
</template>
