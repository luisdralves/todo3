import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

// https://vite.dev/config/
export default defineConfig({
  envPrefix: 'PUBLIC_',
  plugins: [react()],
  server: {
    allowedHosts: ['todo-test.bate-estacas.xyz', 'localhost', '0.0.0.0'],
  },
});
