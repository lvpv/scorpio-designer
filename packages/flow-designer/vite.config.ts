import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { resolve } from 'node:path'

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
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'ScorpioFlowDesigner',
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: {
      external: [
        'vue',
        '@scorpio/flow-schema',
        '@scorpio/flow-geometry',
        '@scorpio/designer-ui',
      ],
      output: {
        assetFileNames: 'index.[ext]',
        inlineDynamicImports: true,
      },
    },
    cssCodeSplit: false,
  },
})
