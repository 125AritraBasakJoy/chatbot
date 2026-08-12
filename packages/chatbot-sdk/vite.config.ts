import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Library build. React/ReactDOM are bundled INTO the SDK so any host site can
// embed the widget with zero peer-dependency setup (the SDK mounts its own
// React root into the container you give initChat()). Widget CSS is shipped
// inline and auto-injected on mount (see src/styles.ts).
export default defineConfig({
  plugins: [react()],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      name: 'ChatbotSdk',
      formats: ['es', 'iife'],
      fileName: (format) => (format === 'es' ? 'chatbot-sdk.js' : 'chatbot-sdk.iife.js'),
    },
    sourcemap: true,
    minify: true,
  },
})