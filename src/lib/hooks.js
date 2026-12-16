import { useSyncExternalStore } from 'react'
import { getSnapshot, subscribe } from './catalogStore'

/** Catálogo completo, incluidos los elementos ocultos (panel de administración). */
export const useCatalog = () => useSyncExternalStore(subscribe, getSnapshot)

/** Solo lo que debe ver el visitante. */
export function usePublicCatalog() {
  const { loaded, categories, products } = useCatalog()
  const visible = categories.filter((category) => category.published)
  const ids = new Set(visible.map((category) => category.id))
  return {
    loaded,
    categories: visible,
    products: products.filter((product) => product.published && ids.has(product.categoryId)),
  }
}

const subscribeHash = (listener) => {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

export const useHash = () => useSyncExternalStore(subscribeHash, () => window.location.hash)
