import { defineConfig } from 'vite'
import path from 'path'

export default defineConfig({
  base: './',
  publicDir: 'src/static',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  build: {
    outDir: 'dist/h5',
    emptyOutDir: true
  }
})
