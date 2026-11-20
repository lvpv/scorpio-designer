/**
 * 内置字段 → FieldPlugin（schema 工厂由宿主注入，包不绑契约 JSON）
 */
import { createPreviewMap } from './createPreviewMap.js'
import {
  createDefaultFieldInspectors,
  createLayoutFieldInspectors,
} from './createFieldInspectors.js'
import { placementForKey } from './dnd/placementFromKey.js'

/**
 * @param {{
 *   createField: (type: string) => object,
 *   fieldSpecs: Array<{ type?: string, label?: string, group?: string, aliases?: string[] }>,
 *   specOf: (key: string) => object | null,
 *   fallbackPreview?: import('vue').Component,
 * }} deps
 * @returns {import('@forge/designer-core').FieldPlugin[]}
 */
export function createBuiltinFieldPlugins(deps) {
  const { createField, fieldSpecs, specOf, fallbackPreview } = deps
  const { map: SPLIT_PREVIEWS, Default: DefaultPreview } = createPreviewMap(fallbackPreview)
  const defaultInspectors = createDefaultFieldInspectors()
  const layoutInspectors = createLayoutFieldInspectors()

  const seen = new Set()
  const plugins = []

  function toFieldPlugin(type, spec) {
    return {
      type,
      label: spec.label || type,
      group: spec.group || '',
      icon: type,
      publishable: true,
      createDefault: () => createField(type),
      Preview: SPLIT_PREVIEWS[type] || DefaultPreview,
      placement: placementForKey(type),
      inspectors: layoutInspectors[type] || defaultInspectors,
    }
  }

  for (const spec of fieldSpecs) {
    const type = spec.type
    if (!type || seen.has(type))
      continue
    seen.add(type)
    plugins.push(toFieldPlugin(type, spec))
  }

  const aliases = ['userMulti', 'deptMulti', 'orgMulti', 'text']
  for (const alias of aliases) {
    if (seen.has(alias))
      continue
    const resolved = createField(alias).componentKey
    const spec = specOf(resolved) || { type: alias, label: alias }
    seen.add(alias)
    plugins.push({
      ...toFieldPlugin(alias, { ...spec, type: alias, label: spec.label || alias }),
      createDefault: () => createField(alias),
    })
  }

  return plugins
}
