import react from '@vitejs/plugin-react'
import { msw } from 'msw/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), msw({ mode: 'worker-only' })],
  server: { port: 5174, strictPort: true },
  test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'] },
})
