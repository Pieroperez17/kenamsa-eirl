import { adminRoute } from '../../server/auth.js'
import { readCatalog, replaceCatalog } from '../../server/catalog.js'
import { json, readJson } from '../../server/http.js'

export const GET = adminRoute(async () => json(await readCatalog({ publicOnly: false })))

/** Reemplaza todo el catálogo (importar). */
export const PUT = adminRoute(async (request) => {
  await replaceCatalog(await readJson(request))
  return json({ ok: true })
})
