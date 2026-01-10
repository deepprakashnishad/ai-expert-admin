import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Use the standard Vite port to avoid conflicts with other local dev servers
  server: { port: 5173 }
});
