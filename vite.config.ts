
import { defineConfig } from 'vite';

export default defineConfig({
  // Replace 'hit-tuk-francis' with your actual repository name if different
  base: './', 
  define: {
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY)
  },
  build: {
    target: 'esnext'
  }
});
