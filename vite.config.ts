import { defineConfig, type ViteDevServer, type PreviewServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

import terminal from './api/terminal.mjs';

function register(server:ViteDevServer|PreviewServer){
  server.middlewares.use('/api/terminal',terminal);
}
export default defineConfig({
  plugins: [react(), tailwindcss(),{
    name:'terminal-api',configureServer:register,configurePreviewServer:register
  }],
  server: {
    fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/private/**']},
    host: '0.0.0.0',
    port: 3000,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  }
});
