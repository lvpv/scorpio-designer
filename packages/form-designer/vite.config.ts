import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

const require = createRequire(import.meta.url)
const vuedraggableSrc = require.resolve('vuedraggable/src/vuedraggable.js')

export default defineConfig({
  plugins: [
    vue(),
    dts({
      include: ['src'],
      exclude: ['src/**/*.test.ts'],
      outDir: 'dist',
      rollupTypes: true,
    }),
  ],
  resolve: {
    alias: {
      vuedraggable: vuedraggableSrc,
    },
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'ScorpioFormDesigner',
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: {
      external: ['vue', '@scorpio/designer-core', '@scorpio/designer-ui'],
      output: {
        assetFileNames: 'index.[ext]',
        inlineDynamicImports: true,
      },
    },
    cssCodeSplit: false,
  },
})
