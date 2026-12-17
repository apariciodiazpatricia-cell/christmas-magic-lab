import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Rutas relativas: el build funciona igual en local, en Vercel o en cualquier subcarpeta.
  base: './',
  plugins: [react()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1400,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three'
          if (id.includes('node_modules/@react-three')) return 'r3f'
          if (id.includes('node_modules/framer-motion')) return 'motion'
          if (
            id.includes('node_modules/postprocessing') ||
            id.includes('node_modules/@react-three/postprocessing')
          )
            return 'postprocessing'
        },
      },
    },
  },
  server: {
    port: 5173,
  },
})
