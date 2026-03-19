import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  base: '/quiz/',
  build: {
    outDir: '../quiz-dist',
    emptyOutDir: true
  }
});
