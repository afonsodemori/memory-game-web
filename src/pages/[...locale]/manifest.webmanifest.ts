// The locale's web app manifest (docs/specs/branding.md#files): its name and language; one app for every locale.
import type { APIRoute, InferGetStaticPropsType } from 'astro';
import { getLocale, localePaths, localeUrl } from '../../i18n/locales';
import { getTranslator } from '../../i18n/messages';

export const getStaticPaths = localePaths;

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

/** Navy (docs/specs/branding.md#colors). */
const NAVY = '#1E1B4B';

export const GET: APIRoute<Props> = ({ props }) => {
  const locale = getLocale(props.locale);
  const t = getTranslator(locale.code);
  const manifest = {
    id: '/',
    name: t('app.name'),
    short_name: t('app.shortName'),
    description: t('app.description'),
    lang: locale.tag,
    start_url: localeUrl(locale.code, '/'),
    scope: '/',
    display: 'standalone',
    background_color: NAVY,
    theme_color: NAVY,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  return new Response(`${JSON.stringify(manifest, null, 2)}\n`, {
    headers: { 'Content-Type': 'application/manifest+json' },
  });
};
