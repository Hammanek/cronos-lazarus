const SITE_TITLE = 'Cronos: The New Dawn – Lazarus čeština | Ke stažení';
const SITE_DESCRIPTION = 'Komunitní čeština pro Cronos: The New Dawn – Lazarus. Stažení českého PAKu a instalace ve třech krocích.';

function normalizeSite(input) {
  const site = new URL(input);
  if (!['http:', 'https:'].includes(site.protocol)) {
    throw new TypeError('A valid HTTP(S) site URL is required.');
  }
  site.hash = '';
  site.search = '';
  site.pathname = `${site.pathname.replace(/\/+$/, '')}/`;
  return site;
}

export function seoTagsForSite(input) {
  const site = normalizeSite(input);
  const url = site.href;
  const image = new URL('media/lazarus-rift.webp', site).href;
  return [
    `    <link rel="canonical" href="${url}" />`,
    `    <meta property="og:url" content="${url}" />`,
    `    <meta property="og:title" content="${SITE_TITLE}" />`,
    `    <meta property="og:description" content="${SITE_DESCRIPTION}" />`,
    `    <meta property="og:image" content="${image}" />`,
    `    <meta property="og:image:alt" content="Ilustrační filmové pozadí pro češtinu Cronos: Lazarus" />`,
    `    <meta name="twitter:title" content="${SITE_TITLE}" />`,
    `    <meta name="twitter:description" content="${SITE_DESCRIPTION}" />`,
    `    <meta name="twitter:image" content="${image}" />`,
  ].join('\n');
}

export function siteMetadataPlugin(siteUrl) {
  return {
    name: 'cronos-site-metadata',
    transformIndexHtml(html) {
      return siteUrl ? html.replace('</head>', `${seoTagsForSite(siteUrl)}\n  </head>`) : html;
    },
    generateBundle() {
      if (!siteUrl) return;
      const base = normalizeSite(siteUrl);
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${base.href}</loc></url>\n</urlset>\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap.xml', base).href}\n`,
      });
    },
  };
}
