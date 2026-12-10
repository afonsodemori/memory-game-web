// The locale's social image (docs/specs/branding.md#social-image), rendered at build time from its name.
import type { APIRoute, InferGetStaticPropsType } from 'astro';
import mark from '../../assets/brand/mark-on-dark.svg?raw';
import { getLocale, LOCALES, localePaths } from '../../i18n/locales';
import { getTranslator } from '../../i18n/messages';
import { renderSocialImage } from '../../og/social-image';

export const getStaticPaths = localePaths;

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export const GET: APIRoute<Props> = async ({ props }) => {
  const locale = getLocale(props.locale);
  const t = getTranslator(locale.code);
  // One font download per family holds the names of every locale drawn in it.
  const glyphs = LOCALES.filter((l) => l.ogFont === locale.ogFont)
    .map((l) => getTranslator(l.code)('app.name'))
    .join('');
  const png = await renderSocialImage({
    name: t('app.name'),
    accent: t('app.nameAccent'),
    tag: locale.tag,
    font: locale.ogFont,
    glyphs,
    mark,
  });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
