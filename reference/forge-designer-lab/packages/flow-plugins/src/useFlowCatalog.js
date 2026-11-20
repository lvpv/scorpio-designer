import { inject, onMounted, ref } from 'vue'
import { flowRuntimeKey } from '@forge/designer-core'

/**
 * 流程目录数据：经 flowRuntime.dataSource 拉取
 */
export function useFlowCatalog() {
  const runtime = inject(flowRuntimeKey, null)
  const ds = runtime?.dataSource
  const users = ref([])
  const roles = ref([])
  const forms = ref([])
  const orgs = ref([])
  const processes = ref([])

  async function loadOrgs() {
    if (orgs.value.length)
      return orgs.value
    if (ds?.listOrgs)
      orgs.value = await ds.listOrgs()
    return orgs.value
  }

  onMounted(async () => {
    if (!ds)
      return
    const [userRows, roleRows, formRows, orgRows, processRows] = await Promise.all([
      ds.listUsers?.() || [],
      ds.listRoles?.() || [],
      ds.listFormAssets?.() || [],
      ds.listOrgs?.() || [],
      ds.listProcessModels?.() || [],
    ])
    users.value = userRows
    roles.value = roleRows
    forms.value = formRows
    orgs.value = orgRows
    processes.value = processRows
  })

  return { users, roles, forms, orgs, processes, loadOrgs }
}
