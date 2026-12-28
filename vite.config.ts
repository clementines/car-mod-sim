import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // three.js + r3f + drei form a single ~1.4 MB bundle.
    chunkSizeWarningLimit: 1600,
  },
})
