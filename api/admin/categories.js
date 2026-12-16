import { adminRoute } from '../../server/auth.js'
import { createItem, deleteItem, orderCategories, updateItem } from '../../server/catalog.js'
import { HttpError, json, readJson, searchParam } from '../../server/http.js'

export const POST = adminRoute(async (request) => json(await createItem('category', await readJson(request))))

export const PUT = adminRoute(async (request) => json(await updateItem('category', await readJson(request))))

/** Recibe { ids } con todas las categorías en el orden deseado. */
export const PATCH = adminRoute(async (request) => {
  const { ids } = await readJson(request)
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 200) throw new HttpError(400, 'El orden enviado no es válido.')
  await orderCategories(ids)
  return json({ ok: true })
})

export const DELETE = adminRoute(async (request) => {
  await deleteItem('category', searchParam(request, 'id'))
  return json({ ok: true })
})
