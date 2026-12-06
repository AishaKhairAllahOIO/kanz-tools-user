import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import path from 'node:path'

export default defineConfig(({ mode }) => {
  const useMock = loadEnv(mode, process.cwd(), 'VITE_').VITE_USE_MOCK?.toLowerCase() === 'true'
  const aliases: Record<string, string> = {
      '@': path.resolve(__dirname, 'src'),
      '@app': path.resolve(__dirname, 'src/app'),
      '@shared': path.resolve(__dirname, 'src/shared'),
      '@features': path.resolve(__dirname, 'src/features'),
      '@assets': path.resolve(__dirname, 'src/assets'),
      '@mock': path.resolve(__dirname, 'src/mock'),
  }
  // Without mock mode the demo photos must not end up in the build: swap them for an empty stand-in.
  const photosAlias = useMock ? [] : [{ find: /^@mock\/photos$/, replacement: path.resolve(__dirname, 'src/mock/photos.empty.ts') }]

  return {
  plugins: [react()],
  resolve: {
    alias: [...photosAlias, ...Object.entries(aliases).map(([find, replacement]) => ({ find, replacement }))],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined
          if (/react-dom|[\\/]react[\\/]|scheduler|react-router/.test(id)) return 'vendor-react'
          if (/@tanstack/.test(id)) return 'vendor-query'
          if (/i18next/.test(id)) return 'vendor-i18n'
          if (/zod/.test(id)) return 'vendor-zod'
          if (/leaflet/.test(id)) return 'vendor-leaflet'
          return undefined
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
}
})
