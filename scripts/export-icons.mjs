// @ts-check
// Exports the PNG and ICO icons and the social image in public/ from their SVG sources
// (docs/specs/branding.md).
// Run `npm run icons` after changing a source, and commit the results.
// librsvg may print a Fontconfig warning: the icons have no text, so it is harmless.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const root = new URL('..', import.meta.url);
const favicon = await readFile(new URL('public/favicon.svg', root));
const appIcon = await readFile(new URL('src/assets/brand/app-icon.svg', root));
const logoOnDark = await readFile(new URL('src/assets/brand/logo-on-dark.svg', root));

/**
 * Renders an SVG to a square PNG. It is drawn large first (density) and then scaled down,
 * which keeps edges smooth at small sizes.
 * @param {Buffer} svg
 * @param {number} size
 * @param {{ density: number, opaque?: boolean }} options
 */
function png(svg, size, { density, opaque = false }) {
  const image = sharp(svg, { density }).resize(size, size);
  return (opaque ? image.removeAlpha() : image).png({ compressionLevel: 9 }).toBuffer();
}

/**
 * Packs PNG images into one ICO file, one entry per size.
 * @param {{ size: number, data: Buffer }[]} images
 */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size, entry); // width
    header.writeUInt8(size, entry + 1); // height
    header.writeUInt16LE(1, entry + 4); // color planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.data)]);
}

/**
 * Renders the social image (Open Graph): the logo, 840 px wide, centered on the home page's
 * navy 900 → navy gradient. 1200 × 630 and opaque.
 */
async function ogImage() {
  const [width, height, logoWidth] = [1200, 630, 840];
  const background = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#312E81"/>
        <stop offset="1" stop-color="#1E1B4B"/>
      </linearGradient>
      <rect width="100%" height="100%" fill="url(#bg)"/>
    </svg>`,
  );
  // Drawn large first (density), then scaled down, as the icons are.
  const logo = await sharp(logoOnDark, { density: 288 }).resize({ width: logoWidth }).png().toBuffer();
  return sharp(background)
    .composite([{ input: logo, gravity: 'centre' }])
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** @param {number} size */
const faviconEntry = async (size) => ({ size, data: await png(favicon, size, { density: 600 }) });
// App icons are opaque: iOS shows transparent pixels as black.
/** @param {number} size */
const appIconPng = (size) => png(appIcon, size, { density: 300, opaque: true });

/** @type {Record<string, () => Promise<Buffer>>} */
const outputs = {
  'public/favicon.ico': async () => ico(await Promise.all([16, 32].map(faviconEntry))),
  'public/apple-touch-icon.png': () => appIconPng(180),
  'public/icon-192.png': () => appIconPng(192),
  'public/icon-512.png': () => appIconPng(512),
  'public/og-image.png': ogImage,
};

for (const [file, render] of Object.entries(outputs)) {
  await writeFile(new URL(file, root), await render());
  console.log(`wrote ${file}`);
}
