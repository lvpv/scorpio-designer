/** @type {import('./types.js').DesignerDataSource} */
export const mockDataSource = {
  name: 'mock',

  async listDictItems(dictType) {
    const catalogs = {
      leave_type: [
        { label: '年假', value: 'annual' },
        { label: '事假', value: 'personal' },
        { label: '病假', value: 'sick' },
      ],
      yes_no: [
        { label: '是', value: 'Y' },
        { label: '否', value: 'N' },
      ],
    }
    return catalogs[dictType] ? [...catalogs[dictType]] : []
  },

  async listUsers(keyword = '') {
    return filterBy(users, keyword, item => item.name)
  },

  async listOrgs(keyword = '') {
    return filterBy(orgs, keyword, item => item.name)
  },

  /** 当前登录人所属部门（人员/部门「我的部门」页签） */
  async getCurrentUserContext() {
    return {
      userId: '1002',
      userName: '李强',
      orgId: 'org-rd',
      orgName: '研发部',
    }
  },

  async listRegions(parentCode = '') {
    if (!parentCode)
      return regions.filter(item => item.parentCode == null)
    return regions.filter(item => item.parentCode === parentCode)
  },

  async listRoles(keyword = '') {
    return filterBy(roles, keyword, item => `${item.name} ${item.roleKey}`)
  },

  async listFormAssets() {
    return formAssets.map(item => ({ ...item, fields: item.fields.map(field => ({ ...field })) }))
  },

  async listProcessModels() {
    return processModels.map(item => ({ ...item }))
  },
}

const AVATAR_COLORS = ['#2970ff', '#34c759', '#ff9500', '#8b5cf6', '#f54a45', '#00b8a9', '#5b8ff9']

function svgAvatar(letter, bg) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="8" fill="${bg}"/><text x="32" y="40" text-anchor="middle" fill="#fff" font-size="28" font-family="PingFang SC,sans-serif">${letter}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const users = [
  { id: '1001', name: '张敏', orgId: 'org-hr', avatarColor: AVATAR_COLORS[0], gender: '女', email: 'zhangmin@forge.local', mobile: '13800001001', employeeNo: 'E1001', position: '人事专员', joinDate: '2021-03-12', department: '人事部', avatar: svgAvatar('敏', AVATAR_COLORS[0]) },
  { id: '1002', name: '李强', orgId: 'org-rd', avatarColor: AVATAR_COLORS[1], gender: '男', email: 'liqiang@forge.local', mobile: '13800001002', employeeNo: 'E1002', position: '研发经理', joinDate: '2019-06-01', department: '研发部', avatar: svgAvatar('强', AVATAR_COLORS[1]) },
  { id: '1003', name: '王磊', orgId: 'org-rd', avatarColor: AVATAR_COLORS[2], gender: '男', email: 'wanglei@forge.local', mobile: '13800001003', employeeNo: 'E1003', position: '后端工程师', joinDate: '2020-08-20', department: '研发部', avatar: svgAvatar('磊', AVATAR_COLORS[2]) },
  { id: '1004', name: '陈雨', orgId: 'org-rd-fe', avatarColor: AVATAR_COLORS[3], gender: '女', email: 'chenyu@forge.local', mobile: '13800001004', employeeNo: 'E1004', position: '前端工程师', joinDate: '2022-01-10', department: '前端组', avatar: svgAvatar('雨', AVATAR_COLORS[3]) },
  { id: '1005', name: '赵沙', orgId: 'org-rd-fe', avatarColor: AVATAR_COLORS[4], gender: '女', email: 'zhaosha@forge.local', mobile: '13800001005', employeeNo: 'E1005', position: '前端工程师', joinDate: '2022-05-18', department: '前端组', avatar: svgAvatar('沙', AVATAR_COLORS[4]) },
  { id: '1006', name: '周飞', orgId: 'org-rd-be', avatarColor: AVATAR_COLORS[5], gender: '男', email: 'zhoufei@forge.local', mobile: '13800001006', employeeNo: 'E1006', position: '后端工程师', joinDate: '2021-11-02', department: '后端组', avatar: svgAvatar('飞', AVATAR_COLORS[5]) },
  { id: '1007', name: '吴倩', orgId: 'org-hr', avatarColor: AVATAR_COLORS[6], gender: '女', email: 'wuqian@forge.local', mobile: '13800001007', employeeNo: 'E1007', position: '招聘主管', joinDate: '2018-04-09', department: '人事部', avatar: svgAvatar('倩', AVATAR_COLORS[6]) },
  { id: '1008', name: '郑凯', orgId: 'org-ops', avatarColor: AVATAR_COLORS[0], gender: '男', email: 'zhengkai@forge.local', mobile: '13800001008', employeeNo: 'E1008', position: '运维工程师', joinDate: '2020-02-14', department: '运维部', avatar: svgAvatar('凯', AVATAR_COLORS[0]) },
  { id: '1009', name: '孙悦', orgId: 'org-ops', avatarColor: AVATAR_COLORS[1], gender: '女', email: 'sunyue@forge.local', mobile: '13800001009', employeeNo: 'E1009', position: '运维工程师', joinDate: '2023-01-05', department: '运维部', avatar: svgAvatar('悦', AVATAR_COLORS[1]) },
  { id: '1010', name: '钱程', orgId: 'org-fin', avatarColor: AVATAR_COLORS[2], gender: '男', email: 'qiancheng@forge.local', mobile: '13800001010', employeeNo: 'E1010', position: '财务分析', joinDate: '2021-09-28', department: '财务部', avatar: svgAvatar('程', AVATAR_COLORS[2]) },
]

const orgs = [
  { id: 'org-root', name: 'Forge 示例公司', parentId: null },
  { id: 'org-rd', name: '研发部', parentId: 'org-root' },
  { id: 'org-rd-fe', name: '前端组', parentId: 'org-rd' },
  { id: 'org-rd-be', name: '后端组', parentId: 'org-rd' },
  { id: 'org-hr', name: '人事部', parentId: 'org-root' },
  { id: 'org-ops', name: '运维部', parentId: 'org-root' },
  { id: 'org-fin', name: '财务部', parentId: 'org-root' },
  { id: 'org-mkt', name: '市场部', parentId: 'org-root' },
]

const regions = [
  { code: '110000', name: '北京市', parentCode: null, level: 1 },
  { code: '110100', name: '市辖区', parentCode: '110000', level: 2 },
  { code: '310000', name: '上海市', parentCode: null, level: 1 },
]

const roles = [
  { id: 'role-manager', name: '部门主管', roleKey: 'dept_manager' },
  { id: 'role-hr', name: '人事专员', roleKey: 'hr' },
]

const formAssets = [
  {
    formKey: 'leave_apply',
    formName: '请假申请',
    formMode: 'BUSINESS_OBJECT_FORM',
    objectCode: 'leave',
    fields: [
      { fieldCode: 'reason', label: '请假事由', componentKey: 'input' },
      { fieldCode: 'days', label: '请假天数', componentKey: 'number' },
      { fieldCode: 'leaveType', label: '请假类型', componentKey: 'dictSelect' },
      { fieldCode: 'dateRange', label: '起止日期', componentKey: 'daterange' },
      { fieldCode: 'handlers', label: '处理人员', componentKey: 'userMulti' },
      { fieldCode: 'dept', label: '所属部门', componentKey: 'deptSelect' },
    ],
  },
  {
    formKey: 'ticket_fault',
    formName: '故障处理工单',
    formMode: 'BUSINESS_OBJECT_FORM',
    objectCode: 'ticket',
    fields: [
      { fieldCode: 'F0000031', label: '故障编号', componentKey: 'input' },
      { fieldCode: 'F0000032', label: '故障类型', componentKey: 'radio' },
      { fieldCode: 'F0000001', label: '故障所属区域', componentKey: 'input' },
      { fieldCode: 'F0000002', label: '故障所属分局', componentKey: 'deptSelect' },
      { fieldCode: 'F0000003', label: '故障所属部门', componentKey: 'deptSelect' },
      { fieldCode: 'F0000028', label: '故障处理人员', componentKey: 'userMulti' },
      { fieldCode: 'F0000040', label: '所属部门', componentKey: 'deptSelect' },
      { fieldCode: 'F0000029', label: '故障处理是否合格', componentKey: 'radio' },
      { fieldCode: 'F0000030', label: '不合格原因', componentKey: 'textarea' },
    ],
  },
]

const processModels = [
  { modelKey: 'leave_approval', modelName: '请假审批', category: '人事', formKey: 'leave_apply' },
  { modelKey: 'expense_approval', modelName: '报销审批', category: '财务', formKey: 'leave_apply' },
  { modelKey: 'ticket_fault', modelName: '故障处理工单', category: '运维', formKey: 'ticket_fault' },
]

function filterBy(list, keyword, textOf) {
  const text = String(keyword || '').trim().toLowerCase()
  const matched = text
    ? list.filter(item => textOf(item).toLowerCase().includes(text))
    : list
  return matched.map(item => ({ ...item }))
}
