<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-dark.jpg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/hero-light.jpg">
  <img alt="The FLTR landing page: a night mountain wrapped in a live ASCII halo, the title “Software sem ruído.” low on the left and a delivery-cycle panel on the right." src="docs/assets/hero-dark.jpg">
</picture>

<sub>English · <a href="README.pt-BR.md">Português</a></sub>

# FLTR

[![Live at fltr.com.br](https://img.shields.io/badge/live-fltr.com.br-000?style=for-the-badge&labelColor=000&color=fff)](https://fltr.com.br)
![Astro 7](https://img.shields.io/badge/astro-7-000?style=for-the-badge&labelColor=000&color=fff)
![TypeScript strict](https://img.shields.io/badge/typescript-strict-000?style=for-the-badge&labelColor=000&color=fff)
![No UI framework](https://img.shields.io/badge/ui%20framework-none-000?style=for-the-badge&labelColor=000&color=fff)

The one-page site of **FLTR**, custom web systems and apps by Fernando Filter, live at
**[fltr.com.br](https://fltr.com.br)**. The site is in Brazilian Portuguese.

Two themes from one codebase: dark at `/` and light at `/light`. The toggle in the nav
remembers the choice; a first visit follows the system setting.

## Run

```bash
npm install
npm run dev       # dev server
npm run build     # build into .vercel/output
npm run preview   # serve the built static site on :4321 (no contact route)
npm run check     # types
npm test          # contact form validation
npm run capture   # screenshots into .impeccable/review/ (needs Edge)
```

## Contact form

`src/pages/api/contato.ts` is the only server code: a Vercel function that validates the
briefing and sends it by e-mail through [Resend](https://resend.com). Set these on Vercel:

| Variable | Required | Default |
| --- | --- | --- |
| `RESEND_API_KEY` | yes | — |
| `CONTACT_TO` | no | `contato@fltr.com.br` |
| `CONTACT_FROM` | no | `FLTR <site@fltr.com.br>` |

The sender domain must be verified in Resend.

## Assets

- `src/assets/hero/hero-light.jpg` is derived from the dark photo by `scripts/hero-light.mjs`.
- `src/assets/hero/skyline.json` is extracted from the dark photo by `scripts/skyline.mjs`.
- `public/og.jpg` is built by `scripts/og.mjs`.

## License

© 2026 Fernando Filter. All rights reserved.
