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
      '/api': 'http://127.0.0.1:8080',
      '/socket/bus': { target: 'http://127.0.0.1:8080', ws: true }
    }
  },
  define: {
    global: 'window',
  },
});