import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const root = path.resolve(fileURLToPath(new URL('../..', import.meta.url)))
const vuedraggableSrc = require.resolve('vuedraggable/src/vuedraggable.js')

export default defineConfig({
  plugins: [vue()],
  resolve: {
    dedupe: ['vue'],
    alias: [
      { find: '@', replacement: path.resolve(fileURLToPath(new URL('./src', import.meta.url))) },
      { find: 'vuedraggable', replacement: vuedraggableSrc },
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
        find: '@scorpio/form-designer',
        replacement: path.join(root, 'packages/form-designer/src/index.ts'),
      },
      {
        find: '@scorpio/form-renderer',
        replacement: path.join(root, 'packages/form-renderer/src/index.ts'),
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
        replacement: path.join(root, 'packages/plugin-related-form/src/index.ts'),
      },
    ],
  },
  server: {
    host: '127.0.0.1',
    port: 5180,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
})
