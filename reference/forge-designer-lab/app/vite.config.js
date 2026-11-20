import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))

const appRoot = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [vue()],
  resolve: {
    // packages 源码经 alias 直达时，peer 依赖从 app/node_modules 解析
    dedupe: ['vue', 'vuedraggable'],
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      vuedraggable: `${appRoot}/node_modules/vuedraggable/src/vuedraggable.js`,
      '@forge/flow-geometry': `${root}/packages/flow-geometry/src/index.ts`,
      '@forge/designer-core': `${root}/packages/designer-core/src/index.ts`,
      '@forge/form-schema': `${root}/packages/form-schema/src/index.ts`,
      '@forge/flow-schema': `${root}/packages/flow-schema/src/index.ts`,
      '@forge/form-plugins/previews': `${root}/packages/form-plugins/src/previews`,
      '@forge/form-plugins/forms': `${root}/packages/form-plugins/src/forms`,
      '@forge/form-plugins/inspectors': `${root}/packages/form-plugins/src/inspectors`,
      '@forge/form-plugins': `${root}/packages/form-plugins/src/index.ts`,
      '@forge/flow-plugins/views': `${root}/packages/flow-plugins/src/views`,
      '@forge/flow-plugins/forms': `${root}/packages/flow-plugins/src/forms`,
      '@forge/flow-plugins/inspectors': `${root}/packages/flow-plugins/src/inspectors`,
      '@forge/flow-plugins': `${root}/packages/flow-plugins/src/index.ts`,
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5175,
    strictPort: true,
    fs: {
      allow: [root],
    },
  },
})
