import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { inkrr } from '@azrodorza/inkrr/vite';

export default defineConfig({
  plugins: [react(), inkrr({ app: 'pantry' })],
  // The package is linked from the parent folder, which has its own React for its tests: keep a single copy.
  resolve: { dedupe: ['react', 'react-dom'] },
});
