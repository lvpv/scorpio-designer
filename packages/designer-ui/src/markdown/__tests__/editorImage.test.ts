import { describe, expect, it, vi } from 'vitest'
import {
  filterImageFiles,
  isPersistableImageUrl,
  normalizeImageUploadFile,
  resolveImageSrc,
} from '../editorImage'

describe('editorImage', () => {
  it('rejects blob urls for persistence', () => {
    expect(isPersistableImageUrl('blob:http://localhost/1')).toBe(false)
    expect(isPersistableImageUrl('https://cdn.example/a.png')).toBe(true)
    expect(isPersistableImageUrl('data:image/png;base64,aaa')).toBe(true)
    expect(
      isPersistableImageUrl(
        'http://127.0.0.1:9000/b/a.png?X-Amz-Signature=abc',
      ),
    ).toBe(true)
  })

  it('filters image files by mime/name', () => {
    const files = [
      new File([new Uint8Array([1])], 'a.png', { type: 'image/png' }),
      new File([new Uint8Array([1])], 'b.txt', { type: 'text/plain' }),
    ]
    expect(filterImageFiles(files).map((f) => f.name)).toEqual(['a.png'])
  })

  it('normalizes clipboard image name to match mime / magic bytes', async () => {
    const raw = new File([new Uint8Array([1, 2, 3])], 'image', {
      type: 'image/png',
    })
    const next = await normalizeImageUploadFile(raw)
    expect(next.name).toBe('image.png')
    expect(next.type).toBe('image/png')

    // JPEG 内容却叫 image.png（微信/QQ 粘贴常见）
    const jpegHeader = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10])
    const mismatch = new File([jpegHeader], 'image.png', {
      type: 'image/png',
    })
    const fixed = await normalizeImageUploadFile(mismatch)
    expect(fixed.name).toBe('image.jpg')
    expect(fixed.type).toBe('image/jpeg')
  })

  it('uses adapters.upload and ignores blob results', async () => {
    const file = new File([new Uint8Array([1, 2, 3])], 'x.png', {
      type: 'image/png',
    })
    const upload = vi
      .fn()
      .mockResolvedValueOnce({
        uid: '1',
        name: 'x.png',
        url: 'blob:http://bad',
      })
      .mockResolvedValueOnce({
        uid: '2',
        name: 'x.png',
        url: 'https://files.example/x.png',
      })

    const bad = await resolveImageSrc(file, upload)
    // blob 被拒后走 data URL 兜底
    expect(bad?.src.startsWith('data:')).toBe(true)

    const ok = await resolveImageSrc(file, upload)
    expect(ok).toEqual({
      src: 'https://files.example/x.png',
      alt: 'x.png',
    })
  })
})
