// Secciones de la página de inicio: cada una tiene su propia dirección (/nosotros, /servicios...).
const SECTIONS = ['inicio', 'productos', 'servicios', 'sectores', 'soluciones', 'infraestructura', 'nosotros', 'contacto']

export function parseRoute(path) {
  const [first = 'inicio', categoryId, productId, ...rest] = path.split('/').filter(Boolean)
  if (rest.length > 0) return { page: 'not-found' }
  if (first === 'productos' && productId) return { page: 'product', categoryId, productId }
  if (first === 'productos' && categoryId) return { page: 'category', categoryId }
  if (categoryId) return { page: 'not-found' }
  if (first === 'admin') return { page: 'admin' }
  if (first === 'catalogo') return { page: 'catalog' }
  if (SECTIONS.includes(first)) return { page: 'home', section: first }
  return { page: 'not-found' }
}

export const categoryUrl = (category) => `/productos/${category.id}`
export const productUrl = (product) => `/productos/${product.categoryId}/${product.id}`

// Enlaces compartidos antes del cambio: "/#/productos/x" pasa a "/productos/x" y "/#nosotros" a "/nosotros".
function redirectOldHash() {
  const { hash } = window.location
  if (!hash) return
  const path = hash.startsWith('#/') ? hash.slice(1) : `/${hash.slice(1)}`
  if (parseRoute(path).page !== 'not-found') window.history.replaceState(null, '', path)
}

redirectOldHash()

const listeners = new Set()
// "scroll" es la posición a recuperar al volver atrás; "initial" distingue la primera carga;
// "smooth" anima el desplazamiento solo entre secciones de la portada o entre categorías.
let current = { path: window.location.pathname, initial: true }

function update(next) {
  current = next
  listeners.forEach((listener) => listener())
}

export const getLocation = () => current

export function subscribeLocation(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function navigate(path) {
  window.history.replaceState({ scroll: window.scrollY }, '')
  if (path !== window.location.pathname) window.history.pushState(null, '', path)
  const { page } = parseRoute(path)
  const smooth =
    ['home', 'category'].includes(page) &&
    parseRoute(current.path).page === page &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  update({ path, smooth })
}

window.addEventListener('popstate', (event) => {
  redirectOldHash()
  update({ path: window.location.pathname, scroll: event.state?.scroll })
})

// Los enlaces internos siguen siendo <a href> normales; aquí se evita recargar la página al usarlos.
document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const link = event.target.closest?.('a[href^="/"]')
  if (!link || link.target || link.hasAttribute('download')) return
  event.preventDefault()
  navigate(link.pathname)
})
