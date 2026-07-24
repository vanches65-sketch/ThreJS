import { defineConfig } from 'vite'

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/ThreJS/' : '/',
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'docs',
  },
}))
