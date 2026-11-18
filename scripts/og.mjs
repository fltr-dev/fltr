/**
 * Builds public/og.jpg (1200×630) from the dark hero photo: crop on the peak,
 * darken the left third, set the signature in type. Run: node scripts/og.mjs
 */
import sharp from 'sharp';

const W = 1200;
const H = 630;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#060709" stop-opacity=".92"/><stop offset=".55" stop-color="#060709" stop-opacity=".25"/><stop offset="1" stop-color="#060709" stop-opacity="0"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect x="24.5" y="24.5" width="${W - 49}" height="${H - 49}" fill="none" stroke="#ffffff" stroke-opacity=".12"/>
  <g transform="translate(72 72) scale(.75)">
    <rect x="0.5" y="0.5" width="63" height="63" rx="15" fill="#0B0D12" stroke="#ffffff" stroke-opacity=".14"/>
    <rect x="18" y="14" width="7" height="36" rx="3.5" fill="#EDEEF0"/><rect x="18" y="14" width="26" height="7" rx="3.5" fill="#EDEEF0"/>
    <rect x="18" y="29" width="18" height="7" rx="3.5" fill="#EDEEF0"/><rect x="32" y="43" width="14" height="7" rx="3.5" fill="#6A84FF"/>
  </g>
  <text x="72" y="430" fill="#F4F5F7" font-family="Geist, Segoe UI, Helvetica, Arial, sans-serif" font-weight="300" font-size="96" letter-spacing="-4">Software</text>
  <text x="72" y="520" fill="#F4F5F7" font-family="Geist, Segoe UI, Helvetica, Arial, sans-serif" font-weight="300" font-size="96" letter-spacing="-4">sem ruído.</text>
  <text x="74" y="566" fill="#7F95FF" font-family="Consolas, Menlo, monospace" font-size="18" letter-spacing="2">FLTR · SISTEMAS · APPS · INTEGRAÇÕES</text>
</svg>`;

await sharp('src/assets/hero/hero-dark.jpg')
  .resize(W, H, { fit: 'cover', position: 'right' })
  .composite([{ input: Buffer.from(svg) }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/og.jpg');
console.log('public/og.jpg');
