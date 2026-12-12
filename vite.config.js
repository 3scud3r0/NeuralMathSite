import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'katex', test: /node_modules\/katex/ },
            { name: 'library', test: /src\/library\/(problems|mml|esl|prml|dl|chapter|study)\.js$/ },
            { name: 'three', test: /node_modules\/three/ },
          ],
        },
      },
    },
  },
});
