import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// 페이지 두 개: 작업형 시뮬레이션(index.html), 피펫 · 저울 손 연습(pipette.html)
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        pipette: resolve(import.meta.dirname, 'pipette.html'),
      },
    },
  },
});
