// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';
import icon from 'astro-icon';

// Static pages; only /api/contato runs on demand (Vercel function).
// `/` is the current site (src/v1) and `/v2` the redesign, side by side for comparison.
export default defineConfig({
  // Icons used only by the current site at `/`.
  integrations: [
    icon({
      include: {
        'material-symbols': [
          'pause-sharp',
          'play-arrow-sharp',
          'volume-up-sharp',
          'volume-off-sharp',
          'light-mode-sharp',
          'dark-mode-sharp',
          'grain-sharp',
        ],
        'simple-icons': ['github', 'linkedin'],
      },
    }),
  ],
  // The light theme (V6) was retired with the dark-tech redesign.
  redirects: { '/light': '/v2' },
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
