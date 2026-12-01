import react from '@vitejs/plugin-react'
import { msw } from 'msw/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // worker-only : le plugin sert juste mockServiceWorker.js, on démarre le worker nous-mêmes (src/main.tsx)
  plugins: [react(), msw({ mode: 'worker-only' })],
  server: { port: 5173, strictPort: true },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
