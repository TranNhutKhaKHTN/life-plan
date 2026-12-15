import { defineConfig } from 'vite'
import { resolve } from 'node:path'

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        finance: resolve(__dirname, 'finance.html'),
        ideas: resolve(__dirname, 'ideas.html'),
        plan: resolve(__dirname, 'plan.html'),
        channel: resolve(__dirname, 'channel.html'),
        priority: resolve(__dirname, 'priority.html'),
      },
    },
  },
})
