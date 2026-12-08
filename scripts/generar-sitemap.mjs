// Genera sitemap.xml y robots.txt después de `ng build` (lo llama `npm run build`).
//
// Las URLs salen de dist/charly-supplies/prerendered-routes.json, la lista de páginas
// que Angular prerenderizó: cada producto nuevo de catalog.data.ts entra solo.
// Dominio: VERCEL_PROJECT_PRODUCTION_URL al compilar en Vercel; si no, SITE.url de
// src/app/core/site.config.ts (el mismo criterio que urlSitio()).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const dist = `${raiz}dist/charly-supplies`;

function dominio() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  const config = readFileSync(`${raiz}src/app/core/site.config.ts`, 'utf8');
  const url = config.match(/^\s*url:\s*'([^']+)'/m)?.[1];
  if (!url) throw new Error('No se encontró SITE.url en src/app/core/site.config.ts');
  return url.replace(/\/$/, '');
}

const base = dominio();
const { routes } = JSON.parse(readFileSync(`${dist}/prerendered-routes.json`, 'utf8'));
const rutas = Object.keys(routes);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generado por scripts/generar-sitemap.mjs al compilar; no se edita a mano. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rutas.map((r) => `  <url><loc>${base}${r === '/' ? '/' : r}</loc></url>`).join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${base}/sitemap.xml
`;

writeFileSync(`${dist}/browser/sitemap.xml`, sitemap);
writeFileSync(`${dist}/browser/robots.txt`, robots);
console.log(`sitemap.xml (${rutas.length} páginas) y robots.txt generados para ${base}`);
