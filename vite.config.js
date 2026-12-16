import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // The site talks to the API on the same origin, so there is no CORS in dev.
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
      '/sitemap.xml': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    minify: 'terser',
    terserOptions: { compress: { drop_console: true, drop_debugger: true } },
    rollupOptions: {
      output: {
        // Keep React in its own long-cached chunk; the admin panel is split out
        // by React.lazy so visitors never download it.
        manualChunks: (id) => {
          if (id.includes('node_modules/react')) return 'react';
          return undefined;
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});
