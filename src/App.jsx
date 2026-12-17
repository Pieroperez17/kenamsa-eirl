import { lazy, Suspense, useEffect, useState } from 'react'
import QuoteModal from './components/QuoteModal'
import { CONTACT } from './lib/contact'
import { useLocation, usePublicCatalog } from './lib/hooks'
import { parseRoute } from './lib/routes'
import CategoryPage from './pages/CategoryPage'
import HomePage from './pages/HomePage'
import NotFound from './pages/NotFound'
import ProductPage from './pages/ProductPage'
import './App.css'
import './catalog.css'
import './quote.css'

const AdminPage = lazy(() => import('./pages/admin/AdminPage'))

const MENU = [
  ['inicio', 'Inicio'],
  ['productos', 'Productos'],
  ['servicios', 'Servicios'],
  ['sectores', 'Sectores'],
  ['soluciones', 'Soluciones'],
  ['infraestructura', 'Infraestructura'],
  ['nosotros', 'Nosotros'],
  ['contacto', 'Contacto'],
]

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

  // "configuration" y "quantity" llegan desde el selector de variantes de la ficha.
  const openQuote = ({ product = '', configuration = '', quantity = '' } = {}) => {
    setQuoteRequest({ product, configuration, quantity })
    setQuoteOpen(true)
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <header className="header">
        <a className="brand" href="/inicio" aria-label="KENAMSA inicio" onClick={closeMenu}>
          <img src="/images/Logo_KENAMSA_EIRL_alta_calidad.png" alt="KENAMSA E.I.R.L." />
        </a>
        <button className="menu-button" type="button" aria-label="Abrir menú" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? '×' : '☰'}
        </button>
        <nav className={menuOpen ? 'nav open' : 'nav'} aria-label="Navegación principal">
          {MENU.map(([id, label]) => (
            <a key={id} href={`/${id}`} onClick={closeMenu}>{label}</a>
          ))}
        </nav>
        <button className="header-cta" type="button" onClick={() => openQuote()}>Solicitar cotización</button>
      </header>

      {route.page === 'category' && <main><CategoryPage categoryId={route.categoryId} onQuote={openQuote} /></main>}
      {route.page === 'product' && <main><ProductPage key={route.productId} productId={route.productId} onQuote={openQuote} /></main>}
      {route.page === 'admin' && <main><Suspense fallback={<div className="catalog-loading" />}><AdminPage /></Suspense></main>}
      {route.page === 'not-found' && <main><NotFound message="No encontramos esta página" /></main>}
      {route.page === 'home' && <main><HomePage catalog={catalog} onQuote={openQuote} /></main>}

      <footer>
        <div className="container footer-grid">
          <div>
            <a className="brand footer-brand" href="/inicio"><img src="/images/Logo_KENAMSA_EIRL_alta_calidad.png" alt="KENAMSA E.I.R.L." /></a>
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
            {MENU.slice(1).map(([id, label]) => <a key={id} href={`/${id}`}>{label}</a>)}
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
