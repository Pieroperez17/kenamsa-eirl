import { readCatalog } from '../server/catalog.js'
import { json, route } from '../server/http.js'

// Solo Vercel guarda una copia (30 segundos) para no consultar la base en cada visita;
// el navegador siempre pregunta, así nadie se queda con un catálogo viejo.
const headers = {
  'Cache-Control': 'public, max-age=0, must-revalidate',
  'Vercel-CDN-Cache-Control': 'max-age=30, stale-while-revalidate=60',
}

export const GET = route(async () => json(await readCatalog({ publicOnly: true }), { headers }))
