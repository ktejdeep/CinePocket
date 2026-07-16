import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss(), react()],
  base: '/CinePocket/',
  server: {
    host: true,       // expose on local network (→ phone on same WiFi)
    port: 5173,
  },
})
