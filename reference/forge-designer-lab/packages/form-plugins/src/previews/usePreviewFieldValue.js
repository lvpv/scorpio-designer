import { computed, inject } from 'vue'
import { designerKey } from '@forge/designer-core'

/**
 * 字段预览态双向值 + 设计态锁定
 */
export function usePreviewFieldValue(props) {
  const designer = inject(designerKey, null)
  const key = computed(() => props.field.componentKey)
  const locked = computed(() => props.designing || !!props.field.readonly)
  const placeholder = computed(() => props.field.props?.placeholder || `请输入${props.field.label || ''}`)
  const selectPlaceholder = computed(() => props.field.props?.placeholder || `请选择${props.field.label || ''}`)

  const fieldValue = computed({
    get() {
      const store = designer?.previewValues
      if (!store)
        return null
      const v = store[props.field.id]
      return v === undefined ? null : v
    },
    set(v) {
      designer?.setPreviewValue?.(props.field.id, v)
    },
  })

  return { designer, key, locked, placeholder, selectPlaceholder, fieldValue }
}
