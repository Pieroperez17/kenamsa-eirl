// "#/..." son páginas; cualquier otro hash ("#nosotros") es un ancla de la página de inicio.
export function parseRoute(hash) {
  if (!hash.startsWith('#/')) return { page: 'home', anchor: hash.slice(1) }
  const [section, categoryId, productId] = hash.slice(2).split('/')
  if (section === 'admin') return { page: 'admin' }
  if (section === 'productos' && productId) return { page: 'product', categoryId, productId }
  if (section === 'productos' && categoryId) return { page: 'category', categoryId }
  return { page: 'home', anchor: 'productos' }
}

export const categoryUrl = (category) => `#/productos/${category.id}`
export const productUrl = (product) => `#/productos/${product.categoryId}/${product.id}`
