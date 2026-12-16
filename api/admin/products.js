import { adminRoute } from '../../server/auth.js'
import { createItem, deleteItem, updateItem } from '../../server/catalog.js'
import { json, readJson, searchParam } from '../../server/http.js'

export const POST = adminRoute(async (request) => json(await createItem('product', await readJson(request))))

export const PUT = adminRoute(async (request) => json(await updateItem('product', await readJson(request))))

export const DELETE = adminRoute(async (request) => {
  await deleteItem('product', searchParam(request, 'id'))
  return json({ ok: true })
})
