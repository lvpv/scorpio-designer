<script setup>
import { inject, ref } from 'vue'
import { flowKey } from '../flowContext'
import { NODE_MENU } from '../flowModel'

const props = defineProps({
  afterId: { type: String, required: true },
  branch: { type: Boolean, default: false },
})
const flow = inject(flowKey)
const open = ref(false)

function add(type) {
  open.value = false
  if (props.branch)
    flow.addBranch(props.afterId)
  else
    flow.insertAfter(props.afterId, type)
}
</script>

<template>
  <n-popover v-model:show="open" trigger="click" placement="right">
    <template #trigger>
      <button class="plus" type="button">+</button>
    </template>
    <div class="menu">
      <button v-if="branch" type="button" @click="add('approver')">添加一条分支</button>
      <template v-else>
        <button v-for="item in NODE_MENU" :key="item.type" type="button" @click="add(item.type)">
          <span>{{ item.label }}</span>
          <em v-if="!item.publishable">不可发布</em>
        </button>
      </template>
    </div>
  </n-popover>
</template>

<style scoped>
.plus {
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 50%;
  background: #0969da;
  color: #fff;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(9, 105, 218, 0.28);
}
.menu {
  display: grid;
  gap: 4px;
  width: 180px;
}
.menu button {
  display: flex;
  justify-content: space-between;
  padding: 7px 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  cursor: pointer;
}
.menu button:hover:not(:disabled) {
  background: #ddf4ff;
}
.menu button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
em {
  color: #9a6700;
  font-size: 11px;
  font-style: normal;
}
</style>
