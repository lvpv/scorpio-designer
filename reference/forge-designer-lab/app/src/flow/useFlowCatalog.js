import { onMounted, ref } from 'vue'
import { dataSource } from '@/data'

export function useFlowCatalog() {
  const users = ref([])
  const roles = ref([])
  const forms = ref([])
  const orgs = ref([])
  const processes = ref([])

  async function loadOrgs() {
    if (orgs.value.length)
      return orgs.value
    orgs.value = await dataSource.listOrgs()
    return orgs.value
  }

  onMounted(async () => {
    const [userRows, roleRows, formRows, orgRows, processRows] = await Promise.all([
      dataSource.listUsers(),
      dataSource.listRoles(),
      dataSource.listFormAssets(),
      dataSource.listOrgs(),
      dataSource.listProcessModels(),
    ])
    users.value = userRows
    roles.value = roleRows
    forms.value = formRows
    orgs.value = orgRows
    processes.value = processRows
  })

  return { users, roles, forms, orgs, processes, loadOrgs }
}
