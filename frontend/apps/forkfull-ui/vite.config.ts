import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Fail if the port is taken instead of moving to another one.
  server: { port: 4620, strictPort: true },
  preview: { port: 4621, strictPort: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      // Every source file, so files without tests count as uncovered instead of going missing.
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/testing/**'],
      // On screen, as a page to browse, and as the file CI puts on its summary page.
      reporter: ['text', 'html', ['text', { file: 'coverage.txt', maxCols: 200 }]],
    },
  },
})
