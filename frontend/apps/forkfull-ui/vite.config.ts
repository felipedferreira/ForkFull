import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Fail if the port is taken instead of moving to another one.
  server: { port: 4620, strictPort: true },
  preview: { port: 4621, strictPort: true },
})
