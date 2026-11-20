/**
 * 设计器数据源。组件只依赖这一组方法。
 * 换真实后端时实现同一形状，并在 index.js 里替换导出。
 *
 * @typedef {Object} OptionItem
 * @property {string} label
 * @property {string} value
 *
 * @typedef {Object} UserRecord
 * @property {string} id
 * @property {string} name
 * @property {string} orgId
 * @property {string} [avatarColor]
 * @property {string} [avatar]
 *
 * @typedef {Object} OrgRecord
 * @property {string} id
 * @property {string} name
 * @property {string|null} parentId
 *
 * @typedef {Object} CurrentUserContext
 * @property {string} userId
 * @property {string} userName
 * @property {string} orgId
 * @property {string} orgName
 *
 * @typedef {Object} RegionRecord
 * @property {string} code
 * @property {string} name
 * @property {string|null} parentCode
 * @property {number} level
 *
 * @typedef {Object} RoleRecord
 * @property {string} id
 * @property {string} name
 * @property {string} roleKey
 *
 * @typedef {Object} FormAssetRecord
 * @property {string} formKey
 * @property {string} formName
 * @property {string} formMode
 * @property {string} objectCode
 * @property {Array<{ fieldCode: string, label: string, componentKey: string }>} fields
 *
 * @typedef {Object} ProcessModelRecord
 * @property {string} modelKey
 * @property {string} modelName
 * @property {string} category
 *
 * @typedef {Object} DesignerDataSource
 * @property {string} name
 * @property {(dictType: string) => Promise<OptionItem[]>} listDictItems
 * @property {(keyword?: string) => Promise<UserRecord[]>} listUsers
 * @property {(keyword?: string) => Promise<OrgRecord[]>} listOrgs
 * @property {() => Promise<CurrentUserContext>} [getCurrentUserContext]
 * @property {(parentCode?: string) => Promise<RegionRecord[]>} listRegions
 * @property {(keyword?: string) => Promise<RoleRecord[]>} listRoles
 * @property {() => Promise<FormAssetRecord[]>} listFormAssets
 * @property {() => Promise<ProcessModelRecord[]>} listProcessModels
 */

export {}
