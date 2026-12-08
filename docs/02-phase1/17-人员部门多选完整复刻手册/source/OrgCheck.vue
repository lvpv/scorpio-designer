<script setup lang="ts">
/**
 * 组织面板内复选框。16×16，选中底 #107fff，白勾。
 * 不依赖 reka-ui / shadcn / SdIcon。
 */
withDefaults(
  defineProps<{
    modelValue?: boolean
    disabled?: boolean
  }>(),
  { modelValue: false, disabled: false },
)
</script>

<template>
  <span
    class="sd-org-check"
    :class="{ 'is-disabled': disabled }"
    :data-state="modelValue ? 'checked' : 'unchecked'"
    role="presentation"
  >
    <span class="sd-org-check__control" aria-hidden="true">
      <svg
        v-if="modelValue"
        class="sd-org-ico"
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  </span>
</template>
