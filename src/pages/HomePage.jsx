import CategoryGrid from '../components/CategoryGrid'
import ProductCard from '../components/ProductCard'
import { CONTACT } from '../lib/contact'

// Textos del plan del cliente. No se publican capacidades, medidas ni datos de planta sin confirmar.
const LINES = [
  ['Fabricación', 'Perfiles, estructuras, componentes y productos metálicos desarrollados según medidas, planos o requerimientos.'],
  ['Comercialización y suministro', 'Perfiles, planchas, Aluzinc, vigas, materiales y productos industriales, propios o de proveedores.'],
  ['Soluciones y proyectos especiales', 'Evaluamos la necesidad, buscamos alternativas y coordinamos fabricación especializada, proveedores y logística.'],
]

const QUICK_LINKS = [
  ['/productos', 'Productos', 'Catálogo por categorías'],
  ['/servicios', 'Servicios', 'Procesos metalmecánicos'],
  ['/sectores', 'Sectores', 'A quiénes atendemos'],
  ['/soluciones', 'Soluciones especiales', 'Lo que podemos desarrollar'],
]

const SERVICES = [
  ['Corte láser', 'Corte de planchas y piezas metálicas según diseño o requerimiento.'],
  ['Corte con guillotina', 'Corte de planchas metálicas en las dimensiones requeridas.'],
  ['Plegado de planchas', 'Conformado y plegado de piezas metálicas.'],
  ['Soldadura MIG, TIG y láser', 'Uniones y fabricación de componentes metálicos.'],
  ['Pintura electrostática', 'Acabado y protección superficial de componentes.'],
  ['Estructuras metálicas', 'Fabricación de estructuras y componentes para proyectos.'],
  ['Diseño y fabricación según requerimiento', 'Desarrollo de productos a partir de planos, muestras, fotografías o especificaciones.'],
  ['Fabricación especializada coordinada', 'Gestión de procesos complementarios mediante proveedores especializados.', 'Coordinado con terceros'],
]

const SECTORS = [
  ['Minería y mantenimiento', 'Estructuras, componentes y piezas bajo plano para mantenimiento, además de perfiles y planchas.'],
  ['Construcción y arquitectura', 'Perfiles, vigas, coberturas metálicas y estructuras para obra.'],
  ['Industria manufacturera', 'Componentes a medida, mesas de trabajo, carros y equipamiento de planta.'],
  ['Retail y comercio', 'Góndolas, mobiliario comercial, gabinetes y estanterías.'],
  ['Agroindustria', 'Estructuras modulares, componentes metálicos y coberturas.'],
  ['Pesca y sector portuario', 'Componentes y estructuras metálicas según especificación.'],
  ['Infraestructura vial', 'Perfiles, planchas y elementos estructurales para proyectos.'],
  ['Logística y almacenamiento', 'Racks, estanterías industriales y carros de transporte.'],
  ['Contratistas y mantenimiento', 'Suministro de materiales y fabricación para contratistas, empresas de mantenimiento y centros comerciales.'],
]

const SOLUTIONS = [
  ['Lockers metálicos y gabinetes', 'Para vestuarios, oficinas y planta.'],
  ['Estanterías industriales y racks', 'Para almacenes y centros de distribución.'],
  ['Mesas de trabajo y carros de transporte', 'Para talleres, líneas de producción y almacenes.'],
  ['Góndolas y mobiliario comercial', 'Para tiendas y espacios de venta.'],
  ['Estructuras modulares para agroindustria', 'Soluciones adaptadas a cada operación.'],
  ['Componentes y productos especiales bajo plano', 'Piezas metálicas según tu diseño o muestra.'],
]

const EQUIPMENT = [
  ['Plegadora industrial', 'Conformado y plegado de planchas.'],
  ['Guillotina', 'Corte recto de planchas metálicas.'],
  ['Máquina de corte láser', 'Corte de piezas según diseño.'],
  ['Equipos de soldadura MIG, TIG y láser', 'Unión y fabricación de componentes.'],
  ['Horno de pintura electrostática', 'Acabado y protección superficial.'],
  ['Rolladora', 'Curvado de planchas y perfiles.'],
  ['Prensa hidráulica', 'Conformado y prensado de piezas.'],
]

const STEPS = [
  ['01', 'Evaluamos', 'Revisamos requerimientos, planos, cantidades y especificaciones.'],
  ['02', 'Definimos', 'Identificamos materiales, procesos y proveedores adecuados.'],
  ['03', 'Fabricamos', 'Ejecutamos internamente o coordinamos procesos especializados.'],
  ['04', 'Entregamos', 'Verificamos y coordinamos el despacho según lo acordado.'],
]

function Heading({ kicker, title, accent, children }) {
  return (
    <div className="section-heading">
      <div>
        <p className="section-kicker">{kicker}</p>
        <h2>{title} {accent && <span>{accent}</span>}</h2>
      </div>
      {children}
    </div>
  )
}

export default function HomePage({ catalog, onQuote }) {
  const { failed, categories, products } = catalog
  const featured = products.filter((product) => product.featured)

  return (
    <>
      <section className="hero" id="inicio">
        <img src="/images/hero.jpg" alt="Operación industrial y metalmecánica" />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <p className="eyebrow">NO SOLO VENDEMOS PRODUCTOS. ENCONTRAMOS SOLUCIONES.</p>
          <h1>Encontramos soluciones <span>para tus proyectos.</span></h1>
          <p className="hero-text">Fabricamos, comercializamos y suministramos productos metalmecánicos para la industria, construcción, minería y otros sectores.</p>
          <div className="hero-actions">
            <button className="button button-primary" type="button" onClick={() => onQuote()}>Cotizar requerimiento <b>→</b></button>
            <a className="button button-outline" href="/productos">Conocer nuestros productos</a>
          </div>
        </div>
      </section>

      <nav className="quick-links" aria-label="Accesos rápidos">
        {QUICK_LINKS.map(([href, title, text]) => (
          <a href={href} key={href}><strong>{title}</strong><span>{text}</span><b>→</b></a>
        ))}
      </nav>

      <section className="section section-lines">
        <div className="container">
          <Heading kicker="QUÉ HACEMOS" title="Tres formas de atender" accent="tu requerimiento." />
          <div className="lines-grid">
            {LINES.map(([title, text], index) => (
              <article className="line-card" key={title}>
                <span>0{index + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-catalog" id="productos">
        <div className="container">
          <Heading kicker="CATÁLOGO INDUSTRIAL" title="Nuestras categorías" accent="de productos">
            <button className="button button-primary" type="button" onClick={() => onQuote()}>Consultar un producto <b>→</b></button>
          </Heading>
          {failed && <p className="catalog-failed">No pudimos cargar el catálogo. Recarga la página o escríbenos por WhatsApp.</p>}
          <CategoryGrid categories={categories} products={products} />
          {featured.length > 0 && (
            <>
              <h3 className="featured-title">Productos destacados</h3>
              <div className="product-grid">
                {featured.map((product) => (
                  <ProductCard key={product.id} product={product} category={categories.find((item) => item.id === product.categoryId)} onQuote={onQuote} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="section section-gray" id="servicios">
        <div className="container">
          <Heading kicker="SERVICIOS METALMECÁNICOS" title="Procesos para fabricar" accent="lo que necesitas." />
          <div className="service-grid">
            {SERVICES.map(([title, text, note]) => (
              <article className="service-card" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
                {note && <span className="tag">{note}</span>}
              </article>
            ))}
          </div>
          <p className="section-note">El alcance de cada servicio (materiales, espesores y dimensiones) se confirma al evaluar tu requerimiento.</p>
        </div>
      </section>

      <section className="section" id="sectores">
        <div className="container">
          <Heading kicker="SECTORES QUE ATENDEMOS" title="Productos y soluciones" accent="para cada sector." />
          <div className="sector-grid">
            {SECTORS.map(([title, text]) => (
              <article className="sector-item" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-gray" id="soluciones">
        <div className="container">
          <Heading kicker="SOLUCIONES QUE PODEMOS DESARROLLAR" title="Ideas de lo que podemos" accent="fabricar o gestionar.">
            <button className="button button-primary" type="button" onClick={() => onQuote()}>Presentar un proyecto <b>→</b></button>
          </Heading>
          <div className="solution-grid">
            {SOLUTIONS.map(([title, text]) => (
              <article className="solution-card" key={title}>
                <span className="tag">Referencia ilustrativa</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <p className="section-note">Estos son ejemplos de productos que podemos fabricar, comercializar o gestionar; no corresponden a proyectos ejecutados.</p>
        </div>
      </section>

      <section className="section section-dark" id="infraestructura">
        <div className="container infra">
          <div className="infra-copy">
            <p className="section-kicker">INFRAESTRUCTURA</p>
            <h2>Planta, maquinaria y <span>recursos técnicos.</span></h2>
            <p>Contamos con equipos para corte, conformado, soldadura y acabado de productos metálicos. Cuando el alcance lo requiere, complementamos nuestros recursos con una red de proveedores y aliados especializados.</p>
            <button className="button button-primary" type="button" onClick={() => onQuote()}>Consultar disponibilidad <b>→</b></button>
          </div>
          <ul className="equipment-list">
            {EQUIPMENT.map(([title, text]) => (
              <li key={title}><strong>{title}</strong><span>{text}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="nosotros">
        <div className="container split">
          <div className="split-copy">
            <p className="section-kicker">NOSOTROS</p>
            <h2>Una empresa peruana de <span>soluciones metalmecánicas.</span></h2>
            <p>KENAMSA E.I.R.L. fabrica, comercializa y suministra productos metalmecánicos y soluciones industriales para empresas, proyectos y requerimientos especiales.</p>
            <p>Distinguimos siempre lo que fabricamos directamente, lo que comercializamos y lo que coordinamos con proveedores especializados. Nos comprometemos con una comunicación clara y con cumplir lo acordado.</p>
            <ul className="check-list">
              <li><b>✓</b> Atención de productos estándar y requerimientos especiales</li>
              <li><b>✓</b> Fabricación según medidas, planos o muestras</li>
              <li><b>✓</b> Alcance comercial en Perú, sujeto a coordinación logística</li>
            </ul>
          </div>
          <div className="image-composition">
            <img className="image-main" src="/images/industrial.jpg" alt="Proceso industrial metalmecánico" />
            <img className="image-secondary" src="/images/calidad.jpg" alt="Trabajo técnico especializado" />
          </div>
        </div>
        <div className="container">
          <h3 className="steps-title">Cómo atendemos un requerimiento</h3>
          <div className="process-grid">
            {STEPS.map(([number, title, text]) => (
              <article className="process-card" key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-contact" id="contacto">
        <div className="container contact">
          <div className="contact-copy">
            <p className="section-kicker">CONTACTO</p>
            <h2>Hablemos de tu <span>requerimiento.</span></h2>
            <p>Envíanos tu consulta con la información que tengas. Te responderemos por correo o teléfono.</p>
            <ul className="contact-list">
              <li><span>Dirección</span>{CONTACT.address}, {CONTACT.district}</li>
              <li><span>WhatsApp</span><a href={CONTACT.whatsappUrl} target="_blank" rel="noreferrer">{CONTACT.phone}</a></li>
              <li><span>Correo</span><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
            </ul>
            <div className="contact-actions">
              <button className="button button-primary" type="button" onClick={() => onQuote()}>Solicitar cotización <b>→</b></button>
              <a className="button button-outline-dark" href={CONTACT.whatsappUrl} target="_blank" rel="noreferrer">Escribir por WhatsApp</a>
            </div>
          </div>
          <iframe
            className="contact-map"
            title="Ubicación de KENAMSA en el mapa"
            src={`https://www.google.com/maps?q=${encodeURIComponent(`${CONTACT.address}, ${CONTACT.district}`)}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </>
  )
}
