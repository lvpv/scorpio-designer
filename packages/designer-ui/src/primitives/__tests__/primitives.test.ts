import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const dir = dirname(fileURLToPath(import.meta.url))

function read(name: string) {
  return readFileSync(join(dir, '..', name), 'utf8')
}

describe('shadcn-style primitives wired into fields', () => {
  it('field components compose primitives', () => {
    const root = join(dir, '../../components')
    expect(readFileSync(join(root, 'SdInput.vue'), 'utf8')).toMatch(/SdInputPrimitive/)
    expect(readFileSync(join(root, 'SdTextarea.vue'), 'utf8')).toMatch(
      /SdTextareaPrimitive/,
    )
    expect(readFileSync(join(root, 'SdNumber.vue'), 'utf8')).toMatch(
      /SdNumberPrimitive/,
    )
    expect(readFileSync(join(root, 'SdSelect.vue'), 'utf8')).toMatch(
      /SdSelectPrimitive/,
    )
    expect(readFileSync(join(root, 'SdDate.vue'), 'utf8')).toMatch(/SdDatePrimitive/)
    expect(readFileSync(join(root, 'SdSwitch.vue'), 'utf8')).toMatch(
      /SdSwitchPrimitive/,
    )
    expect(readFileSync(join(root, 'SdTabs.vue'), 'utf8')).toMatch(
      /SdTabsPrimitive/,
    )
  })

  it('primitives use sd-input / sd-switch token classes', () => {
    expect(read('SdTextareaPrimitive.vue')).toMatch(/sd-input/)
    expect(read('SdSelectPrimitive.vue')).toMatch(/sd-select/)
    expect(read('SdSelectPrimitive.vue')).toMatch(/SelectPortal|Teleport/)
    expect(read('SdDatePrimitive.vue')).toMatch(/sd-date/)
    expect(read('SdDatePrimitive.vue')).toMatch(/PopoverPortal|Teleport/)
    expect(read('SdSwitchPrimitive.vue')).toMatch(/sd-switch/)
    expect(read('SdTabsPrimitive.vue')).toMatch(/sd-tabs-primitive/)
    expect(read('SdTabsPrimitive.vue')).toMatch(/segment/)
  })

  it('SdPagination exposes EP-like API and tritium layout', () => {
    const src = read('SdPagination.vue')
    expect(src).toMatch(/update:page/)
    expect(src).toMatch(/update:pageSize/)
    expect(src).toMatch(/pageSizes/)
    expect(src).toMatch(/共 \{\{ total \}\} 条/)
    expect(src).toMatch(/条\/页/)
    expect(src).toMatch(/sd-pagination/)
  })
})
