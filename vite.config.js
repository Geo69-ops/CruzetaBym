import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import sharePages from './scripts/share-pages.js'

export default defineConfig({
  plugins: [react(), sharePages()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
  },
})
