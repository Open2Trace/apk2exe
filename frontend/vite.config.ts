import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// For GitHub Pages project site (username.github.io/repo-name):
// base must match repo name
export default defineConfig({
  plugins: [react()],
  base: '/apk2exe/',
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      }
    }
  }
})
