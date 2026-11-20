import { computed, inject, ref, watch } from 'vue'
import { formRuntimeKey } from '@forge/designer-core'

const FALLBACK = [
  { label: '选项一', value: '1', color: '#2D7BFF' },
  { label: '选项二', value: '2', color: '#34C759' },
  { label: '选项三', value: '3', color: '#FF9500' },
]

/**
 * 远程/静态选项加载（经 formRuntime.dataSource）
 */
export function usePreviewOptions(props) {
  const runtime = inject(formRuntimeKey, null)
  const remoteOptions = ref([])

  const staticOptions = computed(() => {
    const options = props.field.props?.options
    if (!Array.isArray(options))
      return []
    return options.map(item => ({
      label: item.label ?? String(item.value ?? ''),
      value: item.value,
      color: item.color,
    }))
  })

  const options = computed(() => {
    if (remoteOptions.value.length)
      return remoteOptions.value
    if (staticOptions.value.length)
      return staticOptions.value
    return FALLBACK
  })

  const selectPlaceholder = computed(
    () => props.field.props?.placeholder || `请选择${props.field.label || ''}`,
  )

  async function loadOptions() {
    remoteOptions.value = []
    const ds = runtime?.dataSource
    if (!ds)
      return
    const componentKey = props.field.componentKey
    if (componentKey === 'dictSelect' && ds.listDictItems) {
      const dictType = props.field.dataSource?.dictType || props.field.props?.dictType || ''
      remoteOptions.value = await ds.listDictItems(dictType)
      return
    }
    if ((componentKey === 'userSelect' || componentKey === 'userMulti' || componentKey === 'createdBy' || componentKey === 'owner') && ds.listUsers) {
      const users = await ds.listUsers()
      remoteOptions.value = users.map(item => ({ label: item.name, value: item.id }))
      return
    }
    if ((componentKey === 'orgTreeSelect' || componentKey === 'deptSelect' || componentKey === 'deptMulti' || componentKey === 'ownerDept' || componentKey === 'orgMulti') && ds.listOrgs) {
      const orgs = await ds.listOrgs()
      remoteOptions.value = orgs.map(item => ({ label: item.name, value: item.id }))
      return
    }
    if ((componentKey === 'regionTreeSelect' || componentKey === 'address') && ds.listRegions) {
      const regions = await ds.listRegions()
      remoteOptions.value = regions.map(item => ({ label: item.name, value: item.code }))
    }
  }

  watch(
    () => [
      props.field.componentKey,
      props.field.props?.dictType,
      props.field.dataSource?.dictType,
      props.field.props?.multiple,
    ],
    loadOptions,
    { immediate: true },
  )

  return { options, selectPlaceholder, remoteOptions, loadOptions }
}
