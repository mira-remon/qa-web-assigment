import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    include: ['js/**/*.test.js']
  },
  server: {
    port: 5173,
    open: true
  }
})
