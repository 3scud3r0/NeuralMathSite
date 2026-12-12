import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'katex', test: /node_modules\/katex/ },
            { name: 'three', test: /node_modules\/three/ },
          ],
        },
      },
    },
  },
});
