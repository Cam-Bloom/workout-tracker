import { reactRouter } from '@react-router/dev/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  build: {
    // The first browsers with light-dark(). For older ones Vite rewrites it, and then the resting
    // screen can't use the light colours when your phone's in dark mode.
    cssTarget: ['safari17.5', 'chrome123', 'firefox120'],
  },
})
