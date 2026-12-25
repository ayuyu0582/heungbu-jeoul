import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
    rollupOptions: { input: { main: 'index.html', cinema: 'cinema.html' } }, // 놀이 + 영상용 화면
  },
})
