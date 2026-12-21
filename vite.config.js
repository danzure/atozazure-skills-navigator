import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;

          // React Core runtime
          if (
            id.includes('/node_modules/react/') ||
            id.includes('/node_modules/react-dom/') ||
            id.includes('\\node_modules\\react\\') ||
            id.includes('\\node_modules\\react-dom\\')
          ) {
            return 'vendor-core';
          }

          // Fluent UI components
          if (id.includes('@fluentui/react-components') || id.includes('@griffel')) {
            return 'vendor-fluent';
          }

          // Fluent UI icons
          if (id.includes('@fluentui')) {
            return 'vendor-icons';
          }
        },
      },
    },
  },
})

