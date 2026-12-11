import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { designMaison } from 'design-maison/vite';

export default defineConfig({
  plugins: [react(), designMaison({ app: 'pantry' })],
  // The package is linked from the parent folder, which has its own React for its tests: keep a single copy.
  resolve: { dedupe: ['react', 'react-dom'] },
});
