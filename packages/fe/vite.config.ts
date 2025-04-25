import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';

export default ({ mode }: { mode: string }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return defineConfig({
    envPrefix: 'PUBLIC_',
    plugins: [react()],
    server: {
      allowedHosts: [env.HOST!],
      port: Number(env.PORT!),
    },
    preview: {
      allowedHosts: [env.HOST!],
      port: Number(env.PORT!),
    },
  });
};
