import { mockDataSource } from './mock.js'

/**
 * 当前数据源。接入真实后端时只替换这一处赋值。
 * @type {import('./types.js').DesignerDataSource}
 */
export const dataSource = mockDataSource
