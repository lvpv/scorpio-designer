import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)))

/** vuedraggable 默认指向 UMD，会 `import Vue from 'vue'`；改走 ESM 源码 */
const vuedraggableSrc = require.resolve('vuedraggable/src/vuedraggable.js')

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  resolve: {
    dedupe: ['vue'],
    alias: [
      { find: 'vuedraggable', replacement: vuedraggableSrc },
      // 子路径 style 必须写在包名 alias 之前，否则会被包名吞掉
      {
        find: '@scorpio/designer-ui/style.css',
        replacement: path.join(root, 'packages/designer-ui/src/styles/tokens.css'),
      },
      {
        find: '@scorpio/form-designer/style.css',
        replacement: path.join(root, 'packages/form-designer/src/styles/index.css'),
      },
      {
        find: '@scorpio/form-renderer/style.css',
        replacement: path.join(root, 'packages/form-renderer/src/styles/renderer.css'),
      },
      {
        find: '@scorpio/flow-designer/style.css',
        replacement: path.join(root, 'packages/flow-designer/src/styles/designer.css'),
      },
      {
        find: '@scorpio/flow-viewer/style.css',
        replacement: path.join(root, 'packages/flow-viewer/src/styles/viewer.css'),
      },
      {
        find: '@scorpio/form-designer',
        replacement: path.join(root, 'packages/form-designer/src/index.ts'),
      },
      {
        find: '@scorpio/form-renderer',
        replacement: path.join(root, 'packages/form-renderer/src/index.ts'),
      },
      {
        find: '@scorpio/flow-designer',
        replacement: path.join(root, 'packages/flow-designer/src/index.ts'),
      },
      {
        find: '@scorpio/flow-viewer',
        replacement: path.join(root, 'packages/flow-viewer/src/index.ts'),
      },
      {
        find: '@scorpio/flow-geometry',
        replacement: path.join(root, 'packages/flow-geometry/src/index.ts'),
      },
      {
        find: '@scorpio/flow-schema',
        replacement: path.join(root, 'packages/flow-schema/src/index.ts'),
      },
      {
        find: '@scorpio/designer-ui',
        replacement: path.join(root, 'packages/designer-ui/src/index.ts'),
      },
      {
        find: '@scorpio/designer-core',
        replacement: path.join(root, 'packages/designer-core/src/index.ts'),
      },
      {
        find: '@scorpio/plugin-related-form',
        replacement: path.join(
          root,
          'packages/plugin-related-form/src/index.ts',
        ),
      },
    ],
  },
})

