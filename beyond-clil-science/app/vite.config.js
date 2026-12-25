import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  // 単元データ(../plant/episodes.json など)は app/ の外にあるので、開発サーバーに読み取りを許可する
  server: { fs: { allow: ['..'] } }
})
