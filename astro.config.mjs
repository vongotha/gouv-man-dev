import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Domaine public de production. SITE_URL permet de le surcharger si besoin.
const site = process.env.SITE_URL || 'https://gouv-mma.cd';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  vite: {
    plugins: [tailwindcss()],
  },
});
