import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { government } from '../lib/content';

interface SitemapEntry {
  path: string;
  lastmod?: string;
  image?: string;
  imageTitle?: string;
}

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const isRasterImage = (src: string) => /\.(jpe?g|png|webp|gif)$/i.test(src);

const toDate = (date: Date) => date.toISOString().slice(0, 10);

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://gouvernement-du-maniema.pages.dev');
  const absolute = (path: string) => new URL(path, base).toString();

  const actualites = (await getCollection('actualites')).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
  const communiques = (await getCollection('communiques')).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
  const rapports = (await getCollection('rapports')).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );

  const latestPublication = [actualites[0]?.data.date, communiques[0]?.data.date]
    .filter((date): date is Date => date instanceof Date)
    .sort((a, b) => b.valueOf() - a.valueOf())[0];

  const entries: SitemapEntry[] = [
    { path: '/', lastmod: latestPublication && toDate(latestPublication) },
    { path: '/actualites/', lastmod: actualites[0] && toDate(actualites[0].data.date) },
    { path: '/communiques/', lastmod: communiques[0] && toDate(communiques[0].data.date) },
    { path: '/gouvernement/' },
    { path: '/missions/' },
    { path: '/rapports/', lastmod: rapports[0] && toDate(rapports[0].data.date) },
    { path: '/contact/' },
  ];

  government.authorities.items.forEach((authority) => {
    if (authority.id) entries.push({ path: `/gouvernement/${authority.id}/` });
  });

  actualites.forEach((post) => {
    entries.push({
      path: `/actualites/${post.id}/`,
      lastmod: toDate(post.data.date),
      image: isRasterImage(post.data.image) ? post.data.image : undefined,
      imageTitle: post.data.title,
    });
  });

  communiques.forEach((release) => {
    entries.push({
      path: `/communiques/${release.id}/`,
      lastmod: toDate(release.data.date),
      image: isRasterImage(release.data.image) ? release.data.image : undefined,
      imageTitle: release.data.title,
    });
  });

  rapports.forEach((report) => {
    entries.push({
      path: `/rapports/${report.id}/`,
      lastmod: toDate(report.data.date),
    });
  });

  const uniqueEntries = Array.from(
    new Map(entries.map((entry) => [entry.path, entry])).values(),
  );

  const urls = uniqueEntries
    .map((entry) => {
      const lines = [`    <loc>${escapeXml(absolute(entry.path))}</loc>`];

      if (entry.lastmod) lines.push(`    <lastmod>${entry.lastmod}</lastmod>`);

      if (entry.image) {
        lines.push(
          '    <image:image>',
          `      <image:loc>${escapeXml(absolute(entry.image))}</image:loc>`,
          `      <image:title>${escapeXml(entry.imageTitle ?? '')}</image:title>`,
          '    </image:image>',
        );
      }

      return `  <url>\n${lines.join('\n')}\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
