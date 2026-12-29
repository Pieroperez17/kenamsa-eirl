import { lazy, Suspense, useEffect, useState } from 'react'
import Icon from './components/Icon'
import QuoteModal from './components/QuoteModal'
import { CONTACT } from './lib/contact'
import { useLocation, usePublicCatalog } from './lib/hooks'
import { categoryUrl, parseRoute } from './lib/routes'
import CatalogPage from './pages/CatalogPage'
import CategoryPage from './pages/CategoryPage'
import HomePage from './pages/HomePage'
import NotFound from './pages/NotFound'
import ProductPage from './pages/ProductPage'
import '@fontsource-variable/outfit'
import './App.css'
import './catalog.css'
import './quote.css'

const AdminPage = lazy(() => import('./pages/admin/AdminPage'))

const LOGO = '/images/logo-kenamsa.png'

// Todas las secciones de la portada, para el pie de página.
const SECTIONS = [
  ['inicio', 'Inicio'],
  ['productos', 'Productos'],
  ['servicios', 'Servicios'],
  ['sectores', 'Sectores'],
  ['soluciones', 'Soluciones'],
  ['infraestructura', 'Infraestructura'],
  ['nosotros', 'Nosotros'],
  ['contacto', 'Contacto'],
]

// Menú principal; Soluciones e Infraestructura quedan dentro de Servicios.
const SERVICE_LINKS = [
  ['/servicios', 'Servicios metalmecánicos'],
  ['/soluciones', 'Soluciones a medida'],
  ['/infraestructura', 'Planta y maquinaria'],
]
const MENU_SECTIONS = { productos: 'productos', servicios: 'servicios', soluciones: 'servicios', infraestructura: 'servicios' }

/** Opción del menú que corresponde a la página o sección abierta. */
function activeMenu(route) {
  if (['catalog', 'category', 'product'].includes(route.page)) return 'productos'
  if (route.page !== 'home') return ''
  return MENU_SECTIONS[route.section] ?? route.section
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [quoteOpen, setQuoteOpen] = useState(false)
  const [quoteRequest, setQuoteRequest] = useState({})
  const catalog = usePublicCatalog()
  const { loaded } = catalog
  const location = useLocation()
  const route = parseRoute(location.path)

  // Al cambiar de página la sección puede no existir todavía, así que el scroll se hace después de pintar.
  useEffect(() => {
    const { section } = parseRoute(location.path)
    const behavior = location.smooth ? 'smooth' : 'instant'
    if (location.scroll !== undefined) window.scrollTo({ top: location.scroll, behavior: 'instant' })
    else if (section && section !== 'inicio') document.getElementById(section)?.scrollIntoView({ behavior })
    else if (!location.initial) window.scrollTo({ top: 0, behavior })
  }, [location, loaded])

  // Además del producto, la ficha envía lo que el cliente ya eligió o escribió (ver QuoteModal).
  const openQuote = (request = {}) => {
    setQuoteRequest({ product: '', ...request })
    setQuoteOpen(true)
  }

  // Al elegir una opción se quita el foco, para que el submenú no quede abierto.
  const closeMenu = (event) => {
    setMenuOpen(false)
    event?.currentTarget.blur()
  }
  const active = activeMenu(route)
  const item = (id, label, children, long = false) => (
    <div className={children ? 'nav-item has-menu' : 'nav-item'} key={id}>
      <a href={`/${id}`} className={active === id ? 'active' : undefined} aria-current={active === id ? 'true' : undefined} onClick={closeMenu}>
        {label}{children && <Icon name="chevron" />}
      </a>
      {children && <div className={long ? 'submenu submenu-long' : 'submenu'}>{children}</div>}
    </div>
  )

  return (
    <>
      <header className="header">
        <a className="brand" href="/inicio" aria-label="KENAMSA inicio" onClick={closeMenu}>
          <img src={LOGO} alt="KENAMSA E.I.R.L." width="303" height="128" />
        </a>
        <button className="menu-button" type="button" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? '×' : '☰'}
        </button>
        <nav className={menuOpen ? 'nav open' : 'nav'} aria-label="Navegación principal">
          {item('inicio', 'Inicio')}
          {item('productos', 'Productos', (
            <>
              {catalog.categories.map((category) => <a key={category.id} href={categoryUrl(category)} onClick={closeMenu}>{category.name}</a>)}
              <a className="submenu-all" href="/productos" onClick={closeMenu}>Ver todas las categorías</a>
              <a className="submenu-all" href="/catalogo" onClick={closeMenu}>Catálogo completo en PDF</a>
            </>
          ), true)}
          {item('servicios', 'Servicios', SERVICE_LINKS.map(([href, label]) => <a key={href} href={href} onClick={closeMenu}>{label}</a>))}
          {item('sectores', 'Sectores')}
          {item('nosotros', 'Nosotros')}
          {item('contacto', 'Contacto')}
        </nav>
        <button className="header-cta" type="button" onClick={() => openQuote()}><Icon name="quote" />Solicitar cotización</button>
      </header>

      {route.page === 'catalog' && <main><CatalogPage /></main>}
      {route.page === 'category' && <main><CategoryPage categoryId={route.categoryId} onQuote={openQuote} /></main>}
      {route.page === 'product' && <main><ProductPage key={route.productId} productId={route.productId} onQuote={openQuote} /></main>}
      {route.page === 'admin' && <main><Suspense fallback={<div className="catalog-loading" />}><AdminPage /></Suspense></main>}
      {route.page === 'not-found' && <main><NotFound message="No encontramos esta página" /></main>}
      {route.page === 'home' && <main><HomePage catalog={catalog} onQuote={openQuote} /></main>}

      <footer>
        <div className="container footer-grid">
          <div>
            <a className="brand footer-brand" href="/inicio"><img src={LOGO} alt="KENAMSA E.I.R.L." width="303" height="128" loading="lazy" /></a>
            <p className="footer-claim">No solo vendemos productos. <span>Encontramos soluciones.</span></p>
            <p>Fabricación, comercialización y suministro de productos metalmecánicos y soluciones industriales.</p>
          </div>
          <div>
            <h3>Contacto</h3>
            <p>{CONTACT.address}<br />{CONTACT.district}</p>
            <p><a href={CONTACT.whatsappUrl} target="_blank" rel="noreferrer">WhatsApp {CONTACT.phone}</a></p>
            <p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
          </div>
          <nav className="footer-links" aria-label="Secciones">
            <h3>Secciones</h3>
            {SECTIONS.slice(1).map(([id, label]) => <a key={id} href={`/${id}`}>{label}</a>)}
            <a href="/catalogo">Catálogo</a>
          </nav>
        </div>
        <div className="footer-bottom"><div className="container"><span>© {new Date().getFullYear()} KENAMSA E.I.R.L.</span><span>Alcance comercial en Perú, sujeto a coordinación logística</span></div></div>
      </footer>

      <a className="whatsapp" href={CONTACT.whatsappUrl} target="_blank" rel="noreferrer" aria-label="Contactar por WhatsApp"><img src="/whatsapp.svg" alt="" width="28" height="28" /></a>

      {quoteOpen && <QuoteModal {...quoteRequest} onClose={() => setQuoteOpen(false)} />}
    </>
  )
}

export default App
