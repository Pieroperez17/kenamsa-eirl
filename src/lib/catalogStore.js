// Única puerta de entrada a los datos del catálogo.
// Hoy: datos iniciales en src/data/catalog.json y cambios del panel en IndexedDB (solo este navegador).
// Con backend: basta con reemplazar readSaved / writeSaved / clearSaved por llamadas a la API.
import seed from '../data/catalog.json'

const DB_NAME = 'kenamsa'
const STORE = 'catalog'
const KEY = 'current'

const listeners = new Set()
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('kenamsa-catalog')
let state = { loaded: false, edited: false, categories: [], products: [] }

function setState(saved) {
  state = { loaded: true, edited: Boolean(saved), ...normalizeCatalog(saved ?? seed) }
  listeners.forEach((listener) => listener())
}

function withStore(mode, action) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, 1)
    open.onupgradeneeded = () => open.result.createObjectStore(STORE)
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction(STORE, mode)
      const request = action(tx.objectStore(STORE))
      tx.oncomplete = () => { db.close(); resolve(request.result) }
      tx.onerror = tx.onabort = () => { db.close(); reject(tx.error) }
    }
  })
}

const readSaved = () => withStore('readonly', (store) => store.get(KEY))
const writeSaved = (catalog) => withStore('readwrite', (store) => store.put(catalog, KEY))
const clearSaved = () => withStore('readwrite', (store) => store.delete(KEY))

async function load() {
  try {
    setState(await readSaved())
  } catch {
    setState(null)
  }
}

const text = (value) => (typeof value === 'string' ? value : '')

/** Completa campos faltantes y rechaza archivos que no son un catálogo válido. */
export function normalizeCatalog(data) {
  if (!Array.isArray(data?.categories) || !Array.isArray(data?.products)) {
    throw new Error('El archivo no contiene un catálogo de KENAMSA.')
  }
  const categories = data.categories.map((item) => ({
    id: text(item?.id),
    name: text(item?.name),
    description: text(item?.description),
    drawing: text(item?.drawing),
    image: text(item?.image),
    published: item?.published !== false,
  }))
  const products = data.products.map((item) => ({
    id: text(item?.id),
    code: text(item?.code),
    name: text(item?.name),
    categoryId: text(item?.categoryId),
    description: text(item?.description),
    material: text(item?.material),
    dimensions: text(item?.dimensions),
    thickness: text(item?.thickness),
    finish: text(item?.finish),
    applications: text(item?.applications),
    supply: text(item?.supply),
    specs: (Array.isArray(item?.specs) ? item.specs : []).map((spec) => ({ label: text(spec?.label), value: text(spec?.value) })),
    drawing: text(item?.drawing),
    images: (Array.isArray(item?.images) ? item.images : []).filter((src) => typeof src === 'string' && src),
    featured: item?.featured === true,
    published: item?.published !== false,
  }))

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

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getSnapshot = () => state

/** Guarda el catálogo completo. Falla (rechaza) si el navegador no puede guardarlo. */
export async function saveCatalog(catalog) {
  const next = normalizeCatalog(catalog)
  await writeSaved(next)
  setState(next)
  channel?.postMessage('changed')
}

export async function resetCatalog() {
  await clearSaved()
  setState(null)
  channel?.postMessage('changed')
}

const upsert = (list, item) =>
  list.some((current) => current.id === item.id)
    ? list.map((current) => (current.id === item.id ? item : current))
    : [...list, item]

export const saveCategory = (category) =>
  saveCatalog({ ...state, categories: upsert(state.categories, category) })

export const saveProduct = (product) =>
  saveCatalog({ ...state, products: upsert(state.products, product) })

export const deleteCategory = (id) =>
  saveCatalog({ ...state, categories: state.categories.filter((item) => item.id !== id) })

export const deleteProduct = (id) =>
  saveCatalog({ ...state, products: state.products.filter((item) => item.id !== id) })

export function moveCategory(id, step) {
  const categories = [...state.categories]
  const from = categories.findIndex((item) => item.id === id)
  const to = from + step
  if (from < 0 || to < 0 || to >= categories.length) return Promise.resolve()
  ;[categories[from], categories[to]] = [categories[to], categories[from]]
  return saveCatalog({ ...state, categories })
}

/** Identificador estable para la URL; no cambia aunque luego se edite el nombre. */
export function createId(name, list) {
  const base = name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item'
  const used = new Set(list.map((item) => item.id))
  let id = base
  for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`
  return id
}

if (channel) channel.onmessage = load
load()
