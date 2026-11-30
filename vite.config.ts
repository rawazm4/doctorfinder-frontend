import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The browser calls /backend/*, and Vite forwards it to Spring Boot. The prefix keeps API paths
// such as /doctors from clashing with website pages.
const backend = process.env.BACKEND_URL ?? 'http://localhost:8080'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true, // the backend only allows this address
    proxy: {
      '/backend': { target: backend, changeOrigin: true, rewrite: (path) => path.replace(/^\/backend/, '') },
    },
  },
})
