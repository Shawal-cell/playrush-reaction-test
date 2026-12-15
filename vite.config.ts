import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Served from https://shawal-cell.github.io/playrush-reaction-test/
export default defineConfig({
  base: '/playrush-reaction-test/',
  plugins: [react(), tailwindcss()],
})
