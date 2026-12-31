import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/analysis': 'http://localhost:8000',
      '/trades': 'http://localhost:8000',
      '/profile': 'http://localhost:8000',
      '/uploads': 'http://localhost:8000',
    }
  }
})
