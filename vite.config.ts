import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { loadBuildEnv } from './scripts/env.mjs'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
const env = loadBuildEnv()
const port = Number(env.DEV_SERVER_PORT || env.VITE_APP_SERVER_PORT || 10000)
const host = env.DEV_SERVER_HOST || env.VITE_APP_SERVER_HOST || '0.0.0.0'
const open = (env.DEV_SERVER_OPEN || env.VITE_APP_SERVER_OPEN || 'false') === 'true'

// Dev-only playground server config. Production library builds use Rollup (scripts/rollup.config.*.mjs).
export default defineConfig({
  plugins: [vue()],
  server: {
    port,
    host,
    open
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler'
      }
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(rootDir, 'packages'),
      '@packages': path.resolve(rootDir, 'packages/index.ts'),
      '@examples': path.resolve(rootDir, 'examples')
    }
  }
})
