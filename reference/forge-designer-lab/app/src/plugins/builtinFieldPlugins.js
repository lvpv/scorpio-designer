/**
 * playground：把契约 schema 注入 @forge/form-plugins 工厂
 */
import { createBuiltinFieldPlugins as createFromPkg } from '@forge/form-plugins'
import { createField, fieldSpecs, specOf } from '@/form/schema'

/**
 * @returns {import('@forge/designer-core').FieldPlugin[]}
 */
export function createBuiltinFieldPlugins() {
  return createFromPkg({ createField, fieldSpecs, specOf })
}
