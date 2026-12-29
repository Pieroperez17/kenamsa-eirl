// Sitemap para Google: se arma con el catálogo publicado, así incluye solo lo que se ve en la web.
// Se sirve en /sitemap.xml (ver vercel.json) y robots.txt lo indica.
import { readCatalog } from '../server/catalog.js'
import { route } from '../server/http.js'

const SITE = 'https://www.kenamsa.com'

const escapeXml = (value) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

export const GET = route(async () => {
  const { categories, products } = await readCatalog({ publicOnly: true })
  const paths = [
    '/',
    '/catalogo',
    ...categories.map((category) => `/productos/${category.id}`),
    ...products.map((product) => `/productos/${product.categoryId}/${product.id}`),
  ]
  const urls = paths.map((path) => `  <url><loc>${escapeXml(`${SITE}${path}`)}</loc></url>`)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Vercel-CDN-Cache-Control': 'max-age=3600, stale-while-revalidate=86400',
    },
  })
})
