import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/auth': 'http://localhost:8000',
      '/products': {
        target: 'http://localhost:8000',
        // Let direct page loads such as /products/2 reach Vite's SPA fallback.
        // Axios API requests ask for JSON and continue to the FastAPI proxy.
        bypass: (request) => request.headers.accept?.includes('text/html') ? request.url : undefined,
      },
      '/me': 'http://localhost:8000',
      '/trackings': 'http://localhost:8000',
    },
  },
})
