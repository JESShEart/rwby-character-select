import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths so the build works under any sub-path,
  // such as https://<user>.github.io/rwby-character-select/
  base: './',
});
