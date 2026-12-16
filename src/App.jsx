import { lazy, Suspense, useEffect, useState } from 'react'
import CategoryGrid from './components/CategoryGrid'
import FileDrop from './components/FileDrop'
import ProductCard from './components/ProductCard'
import { useLocation, usePublicCatalog } from './lib/hooks'
import { parseRoute } from './lib/routes'
import CategoryPage from './pages/CategoryPage'
import NotFound from './pages/NotFound'
import ProductPage from './pages/ProductPage'
import './App.css'
import './catalog.css'
import './quote.css'

const AdminPage = lazy(() => import('./pages/admin/AdminPage'))

const icon = {
  arrow: '→',
  phone: '☎',
  mail: '✉',
  pin: '●',
  check: '✓',
  menu: '☰',
  close: '×',
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [quoteOpen, setQuoteOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [quoteProduct, setQuoteProduct] = useState('')
  const { loaded, categories, products } = usePublicCatalog()
  const location = useLocation()
  const route = parseRoute(location.path)
  const featured = products.filter((product) => product.featured)

  // Al cambiar de página la sección puede no existir todavía, así que el scroll se hace después de pintar.
  useEffect(() => {
    const { section } = parseRoute(location.path)
    const behavior = location.smooth ? 'smooth' : 'instant'
    if (location.scroll !== undefined) window.scrollTo({ top: location.scroll, behavior: 'instant' })
    else if (section && section !== 'inicio') document.getElementById(section)?.scrollIntoView({ behavior })
    else if (!location.initial) window.scrollTo({ top: 0, behavior })
  }, [location, loaded])

  const openQuote = ({ product = '' } = {}) => {
    setQuoteProduct(product)
    setSubmitted(false)
    setQuoteOpen(true)
  }

  const submitQuote = (event) => {
    event.preventEvent?.()
    event.preventDefault()
    setSubmitted(true)
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <header className="header">
        <a className="brand" href="/inicio" aria-label="KENAMSA inicio" onClick={closeMenu}>
          <img src="/images/Logo_KENAMSA_EIRL_alta_calidad.png" alt="KENAMSA E.I.R.L." />
        </a>
        <button className="menu-button" type="button" aria-label="Abrir menú" onClick={() => setMenuOpen(!menuOpen)}>
          {icon[menuOpen ? 'close' : 'menu']}
        </button>
        <nav className={menuOpen ? 'nav open' : 'nav'} aria-label="Navegación principal">
          <a href="/inicio" onClick={closeMenu}>Inicio</a>
          <a href="/nosotros" onClick={closeMenu}>Nosotros</a>
          <a href="/productos" onClick={closeMenu}>Productos</a>
          <a href="/servicios" onClick={closeMenu}>Servicios</a>
          <a href="/contacto" onClick={closeMenu}>Contacto</a>
        </nav>
        <button className="header-cta" type="button" onClick={() => openQuote()}>Solicitar cotización</button>
      </header>

      {route.page === 'category' && <main><CategoryPage categoryId={route.categoryId} onQuote={openQuote} /></main>}
      {route.page === 'product' && <main><ProductPage key={route.productId} productId={route.productId} onQuote={openQuote} /></main>}
      {route.page === 'admin' && <main><Suspense fallback={<div className="catalog-loading" />}><AdminPage /></Suspense></main>}
      {route.page === 'not-found' && <main><NotFound message="No encontramos esta página" /></main>}
      {route.page === 'home' && <main>
        <section className="hero" id="inicio">
          <img src="/images/hero.jpg" alt="Operación industrial y metalmecánica" />
          <div className="hero-overlay" />
          <div className="container hero-content">
            <p className="eyebrow">SOLUCIONES INDUSTRIALES PARA TODO EL PERÚ</p>
            <h1>Fabricación, suministro y soluciones <span>cuando las necesitas.</span></h1>
            <p className="hero-text">Evaluamos, fabricamos y coordinamos productos industriales para la minería, construcción, agroindustria, comercio y logística.</p>
            <div className="hero-actions">
              <button className="button button-light" type="button" onClick={() => openQuote()}>Solicitar cotización <b>{icon.arrow}</b></button>
              <a className="text-link" href="/productos">Explorar productos <b>{icon.arrow}</b></a>
            </div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Beneficios">
          <div><strong>Integral</strong><span>Fabricación y suministro</span></div>
          <div><strong>A medida</strong><span>Soluciones bajo plano</span></div>
          <div><strong>1,000 m²</strong><span>Planta industrial</span></div>
          <div><strong>Todo el Perú</strong><span>Cobertura comercial</span></div>
        </section>

        <section className="section" id="nosotros">
          <div className="container split">
            <div className="split-copy">
              <p className="section-kicker">QUÉ HACEMOS</p>
              <h2>Un proveedor industrial, <span>no solo un catálogo.</span></h2>
              <p>KENAMSA desarrolla y coordina soluciones metalmecánicas e industriales. Podemos fabricar internamente, buscar alternativas entre proveedores especializados y ordenar el requerimiento completo hasta su entrega.</p>
              <ul className="check-list">
                <li><b>{icon.check}</b> Fabricación propia de productos metálicos</li>
                <li><b>{icon.check}</b> Comercialización y distribución industrial</li>
                <li><b>{icon.check}</b> Desarrollo de proyectos especiales</li>
              </ul>
              <a className="button button-dark" href="/servicios">Conoce nuestros servicios <b>{icon.arrow}</b></a>
            </div>
            <div className="image-composition">
              <img className="image-main" src="/images/industrial.jpg" alt="Proceso industrial metalmecánico" />
              <img className="image-secondary" src="/images/calidad.jpg" alt="Trabajo técnico especializado" />
              <div className="experience-card"><strong>Integral</strong><span>Fabricación<br />& suministro</span></div>
            </div>
          </div>
        </section>

        <section className="section section-catalog" id="productos">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="section-kicker">CATÁLOGO INDUSTRIAL</p>
                <h2>Nuestras categorías <span>de productos</span></h2>
              </div>
              <button className="button button-dark" type="button" onClick={() => openQuote()}>Consultar un producto <b>{icon.arrow}</b></button>
            </div>
            <CategoryGrid categories={categories} products={products} />
            {featured.length > 0 && (
              <>
                <h3 className="featured-title">Productos destacados</h3>
                <div className="product-grid">
                  {featured.map((product) => (
                    <ProductCard key={product.id} product={product} category={categories.find((item) => item.id === product.categoryId)} onQuote={openQuote} />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        <section className="section" id="servicios">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="section-kicker">CAPACIDAD Y PROCESOS</p>
                <h2>De la necesidad al <span>producto terminado.</span></h2>
              </div>
            </div>
            <div className="process-grid">
              {[
                ['01', 'Evaluamos', 'Revisamos requerimientos, planos, cantidades y especificaciones.'],
                ['02', 'Definimos', 'Identificamos materiales, procesos y proveedores adecuados.'],
                ['03', 'Fabricamos', 'Ejecutamos internamente o coordinamos procesos especializados.'],
                ['04', 'Entregamos', 'Verificamos y coordinamos el despacho según lo acordado.'],
              ].map(([number, title, text]) => (
                <article className="process-card" key={number}>
                  <span>{number}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="special" id="solicitud">
          <img src="/images/producto.jpg" alt="Proyecto industrial especial" />
          <div className="special-overlay" />
          <div className="container special-content">
            <p className="section-kicker">PROYECTOS ESPECIALES</p>
            <h2>¿No encuentras lo que necesitas?</h2>
            <p>Cuéntanos tu requerimiento. Evaluamos alternativas de fabricación y suministro para ayudarte a encontrar una solución.</p>
            <button className="button button-light" type="button" onClick={() => openQuote()}>Presentar un proyecto <b>{icon.arrow}</b></button>
          </div>
        </section>

        <section className="cta" id="contacto">
          <div className="container cta-inner">
            <div>
              <p className="section-kicker">HABLEMOS DE TU REQUERIMIENTO</p>
              <h2>Cuando necesitas una solución industrial, cuenta con KENAMSA.</h2>
            </div>
            <button className="button button-light" type="button" onClick={() => openQuote()}>Solicitar cotización <b>{icon.arrow}</b></button>
          </div>
        </section>
      </main>}

      <footer>
        <div className="container footer-grid">
          <div>
            <a className="brand footer-brand" href="/inicio"><img src="/images/Logo_KENAMSA_EIRL_alta_calidad.png" alt="KENAMSA E.I.R.L." /></a>
            <p>Fabricación, suministro y soluciones para la industria.</p>
          </div>
          <div>
            <h3>Contacto</h3>
            <p>{icon.pin} Calle Los Taladros 270<br /><span>Independencia, Lima, Perú</span></p>
            <p>{icon.phone} 949 093 286</p>
            <p>{icon.mail} kenamsaeirl61@gmail.com</p>
          </div>
          <div>
            <h3>Enlaces</h3>
            <a href="/nosotros">Nosotros</a>
            <a href="/productos">Productos</a>
            <a href="/servicios">Servicios</a>
            <a href="/contacto">Contacto</a>
          </div>
        </div>
        <div className="footer-bottom"><div className="container"><span>© 2026 KENAMSA E.I.R.L.</span><span>Cobertura comercial: todo el Perú</span></div></div>
      </footer>

      <a className="whatsapp" href="https://wa.me/51949093286" target="_blank" rel="noreferrer" aria-label="Contactar por WhatsApp"><img src="/whatsapp.svg" alt="" width="28" height="28" /></a>

      {quoteOpen && (
        <div className="modal-backdrop" role="presentation" onDragOver={(event) => event.preventDefault()} onDrop={(event) => event.preventDefault()} onMouseDown={(event) => event.target === event.currentTarget && setQuoteOpen(false)}>
          <section className="quote-modal" role="dialog" aria-modal="true" aria-labelledby="quote-title">
            <button className="modal-close" type="button" aria-label="Cerrar" onClick={() => setQuoteOpen(false)}>{icon.close}</button>
            {submitted ? (
              <div className="success-state">
                <span>{icon.check}</span>
                <h2 id="quote-title">Solicitud registrada</h2>
                <p>En esta versión de preview, los datos quedan listos para integrarse con el backend.</p>
                <button className="button button-dark" type="button" onClick={() => setQuoteOpen(false)}>Cerrar</button>
              </div>
            ) : (
              <>
                <div className="quote-head">
                  <h2 id="quote-title">Solicita tu cotización</h2>
                  <p>Cuéntanos qué necesitas y adjunta planos o fotos si los tienes.</p>
                </div>
                <form className="quote-form" onSubmit={submitQuote}>
                  <div className="quote-body">
                    <div className="form-grid">
                      <label className="quote-field">Nombre y apellidos *<input name="name" required autoComplete="name" placeholder="Tu nombre" /></label>
                      <label className="quote-field">Empresa<input name="company" autoComplete="organization" placeholder="Nombre de la empresa" /></label>
                      <label className="quote-field">Teléfono *<input name="phone" type="tel" required autoComplete="tel" placeholder="999 999 999" /></label>
                      <label className="quote-field">Correo *<input name="email" type="email" required autoComplete="email" placeholder="correo@empresa.com" /></label>
                      <label className="quote-field">Tipo de solicitud<select name="type"><option>Cotización de producto</option><option>Fabricación bajo plano</option><option>Proyecto especial</option><option>Distribución y suministro</option></select></label>
                      <label className="quote-field">Cantidad<input name="quantity" placeholder="Ej. 50 unidades" /></label>
                    </div>
                    <label className="quote-field">Producto o categoría<input name="product" defaultValue={quoteProduct} placeholder="Ej. Perfil metálico C" /></label>
                    <label className="quote-field">Requerimiento *<textarea name="details" required rows="4" placeholder="Dimensiones, material, acabado y especificaciones"></textarea></label>
                    <FileDrop name="files" label="Planos, fotos o documentos" />
                  </div>
                  <div className="quote-foot">
                    <p>* Campos obligatorios</p>
                    <button className="button button-dark" type="submit">Enviar solicitud <b>{icon.arrow}</b></button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </>
  )
}

export default App
