import { markRaw } from 'vue'
import { formRuntimeKey } from '@forge/designer-core'
import { dataSource } from '@/data'
import UserPicker from '@/widgets/UserPicker.vue'
import DeptPicker from '@/widgets/DeptPicker.vue'
import { createField, groupedSpecs } from '@/form/schema'
import { iconForField } from '@/ui/icons'

export function formRuntimeValue() {
  return {
    dataSource,
    UserPicker: markRaw(UserPicker),
    DeptPicker: markRaw(DeptPicker),
    createField,
    groupedSpecs,
    iconForField,
  }
}

export { formRuntimeKey }
