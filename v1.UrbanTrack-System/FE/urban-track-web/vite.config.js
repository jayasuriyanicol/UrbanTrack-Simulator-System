// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      usePolling: true,
      interval: 250
    },
    proxy: {
      '/api': 'http://localhost:8080',
      '/socket': { target: 'http://localhost:8080', ws: true }
    }
  },
  define: {
    global: 'window',
  },
});