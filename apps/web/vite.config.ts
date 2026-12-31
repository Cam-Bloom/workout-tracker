import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  // Sends these to the API on your own computer. On Vercel, vercel.json does it.
  // Better Auth checks the address you're on, so it has to stay the same.
  server: { proxy: { '/api': { target: 'http://localhost:3001', changeOrigin: false } } },
  // Only the browser tests use this. Another number, so they still work while you're running the app.
  preview: { proxy: { '/api': { target: 'http://localhost:3002', changeOrigin: false } } },
  build: {
    // The first browsers with light-dark(). For older ones Vite rewrites it, and then the resting
    // screen can't use the light colours when your phone's in dark mode.
    cssTarget: ['safari17.5', 'chrome123', 'firefox120'],
  },
})
