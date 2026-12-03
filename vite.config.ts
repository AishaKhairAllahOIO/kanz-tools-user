import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    // The backend allows exactly this origin (CORS_ORIGINS=http://localhost:5173). If the port were
    // taken, Vite would silently move to 5174 and every API call would fail with a CORS error.
    port: 5173,
    strictPort: true,
  },
})
