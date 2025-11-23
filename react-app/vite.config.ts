import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
  // Use path.resolve('.') as a robust alternative to process.cwd() to avoid TS errors
  const cwd = path.resolve('.');
  const env = loadEnv(mode, cwd, '');

  return {
    plugins: [react()],
    resolve: {
      alias: {
        // Use cwd instead of __dirname which is not available in ESM environments
        "@": path.resolve(cwd, "./src"),
      },
    },
    define: {
      // Polyfill process.env.API_KEY for the Google GenAI SDK
      'process.env.API_KEY': JSON.stringify(env.API_KEY),
    }
  };
});