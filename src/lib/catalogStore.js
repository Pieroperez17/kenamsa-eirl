// Catálogo que ve el visitante. El panel lo administra con su propia API (src/pages/admin/adminApi.js).
const listeners = new Set()
let state = { loaded: false, failed: false, categories: [], products: [] }

function setState(next) {
  state = next
  listeners.forEach((listener) => listener())
}

/** Con "fresh" se salta la copia que Vercel guarda unos segundos; se usa después de editar en el panel. */
export async function loadCatalog({ fresh = false } = {}) {
  try {
    const response = await fetch(fresh ? `/api/catalog?v=${Date.now()}` : '/api/catalog')
    if (!response.ok) throw new Error(`Respuesta ${response.status}`)
    const { categories, products } = await response.json()
    setState({ loaded: true, failed: false, categories, products })
  } catch (error) {
    console.error('No se pudo cargar el catálogo.', error)
    // Si ya había un catálogo en pantalla, se conserva.
    if (!state.loaded || state.failed) setState({ ...state, loaded: true, failed: true })
  }
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getSnapshot = () => state

loadCatalog()
