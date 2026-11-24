import { describe, expect, it } from 'vitest'
import {
  isImageFile,
  registerFileType,
  resolveFileType,
} from '../fileTypes'

describe('fileTypes', () => {
  it('maps image / office / unknown by extension', () => {
    expect(resolveFileType('a.png').preview).toBe('image')
    expect(resolveFileType('a.png').icon).toBe('fileImage')
    expect(resolveFileType('doc.pdf').kind).toBe('pdf')
    expect(resolveFileType('sheet.xlsx').icon).toBe('fileExcel')
    expect(resolveFileType('weird.xyz').icon).toBe('fileUnknown')
    expect(resolveFileType('weird.xyz').preview).toBe(false)
  })

  it('falls back to mime when extension missing', () => {
    expect(resolveFileType('blob', 'image/png').preview).toBe('image')
    expect(resolveFileType('blob', 'application/pdf').kind).toBe('pdf')
  })

  it('allows host registerFileType override', () => {
    registerFileType('dwg', {
      kind: 'cad',
      icon: 'fileUnknown',
      preview: 'adapter',
    })
    expect(resolveFileType('plan.dwg').kind).toBe('cad')
    expect(resolveFileType('plan.dwg').preview).toBe('adapter')
  })

  it('isImageFile helper', () => {
    expect(isImageFile('x.JPG')).toBe(true)
    expect(isImageFile('x.txt')).toBe(false)
  })
})
