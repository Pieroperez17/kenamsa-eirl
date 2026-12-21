import { loadCatalog } from '../../lib/catalogStore'

async function request(path, { method = 'GET', body, raw } = {}) {
  let response
  try {
    response = await fetch(`/api/${path}`, {
      method,
      headers: raw ? { 'Content-Type': raw.type } : body && { 'Content-Type': 'application/json' },
      body: raw ?? (body && JSON.stringify(body)),
    })
  } catch {
    throw new Error('No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) throw new Error(data?.error ?? 'El servidor no respondió correctamente. Intenta de nuevo.')
  return data
}

export const getSession = () => request('session')
export const login = (email, password) => request('session', { method: 'POST', body: { email, password } })
export const logout = () => request('session', { method: 'DELETE' })
export const changePassword = (current, next) => request('session', { method: 'PUT', body: { current, next } })

export const getCatalog = () => request('admin/catalog')

// Las fotos nuevas están en el formulario como "data:"; se suben recién al guardar.
async function uploadPhoto(image) {
  if (!image.startsWith('data:')) return image
  const photo = await (await fetch(image)).blob()
  return (await request('admin/upload', { method: 'POST', raw: photo })).url
}

async function uploadPhotos(images) {
  const urls = []
  for (const image of images) urls.push(await uploadPhoto(image))
  return urls
}

const withPhotos = {
  categories: async (item) => ({ ...item, image: await uploadPhoto(item.image) }),
  products: async (item) => {
    const images = await uploadPhotos(item.images)
    // Las fotos elegidas por color apuntan a las mismas imágenes: pasan a la dirección ya subida.
    const uploaded = (url) => images[item.images.indexOf(url)] ?? ''
    const attributes = item.options?.attributes?.map((attribute) => (attribute.photos
      ? { ...attribute, photos: Object.fromEntries(Object.entries(attribute.photos).map(([value, url]) => [value, uploaded(url)])) }
      : attribute))
    return { ...item, images, ...(attributes && { options: { ...item.options, attributes } }) }
  },
}

async function change(path, options) {
  const result = await request(path, options)
  loadCatalog({ fresh: true })
  return result
}

const save = async (type, item) =>
  change(`admin/${type}`, { method: item.id ? 'PUT' : 'POST', body: await withPhotos[type](item) })
const remove = (type, id) => change(`admin/${type}?id=${encodeURIComponent(id)}`, { method: 'DELETE' })

export const saveCategory = (item) => save('categories', item)
export const saveProduct = (item) => save('products', item)
export const deleteCategory = (id) => remove('categories', id)
export const deleteProduct = (id) => remove('products', id)
export const orderCategories = (ids) => change('admin/categories', { method: 'PATCH', body: { ids } })

/** Reemplaza todo el catálogo, subiendo las fotos que vengan dentro del archivo. */
export async function replaceCatalog({ categories, products }) {
  const body = { categories: [], products: [] }
  for (const item of categories) body.categories.push(await withPhotos.categories(item))
  for (const item of products) body.products.push(await withPhotos.products(item))
  return change('admin/catalog', { method: 'PUT', body })
}

export const getQuotes = (before = 0) => request(`admin/quotes?before=${before}`)
export const setQuoteStatus = (id, status) => request('admin/quotes', { method: 'PUT', body: { id, status } })
export const deleteQuote = (id) => request(`admin/quotes?id=${id}`, { method: 'DELETE' })
export const quoteFileUrl = (id) => `/api/admin/quotes?file=${id}`
