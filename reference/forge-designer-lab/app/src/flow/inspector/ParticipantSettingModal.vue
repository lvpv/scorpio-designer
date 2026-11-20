<script setup>
/** 兼容层：实现已迁至 @forge/flow-plugins */
import Impl from '@forge/flow-plugins/forms/ParticipantSettingModal.vue'
</script>
<template>
  <Impl v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData || {}" />
    </template>
  </Impl>
</template>
