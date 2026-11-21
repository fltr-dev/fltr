// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';

// Static pages; only /api/contato runs on demand (Vercel function).
export default defineConfig({
  // The light theme (V6) was retired with the dark-tech redesign.
  redirects: { '/light': '/' },
  site: 'https://fltr.com.br',
  adapter: vercel(),
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO: envField.string({ context: 'server', access: 'public', default: 'contato@fltr.com.br' }),
      CONTACT_FROM: envField.string({ context: 'server', access: 'public', default: 'FLTR <site@fltr.com.br>' }),
    },
  },
});
