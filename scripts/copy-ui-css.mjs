/**
 * ui 包构建后置脚本：把 tokens.css 复制为 dist/index.css，
 * 供 `@scorpio/ui/style.css` 导出给宿主 / playground 引用。
 */
import { copyFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'packages/ui/src/tokens.css')
const dest = join(root, 'packages/ui/dist/index.css')

if (!existsSync(join(root, 'packages/ui/dist'))) {
  mkdirSync(join(root, 'packages/ui/dist'), { recursive: true })
}
copyFileSync(src, dest)
console.log('copied tokens.css -> dist/index.css')
