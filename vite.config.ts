import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Locally the demo app consumes the SDK's *source* directly (fast dev/HMR,
// single-bundle builds). The SDK package itself is built separately for
// publishing (see packages/chatbot-sdk).
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@125aritrabasakjoy/chatbot-sdk': fileURLToPath(new URL('./packages/chatbot-sdk/src/index.ts', import.meta.url)),
    },
  },
})