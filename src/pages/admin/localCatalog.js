// Antes del backend, el panel guardaba el catálogo en el navegador (IndexedDB).
// Esto permite recuperar ese trabajo y subirlo a la base de datos.
import { normalizeCatalog } from '../../lib/catalogModel'

const DB_NAME = 'kenamsa'

export async function readLocalCatalog() {
  try {
    const exists = (await indexedDB.databases()).some((db) => db.name === DB_NAME)
    if (!exists) return null
    const saved = await new Promise((resolve, reject) => {
      const open = indexedDB.open(DB_NAME)
      open.onerror = () => reject(open.error)
      open.onsuccess = () => {
        const db = open.result
        if (!db.objectStoreNames.contains('catalog')) {
          db.close()
          return resolve(null)
        }
        const request = db.transaction('catalog').objectStore('catalog').get('current')
        request.onsuccess = () => { db.close(); resolve(request.result) }
        request.onerror = () => { db.close(); reject(request.error) }
      }
    })
    return saved ? normalizeCatalog(saved) : null
  } catch {
    return null
  }
}

export const discardLocalCatalog = () =>
  new Promise((resolve) => {
    const request = indexedDB.deleteDatabase(DB_NAME)
    request.onsuccess = request.onerror = request.onblocked = () => resolve()
  })
