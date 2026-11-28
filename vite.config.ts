import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Where the "Open Orbit" buttons point. Baked in at build time so the site
  // has no runtime configuration.
  define: {
    'import.meta.env.VITE_APP_URL': JSON.stringify('https://orbit-jade-eight.vercel.app/app'),
  },
})
