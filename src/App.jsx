import { useState } from 'react'
import './App.css'

const icon = {
  arrow: '→',
  phone: '☎',
  mail: '✉',
  pin: '●',
  check: '✓',
  menu: '☰',
  close: '×',
}

const lines = [
  { name: 'Equipamiento industrial', count: '10 productos', color: '#dcecf5', mark: 'EI' },
  { name: 'Construcción y arquitectura', count: '7 productos', color: '#dfece3', mark: 'CA' },
  { name: 'Minería y mantenimiento', count: '7 productos', color: '#e8e4d7', mark: 'MM' },
  { name: 'Retail y comercio', count: '6 productos', color: '#e4edf2', mark: 'RC' },
  { name: 'Infraestructura vial', count: '5 productos', color: '#eee3da', mark: 'IV' },
  { name: 'Agroindustria', count: '8 productos', color: '#dde8df', mark: 'AG' },
  { name: 'Logística y almacenamiento', count: '7 productos', color: '#dde6ed', mark: 'LA' },
]

const products = [
  { code: 'KMS-PER-001', name: 'Perfil metálico C', line: 'Equipamiento industrial', image: '/images/industrial.jpg' },
  { code: 'KMS-EST-014', name: 'Componente estructural', line: 'Construcción y arquitectura', image: '/images/calidad.jpg' },
  { code: 'KMS-MIN-022', name: 'Pieza para mantenimiento', line: 'Minería y mantenimiento', image: '/images/producto.jpg' },
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [quoteOpen, setQuoteOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const openQuote = () => {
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
        <a className="brand" href="#inicio" aria-label="KENAMSA inicio" onClick={closeMenu}>
          <img src="/images/Logo_KENAMSA_EIRL_alta_calidad.png" alt="KENAMSA E.I.R.L." />
        </a>
        <button className="menu-button" type="button" aria-label="Abrir menú" onClick={() => setMenuOpen(!menuOpen)}>
          {icon[menuOpen ? 'close' : 'menu']}
        </button>
        <nav className={menuOpen ? 'nav open' : 'nav'} aria-label="Navegación principal">
          <a href="#inicio" onClick={closeMenu}>Inicio</a>
          <a href="#nosotros" onClick={closeMenu}>Nosotros</a>
          <a href="#productos" onClick={closeMenu}>Productos</a>
          <a href="#servicios" onClick={closeMenu}>Servicios</a>
          <a href="#sectores" onClick={closeMenu}>Sectores</a>
          <a href="#contacto" onClick={closeMenu}>Contacto</a>
        </nav>
        <button className="header-cta" type="button" onClick={openQuote}>Solicitar cotización</button>
      </header>

      <main>
        <section className="hero" id="inicio">
          <img src="/images/hero.jpg" alt="Operación industrial y metalmecánica" />
          <div className="hero-overlay" />
          <div className="container hero-content">
            <p className="eyebrow">SOLUCIONES INDUSTRIALES PARA TODO EL PERÚ</p>
            <h1>Fabricación, suministro y soluciones <span>cuando las necesitas.</span></h1>
            <p className="hero-text">Evaluamos, fabricamos y coordinamos productos industriales para la minería, construcción, agroindustria, comercio y logística.</p>
            <div className="hero-actions">
              <button className="button button-light" type="button" onClick={openQuote}>Solicitar cotización <b>{icon.arrow}</b></button>
              <a className="text-link" href="#productos">Explorar productos <b>{icon.arrow}</b></a>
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
              <a className="button button-dark" href="#servicios">Conoce nuestros servicios <b>{icon.arrow}</b></a>
            </div>
            <div className="image-composition">
              <img className="image-main" src="/images/industrial.jpg" alt="Proceso industrial metalmecánico" />
              <img className="image-secondary" src="/images/calidad.jpg" alt="Trabajo técnico especializado" />
              <div className="experience-card"><strong>Integral</strong><span>Fabricación<br />& suministro</span></div>
            </div>
          </div>
        </section>

        <section className="section section-blue" id="productos">
          <div className="container">
            <div className="section-heading heading-light">
              <div>
                <p className="section-kicker">CATÁLOGO INDUSTRIAL</p>
                <h2>Líneas comerciales <span>para tu operación.</span></h2>
              </div>
              <button className="button button-outline" type="button" onClick={openQuote}>Buscar un producto <b>{icon.arrow}</b></button>
            </div>
            <div className="lines-grid">
              {lines.map((line) => (
                <article className="line-card" key={line.name}>
                  <div className="line-symbol" style={{ background: line.color }}>{line.mark}</div>
                  <h3>{line.name}</h3>
                  <p>{line.count}</p>
                  <a href="#solicitud" onClick={openQuote} aria-label={`Consultar ${line.name}`}>{icon.arrow}</a>
                </article>
              ))}
            </div>
            <div className="product-row">
              {products.map((product) => (
                <article className="product-card" key={product.code}>
                  <div className="product-image"><img src={product.image} alt={product.name} /><span>{product.code}</span></div>
                  <div className="product-info">
                    <p>{product.line}</p>
                    <h3>{product.name}</h3>
                    <button type="button" onClick={openQuote}>Solicitar cotización <b>{icon.arrow}</b></button>
                  </div>
                </article>
              ))}
            </div>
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
            <button className="button button-light" type="button" onClick={openQuote}>Presentar un proyecto <b>{icon.arrow}</b></button>
          </div>
        </section>

        <section className="section sectors" id="sectores">
          <div className="container">
            <p className="section-kicker">SOLUCIONES POR SECTOR</p>
            <h2>Atención industrial <span>a diferentes operaciones.</span></h2>
            <div className="sector-grid">
              {['Minería y mantenimiento', 'Construcción', 'Agroindustria', 'Retail y comercio', 'Infraestructura vial', 'Logística y almacenamiento'].map((sector) => (
                <div className="sector-card" key={sector}><span>{icon.check}</span><h3>{sector}</h3><a href="#solicitud" onClick={openQuote}>Consultar {icon.arrow}</a></div>
              ))}
            </div>
          </div>
        </section>

        <section className="cta" id="contacto">
          <div className="container cta-inner">
            <div>
              <p className="section-kicker">HABLEMOS DE TU REQUERIMIENTO</p>
              <h2>Cuando necesitas una solución industrial, cuenta con KENAMSA.</h2>
            </div>
            <button className="button button-light" type="button" onClick={openQuote}>Solicitar cotización <b>{icon.arrow}</b></button>
          </div>
        </section>
      </main>

      <footer>
        <div className="container footer-grid">
          <div>
            <a className="brand footer-brand" href="#inicio"><img src="/images/Logo_KENAMSA_EIRL_alta_calidad.png" alt="KENAMSA E.I.R.L." /></a>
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
            <a href="#nosotros">Nosotros</a>
            <a href="#productos">Productos</a>
            <a href="#servicios">Servicios</a>
            <a href="#contacto">Contacto</a>
          </div>
        </div>
        <div className="footer-bottom"><div className="container"><span>© 2026 KENAMSA E.I.R.L.</span><span>Cobertura comercial: todo el Perú</span></div></div>
      </footer>

      <a className="whatsapp" href="https://wa.me/51949093286" target="_blank" rel="noreferrer" aria-label="Contactar por WhatsApp">W</a>

      {quoteOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setQuoteOpen(false)}>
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
                <p className="section-kicker">SOLICITUD DE COTIZACIÓN</p>
                <h2 id="quote-title">Cuéntanos qué necesitas</h2>
                <form onSubmit={submitQuote}>
                  <div className="form-grid">
                    <label>Nombre y apellidos<input name="name" required placeholder="Tu nombre" /></label>
                    <label>Empresa<input name="company" placeholder="Nombre de la empresa" /></label>
                    <label>Teléfono<input name="phone" required placeholder="999 999 999" /></label>
                    <label>Correo<input name="email" type="email" required placeholder="correo@empresa.com" /></label>
                    <label>Tipo de solicitud<select name="type"><option>Cotización de producto</option><option>Fabricación bajo plano</option><option>Proyecto especial</option><option>Distribución y suministro</option></select></label>
                    <label>Cantidad<input name="quantity" placeholder="Ej. 50 unidades" /></label>
                  </div>
                  <label>Requerimiento<textarea name="details" required rows="4" placeholder="Producto, dimensiones, material, acabado y especificaciones"></textarea></label>
                  <label className="file-field">Adjuntar plano o archivo<input name="file" type="file" accept=".pdf,.xlsx,.xls,.jpg,.jpeg,.png,.dwg" /></label>
                  <button className="button button-dark" type="submit">Enviar solicitud <b>{icon.arrow}</b></button>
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
