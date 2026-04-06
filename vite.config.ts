import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/NuclearRepo/',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/mathjs')) return 'mathjs';
          if (id.includes('node_modules/recharts')) return 'recharts';
        },
      },
    },
  },
})
