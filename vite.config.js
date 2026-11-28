<<<<<<< HEAD
import { defineConfig, loadEnv } from 'vite';
import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Na nuvem o site fica em /helptec: os arquivos do build (JS, CSS, imagens)
  // precisam ser pedidos em /helptec/assets/... (VITE_APP_PUBLIC_URL=/helptec)
  const publicUrl = (loadEnv(mode, process.cwd()).VITE_APP_PUBLIC_URL || '').replace(/\/+$/, '');
  // Sem a variável (rodando local) o %VITE_APP_PUBLIC_URL% do index.html vira vazio
  process.env.VITE_APP_PUBLIC_URL = publicUrl;

  return {
  base: `${publicUrl}/`,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    // Precisa ser a porta 3000: é o valor fixo em app.oauth2.redirect-uri e
    // app.cors.allowed-origin do backend (application.yml).
    port: 3000,
  },
  };
});
=======
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
})
>>>>>>> 8c6eabd0b0db4225d7919a61893893bb2fa9d0c9
