import { createId, normalizeCatalog, normalizeCategory, normalizeProduct } from '../src/lib/catalogModel.js'
import { query, transaction } from './db.js'
import { HttpError } from './http.js'
import { removePhotos } from './storage.js'

const PRODUCT_COLUMNS = [
  'id', 'category_id', 'code', 'name', 'description', 'material', 'dimensions', 'thickness', 'finish',
  'applications', 'supply', 'specs', 'options', 'drawing', 'images', 'featured', 'published', 'subcategory',
]
const productValues = (item) => [
  item.id, item.categoryId, item.code, item.name, item.description, item.material, item.dimensions, item.thickness, item.finish,
  item.applications, item.supply, JSON.stringify(item.specs), JSON.stringify(item.options), item.drawing, JSON.stringify(item.images), item.featured, item.published, item.subcategory,
]
const categoryValues = (item) => [item.id, item.name, item.description, item.drawing, item.image, item.published]

// Los elementos nuevos se agregan al final.
export const insertCategory = (item) => [
  `INSERT INTO categories (id, name, description, drawing, image, published, position)
   VALUES ($1, $2, $3, $4, $5, $6, (SELECT coalesce(max(position), 0) + 1 FROM categories))`,
  categoryValues(item),
]
export const insertProduct = (item) => [
  `INSERT INTO products (${PRODUCT_COLUMNS.join(', ')}, position)
   VALUES (${PRODUCT_COLUMNS.map((_, i) => `$${i + 1}`).join(', ')}, (SELECT coalesce(max(position), 0) + 1 FROM products))`,
  productValues(item),
]
const updateCategory = (item) => [
  'UPDATE categories SET name = $2, description = $3, drawing = $4, image = $5, published = $6 WHERE id = $1',
  categoryValues(item),
]
const updateProduct = (item) => [
  `UPDATE products SET ${PRODUCT_COLUMNS.slice(1).map((column, i) => `${column} = $${i + 2}`).join(', ')}, updated_at = now()
   WHERE id = $1`,
  productValues(item),
]

const TYPES = {
  category: {
    table: 'categories', normalize: normalizeCategory, insert: insertCategory, update: updateCategory, photos: (row) => [row.image],
  },
  product: {
    table: 'products', normalize: normalizeProduct, insert: insertProduct, update: updateProduct, photos: (row) => row.images,
  },
}

export async function readCatalog({ publicOnly }) {
  const [categories, products] = await Promise.all([
    query(`SELECT * FROM categories ${publicOnly ? 'WHERE published' : ''} ORDER BY position, id`),
    query(`SELECT products.* FROM products JOIN categories ON categories.id = category_id
      ${publicOnly ? 'WHERE products.published AND categories.published' : ''} ORDER BY products.position, products.id`),
  ])
  return {
    categories: categories.map(normalizeCategory),
    products: products.map((row) => normalizeProduct({ ...row, categoryId: row.category_id })),
  }
}

function check(item) {
  if (!item.name) throw new HttpError(400, 'Falta el nombre.')
  if (item.specs?.length > 50) throw new HttpError(400, 'Un producto puede tener hasta 50 especificaciones.')
  const texts = [...Object.values(item), ...(item.specs ?? []).flatMap((spec) => [spec.label, spec.value])]
  if (texts.some((value) => typeof value === 'string' && value.length > 5000)) throw new HttpError(400, 'Hay un texto demasiado largo.')
  if (JSON.stringify(item.options ?? {}).length > 40000) throw new HttpError(400, 'Las variantes ocupan demasiado; reduce valores o combinaciones.')
  const images = item.images ?? (item.image ? [item.image] : [])
  if (images.length > 20) throw new HttpError(400, 'Un producto puede tener hasta 20 fotos.')
  if (images.some((url) => url.length > 500 || !/^(https:\/\/|\/(?!\/))/.test(url))) throw new HttpError(400, 'Hay una foto con una dirección no válida.')
  return item
}

// Traduce los rechazos de la base (código repetido, categoría con productos) a mensajes claros.
async function write(action) {
  try {
    return await action()
  } catch (error) {
    if (error.code === '23505') {
      const repeatedCode = `${error.constraint} ${error.message}`.includes('products_code')
      throw new HttpError(409, repeatedCode ? 'Ya existe un producto con ese código.' : 'Ya existe un elemento igual. Intenta de nuevo.')
    }
    if (error.code === '23503') throw new HttpError(409, 'La categoría ya no existe o todavía tiene productos.')
    throw error
  }
}

export async function createItem(type, data) {
  const { table, normalize, insert } = TYPES[type]
  const item = check(normalize(data))
  item.id = createId(item.name, (await query(`SELECT id FROM ${table}`)).map((row) => row.id))
  await write(() => query(...insert(item)))
  return item
}

export async function updateItem(type, data) {
  const { table, normalize, update, photos } = TYPES[type]
  const item = check(normalize(data))
  const [before] = await query(`SELECT * FROM ${table} WHERE id = $1`, [item.id])
  if (!before) throw new HttpError(404, 'Este elemento ya no existe. Recarga la página.')
  await write(() => query(...update(item)))
  await removeUnusedPhotos(photos(before))
  return item
}

export async function deleteItem(type, id) {
  const { table, photos } = TYPES[type]
  const [row] = await write(() => query(`DELETE FROM ${table} WHERE id = $1 RETURNING *`, [id]))
  if (row) await removeUnusedPhotos(photos(row))
}

export const orderCategories = (ids) =>
  transaction(ids.map((id, index) => ['UPDATE categories SET position = $2 WHERE id = $1', [String(id), index + 1]]))

export async function replaceCatalog(data) {
  let next
  try {
    next = normalizeCatalog(data)
  } catch (error) {
    throw new HttpError(400, error.message)
  }
  ;[...next.categories, ...next.products].forEach(check)
  const before = await readCatalog({ publicOnly: false })
  await write(() => transaction([
    ['DELETE FROM products'],
    ['DELETE FROM categories'],
    ...next.categories.map(insertCategory),
    ...next.products.map(insertProduct),
  ]))
  await removeUnusedPhotos([...before.categories.map((item) => item.image), ...before.products.flatMap((item) => item.images)])
}

async function removeUnusedPhotos(urls) {
  const candidates = urls.filter(Boolean)
  if (candidates.length === 0) return
  try {
    const rows = await query(
      `SELECT url FROM jsonb_array_elements_text($1::jsonb) AS url
       WHERE NOT EXISTS (SELECT 1 FROM categories WHERE image = url)
         AND NOT EXISTS (SELECT 1 FROM products WHERE images @> to_jsonb(url))`,
      [JSON.stringify(candidates)],
    )
    await removePhotos(rows.map((row) => row.url))
  } catch (error) {
    // El cambio ya se guardó; una foto sobrante no debe mostrarse como error.
    console.error('No se pudieron borrar fotos sin uso.', error)
  }
}
