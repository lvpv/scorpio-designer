/**
 * playground：注入契约 schema，装配 createFormDesigner
 */
import { createFormDesigner, devices } from '@forge/form-plugins'
import {
  cloneLeaveSample,
  createField,
  emptyForm,
  ensureForm,
  ensureField,
  specOf,
} from '@/form/schema'

export { devices }

export function useFormDesigner() {
  return createFormDesigner({
    cloneLeaveSample,
    createField,
    emptyForm,
    ensureForm,
    ensureField,
    specOf,
  })
}
