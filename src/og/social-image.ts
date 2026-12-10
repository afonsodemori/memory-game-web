/**
 * The social image (Open Graph) of a locale: the mark and the translated name on the navy gradient,
 * 1200 × 630 (docs/specs/branding.md#social-image). The name is drawn with sharp's text renderer
 * (Pango and HarfBuzz, so every script is shaped), in a font downloaded from Google Fonts at build time.
 *
 * No relative imports: Node can run this file directly (type stripping) to preview a name.
 */
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

export const WIDTH = 1200;
export const HEIGHT = 630;
/** Kept clear on every side. */
const MARGIN = 80;
/** The mark's cards: 160 px, as in the former logo image. `mark-on-dark.svg` adds a 1/12 margin around them. */
const CARDS = 160;
const MARK = (CARDS * 240) / 200;
/** Gap between the cards and the name, 48 units of the mark's 200-unit grid. */
const GAP = (CARDS * 48) / 200 - (MARK - CARDS) / 2;
/** Largest name size in pixels: a 67 px cap height in Space Grotesk, as in the former logo image. */
const MAX_FONT_PX = 96;
/** The name wraps to two lines at most. */
const MAX_LINES = 2;
const TEXT_WIDTH = Math.floor(WIDTH - 2 * MARGIN - MARK - GAP);
/** Pango sizes are points; at 72 pt, the dpi sharp reports is the size in pixels. */
const POINTS = 72;

const WHITE = '#FFFFFF';
/** Orange 500 (docs/specs/branding.md#colors). */
const ACCENT = '#F97316';

export interface SocialImageOptions {
  /** The translated name (`app.name`). */
  name: string;
  /** The part of the name in orange (`app.nameAccent`); not found in the name, one color. */
  accent?: string;
  /** BCP 47 tag of the name's locale, for script-specific shaping and line breaks. */
  tag: string;
  /** Google Fonts family that has the name's glyphs, in bold. */
  font: string;
  /**
   * Every character drawn in `font` during this build: the names of all the locales that use it. The font
   * is downloaded once per family with these glyphs, since Pango can't tell two subsets of a family apart.
   */
  glyphs: string;
  /** `mark-on-dark.svg`. */
  mark: string | Buffer;
}

export async function renderSocialImage({ mark, ...options }: SocialImageOptions): Promise<Buffer> {
  const text = await renderName(options);
  const { width: textWidth = 0, height: textHeight = 0 } = await sharp(text).metadata();
  const markImage = await sharp(Buffer.from(mark), { density: 288 }).resize(MARK, MARK).png().toBuffer();

  const left = Math.round((WIDTH - (MARK + GAP + textWidth)) / 2);
  return sharp(background())
    .composite([
      { input: markImage, left, top: Math.round((HEIGHT - MARK) / 2) },
      { input: text, left: Math.round(left + MARK + GAP), top: Math.round((HEIGHT - textHeight) / 2) },
    ])
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/**
 * The name as a transparent PNG, as large as fits: at most `MAX_FONT_PX`, wrapped onto at most two lines
 * of `TEXT_WIDTH`, shrunk when a word is too long for a line. It never overflows.
 *
 * libvips crops text to its ink, so descenders would move the middle of the image. The name is drawn
 * between two invisible lines holding an "H": the image then runs from a cap top to a baseline, and
 * centering it centers the name's cap height, as in the former logo, whatever the script or line count.
 */
async function renderName({ name, accent, tag, font, glyphs }: Omit<SocialImageOptions, 'mark'>): Promise<Buffer> {
  const options = {
    font: `${font} Bold ${POINTS}`,
    fontfile: await downloadFont(font, glyphs),
    width: TEXT_WIDTH,
    rgba: true,
    wrap: 'word' as const,
  };
  const text = markup(name, accent, tag, font);
  // An alpha of 1/65536 draws nothing, but the "H" still counts in the ink extents.
  const strut = '<span alpha="1">H</span>';
  const height = async (markup: string, dpi: number) =>
    (await sharp({ text: { ...options, text: markup, dpi } }).toBuffer({ resolveWithObject: true })).info.height;

  // Pango's line height is about 1.3 em: the box holds two lines at the largest size.
  const box = Math.ceil(MAX_LINES * 1.3 * MAX_FONT_PX);
  const { info } = await sharp({ text: { ...options, text, height: box } }).toBuffer({ resolveWithObject: true });
  let dpi = Math.min(info.textAutofitDpi ?? MAX_FONT_PX, MAX_FONT_PX);
  // The fit may pick three short lines over two long ones: shrink until the name takes two.
  for (;;) {
    const [cap, twoStruts, framed] = await Promise.all([
      height(strut, dpi),
      height(`${strut}\n${strut}`, dpi),
      height(`${strut}\n${text}\n${strut}`, dpi),
    ]);
    const lines = Math.round((framed - cap) / (twoStruts - cap)) - 1;
    if (lines <= MAX_LINES || dpi <= 8) break;
    dpi = Math.floor(dpi * 0.95);
  }
  return sharp({ text: { ...options, text: `${strut}\n${text}\n${strut}`, dpi } })
    .png()
    .toBuffer();
}

/** Pango markup: white, the accent in orange, −0.02 em tracking for Space Grotesk (the brand type). */
function markup(name: string, accent: string | undefined, tag: string, font: string): string {
  const at = accent ? name.indexOf(accent) : -1;
  const parts =
    accent && at !== -1
      ? [name.slice(0, at), `<span foreground="${ACCENT}">${escape(accent)}</span>`, name.slice(at + accent.length)]
      : [name];
  const body = parts.map((part, i) => (i === 1 ? part : escape(part))).join('');
  // letter_spacing is in 1/1024 pt.
  const spacing = font === 'Space Grotesk' ? ` letter_spacing="${Math.round(-0.02 * POINTS * 1024)}"` : '';
  return `<span foreground="${WHITE}" lang="${escape(tag)}"${spacing}>${body}</span>`;
}

function escape(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** The navy 900 → navy gradient of the home page (docs/specs/branding.md#colors). */
function background(): Buffer {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#312E81"/>
        <stop offset="1" stop-color="#1E1B4B"/>
      </linearGradient>
      <rect width="100%" height="100%" fill="url(#bg)"/>
    </svg>`,
  );
}

let fontDir: Promise<string> | undefined;
const fonts = new Map<string, Promise<string>>();

/**
 * Downloads `family` in bold, holding only the glyphs of `text` (Google Fonts' `text=` subset), to a
 * temporary file for sharp: once per family and build. Google serves TrueType to clients it doesn't
 * recognize, such as Node.
 */
function downloadFont(family: string, text: string): Promise<string> {
  let file = fonts.get(family);
  if (!file) {
    file = (async () => {
      // "H" measures the cap height (capOffset).
      const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@700&text=${encodeURIComponent(`${text}H`)}`;
      const css = await fetchOk(url).then((response) => response.text());
      const src = /src:\s*url\((.+?)\)\s*format\('(?:truetype|opentype)'\)/.exec(css)?.[1];
      if (!src) throw new Error(`No TrueType font for "${family}" in ${url}.`);
      const data = Buffer.from(await (await fetchOk(src)).arrayBuffer());
      fontDir ??= mkdtemp(join(tmpdir(), 'og-fonts-'));
      const path = join(await fontDir, `${family.replace(/\W+/g, '-')}.ttf`);
      await writeFile(path, data);
      return path;
    })();
    fonts.set(family, file);
  }
  return file;
}

async function fetchOk(url: string): Promise<Response> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}.`);
  return response;
}
