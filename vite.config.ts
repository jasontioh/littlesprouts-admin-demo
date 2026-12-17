import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Actions sets GITHUB_PAGES=true so assets resolve under /<repo>/.
declare const process: { env: Record<string, string | undefined> }

export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/littlesprouts-admin-demo/' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
})
