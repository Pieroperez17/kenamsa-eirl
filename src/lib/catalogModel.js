// Forma de los datos del catálogo, compartida por la web, el panel y la API.
import { normalizeOptions } from './productOptions.js'

const text = (value) => (typeof value === 'string' ? value.trim() : '')
const list = (value) => (Array.isArray(value) ? value : [])

export function normalizeCategory(item) {
  return {
    id: text(item?.id),
    name: text(item?.name),
    description: text(item?.description),
    drawing: text(item?.drawing),
    image: text(item?.image),
    published: item?.published !== false,
  }
}

// La foto de un valor (por ejemplo, un color) tiene que ser una de las fotos del producto.
function keepOwnPhotos(options, images) {
  return {
    ...options,
    attributes: options.attributes.map(({ photos, ...attribute }) => {
      const own = Object.entries(photos ?? {}).filter(([, url]) => images.includes(url))
      return own.length > 0 ? { ...attribute, photos: Object.fromEntries(own) } : attribute
    }),
  }
}

export function normalizeProduct(item) {
  const images = list(item?.images).map(text).filter(Boolean)
  return {
    id: text(item?.id),
    code: text(item?.code),
    name: text(item?.name),
    categoryId: text(item?.categoryId),
    subcategory: text(item?.subcategory),
    description: text(item?.description),
    material: text(item?.material),
    dimensions: text(item?.dimensions),
    thickness: text(item?.thickness),
    finish: text(item?.finish),
    applications: text(item?.applications),
    supply: text(item?.supply),
    specs: list(item?.specs)
      .map((spec) => ({ label: text(spec?.label), value: text(spec?.value) }))
      .filter((spec) => spec.label && spec.value),
    options: keepOwnPhotos(normalizeOptions(item?.options), images),
    drawing: text(item?.drawing),
    images,
    featured: item?.featured === true,
    published: item?.published !== false,
  }
}

/** Completa campos faltantes y rechaza archivos que no son un catálogo válido. */
export function normalizeCatalog(data) {
  if (!Array.isArray(data?.categories) || !Array.isArray(data?.products)) {
    throw new Error('El archivo no contiene un catálogo de KENAMSA.')
  }
  const categories = data.categories.map(normalizeCategory)
  const products = data.products.map(normalizeProduct)
  const categoryIds = new Set(categories.map((item) => item.id))
  const productIds = new Set(products.map((item) => item.id))
  const valid =
    [...categories, ...products].every((item) => item.id && item.name) &&
    categoryIds.size === categories.length &&
    productIds.size === products.length &&
    products.every((item) => categoryIds.has(item.categoryId))
  if (!valid) throw new Error('El catálogo tiene elementos sin nombre, repetidos o sin categoría.')
  return { categories, products }
}

/** Identificador estable para la URL; no cambia aunque luego se edite el nombre. */
export function createId(name, usedIds) {
  const base =
    name
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 80) || 'item'
  const used = new Set(usedIds)
  let id = base
  for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`
  return id
}
