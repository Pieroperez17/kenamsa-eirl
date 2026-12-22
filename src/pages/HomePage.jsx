import CategoryGrid from '../components/CategoryGrid'
import Drawing from '../components/Drawing'
import Icon from '../components/Icon'
import ProductCard from '../components/ProductCard'
import { CONTACT } from '../lib/contact'
import { SERVICES, SOLUTIONS, STEPS, VALUES } from '../lib/siteContent'

// Textos del plan del cliente. No se publican capacidades, medidas ni datos de planta sin confirmar.

// Las tres líneas principales, debajo de la portada. El último dato, si está, encuadra la foto.
const HIGHLIGHTS = [
  ['/productos/estructuras-y-fabricacion-metalica', 'estructuras', 'Estructuras metálicas', 'Fabricación, montaje y suministro de estructuras industriales y comerciales.'],
  ['/servicios', 'fabricacion-plegadora', 'Fabricación metalmecánica', 'Corte, plegado, soldadura y procesamiento de planchas y componentes metálicos.', '68% center'],
  ['/productos', 'suministro-acero', 'Suministro de acero', 'Perfiles, planchas, vigas, Aluzinc y productos de acero.', '30% center'],
]

// Sectores: título, texto, ícono y foto (public/images/sectores/), según el diseño enviado por KENAMSA.
const SECTORS = [
  ['Minería e industria minera', 'Componentes, estructuras y piezas metálicas según planos. Suministro de perfiles y planchas.', 'mining', '/images/sectores/mineria.jpg'],
  ['Construcción y obras civiles', 'Estructuras metálicas, perfiles, vigas, coberturas, cerramientos y productos de acero para proyectos de obra.', 'crane', '/images/sectores/construccion.jpg'],
  ['Industria manufacturera', 'Fabricación y procesamiento de componentes, bases, soportes y equipamiento para plantas.', 'factory', '/images/sectores/manufactura.jpg'],
  ['Agroindustria', 'Estructuras, coberturas y componentes metálicos para instalaciones agroindustriales.', 'leaf', '/images/sectores/agroindustria.jpg'],
  ['Comercio y retail', 'Góndolas, mostradores, mobiliario comercial y equipamiento metálico para establecimientos.', 'cart', '/images/sectores/comercio.jpg'],
  ['Logística y almacenamiento', 'Racks, estanterías industriales, parihuelas metálicas y carros de transporte.', 'layers', '/images/sectores/logistica.jpg'],
  ['Pesca y sector portuario', 'Fabricación de componentes, soportes y estructuras para instalaciones y operaciones del sector.', 'ship', '/images/sectores/pesca.jpg'],
  ['Contratistas y mantenimiento', 'Suministro de acero, procesamiento de materiales y fabricación de piezas para trabajos de mantenimiento y obra.', 'tools', '/images/sectores/contratistas.jpg'],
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

function Heading({ kicker, title, accent, line, children }) {
  return (
    <div className="section-heading">
      <div>
        <p className={line ? 'kicker-line' : 'section-kicker'}>{kicker}</p>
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
        <img src="/images/portada/hero-soldadores.jpg" alt="Dos soldadores trabajan sobre una viga de acero en una planta metalmecánica" fetchPriority="high" />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <p className="eyebrow">ESTRUCTURAS METÁLICAS Y METALMECÁNICA</p>
          <h1>Diseño, fabricación y suministro de <span>estructuras metálicas</span> y <span>soluciones metalmecánicas.</span></h1>
          <p className="hero-text">Desarrollamos estructuras, componentes y productos metálicos para proyectos industriales, mineros, comerciales y de construcción.</p>
          <div className="hero-actions">
            <button className="button button-primary" type="button" onClick={() => onQuote()}><Icon name="quote" />Solicitar cotización <b>→</b></button>
            <a className="button button-outline" href="/servicios"><Icon name="gear" />Conocer nuestros servicios</a>
          </div>
        </div>
      </section>

      <nav className="highlights container" aria-label="Lo que hacemos">
        {HIGHLIGHTS.map(([href, image, title, text, focus]) => (
          <a href={href} key={href}>
            <img src={`/images/portada/${image}.jpg`} alt="" width="640" height="400" style={focus && { objectPosition: focus }} />
            <span>
              <strong>{title}</strong>
              <span>{text}</span>
            </span>
          </a>
        ))}
      </nav>

      <section className="section-process" aria-labelledby="proceso-title">
        <img className="process-photo" src="/images/proceso/supervisor.jpg" alt="" loading="lazy" />
        <div className="container process">
          <div className="process-intro">
            <p className="kicker-line">NUESTRA FORMA DE TRABAJAR</p>
            <h2 id="proceso-title">De tu requerimiento <span>a una solución.</span></h2>
            <p>Te acompañamos en cada etapa, desde la evaluación de tu necesidad hasta la fabricación o suministro final, con asesoría técnica y compromiso de cumplimiento.</p>
          </div>
          <ol className="process-steps">
            {STEPS.map((step) => (
              <li className="process-step" key={step.number}>
                <img src={`/images/proceso/${step.image}.jpg`} alt="" width="520" height="359" loading="lazy" />
                <span className="process-step-icon"><Icon name={step.icon} /></span>
                <p className="process-step-number">{step.number}.</p>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                {step !== STEPS.at(-1) && <span className="process-step-next" aria-hidden="true"><Icon name="next" /></span>}
              </li>
            ))}
          </ol>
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
          <Heading kicker="SERVICIOS METALMECÁNICOS" title="Procesamos y fabricamos" accent="lo que tu empresa necesita.">
            <button className="button button-primary" type="button" onClick={() => onQuote()}>Solicitar cotización <b>→</b></button>
          </Heading>
          <div className="service-grid">
            {SERVICES.map((service) => (
              <article className="service-card" key={service.title}>
                <div className="service-visual">
                  {service.image
                    ? <img src={service.image} alt="" loading="lazy" />
                    : <svg viewBox="0 0 66 64" aria-hidden="true"><path d={service.icon} /></svg>}
                </div>
                <div className="service-copy">
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                  <button className="button button-outline-dark" type="button" onClick={() => onQuote({ product: `Servicio: ${service.title.replace(/^Servicio de /, '')}` })}>{service.action}</button>
                </div>
              </article>
            ))}
          </div>
          <p className="section-note">Atendemos servicios metalmecánicos por volumen y producción por lotes. Las cantidades mínimas, materiales, espesores y condiciones de atención se evalúan según las características de cada requerimiento.</p>
        </div>
      </section>

      <section className="section" id="sectores">
        <div className="container">
          <Heading kicker="SECTORES QUE ATENDEMOS" title="Productos y soluciones" accent="para cada sector." line>
            <img className="sector-hero" src="/images/sectores/estructura.jpg" alt="" />
          </Heading>
          <div className="sector-grid">
            {SECTORS.map(([title, text, icon, image]) => (
              <article className="sector-card" key={title}>
                <div className="sector-head">
                  <span className="sector-icon"><Icon name={icon} /></span>
                  <h3>{title}</h3>
                </div>
                <p>{text}</p>
                <img src={image} alt={title} loading="lazy" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-gray" id="soluciones">
        <div className="container">
          <Heading kicker="SOLUCIONES QUE PODEMOS DESARROLLAR" title="Ideas de lo que podemos" accent="fabricar o gestionar." />
          {SOLUTIONS.map(([group, items]) => (
            <div className="solution-group" key={group}>
              <h3>{group}</h3>
              <div className="solution-grid">
                {items.map((item) => (
                  <article className="solution-card" key={item.title}>
                    <div className={item.contain ? 'solution-visual contain' : 'solution-visual'}>
                      {item.image ? <img src={item.image} alt="" loading="lazy" /> : <Drawing type={item.drawing} />}
                      <span className="tag">Referencia ilustrativa</span>
                    </div>
                    <h4>{item.title}</h4>
                    <p>{item.text}</p>
                    <button type="button" onClick={() => onQuote({ product: item.title })}>Consultar <b>→</b></button>
                  </article>
                ))}
              </div>
            </div>
          ))}
          <p className="section-note">Son ejemplos de soluciones que podemos evaluar, desarrollar, fabricar o gestionar con proveedores; no corresponden a proyectos ejecutados.</p>
          <div className="solution-cta">
            <div>
              <h3>¿Tienes un requerimiento diferente?</h3>
              <p>Cuéntanos tu proyecto, aunque esté fuera de lo convencional.</p>
            </div>
            <button className="button button-primary" type="button" onClick={() => onQuote()}>Presentar mi proyecto <b>→</b></button>
          </div>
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
            <p className="section-kicker">QUIÉNES SOMOS</p>
            <h2>Somos KENAMSA, una empresa peruana de <span>soluciones metalmecánicas integrales.</span></h2>
            <p>Desarrollamos soluciones metalmecánicas para empresas y proyectos: fabricamos componentes y estructuras, y comercializamos y suministramos perfiles, planchas y otros productos de acero.</p>
            <p>Atendemos requerimientos convencionales y especiales. Primero buscamos comprender qué necesitas, para construir relaciones comerciales sostenibles.</p>
            <p className="about-quote">«No queremos ser la empresa que promete más. Queremos ser la empresa que cumple lo que promete».</p>
          </div>
          <img className="about-photo" src="/images/nosotros-equipo.jpg" alt="Dos técnicos de KENAMSA miden y marcan una estructura metálica en el taller" loading="lazy" />
        </div>
      </section>

      <section className="section section-dark philosophy">
        <div className="container">
          <p className="section-kicker">NUESTRA FILOSOFÍA</p>
          <h2>Los desafíos no son límites. <span>Son oportunidades para encontrar soluciones.</span></h2>
          <p>Escuchamos, comprendemos y buscamos alternativas para cada cliente, integrando conocimientos, procesos, recursos técnicos y alianzas comerciales.</p>
          <p className="philosophy-claim">Donde otros ven límites, nosotros buscamos soluciones.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Heading kicker="NUESTROS VALORES" title="¿Por qué" accent="KENAMSA?" line>
            <button className="button button-primary" type="button" onClick={() => onQuote()}><Icon name="chat" />Cuéntanos qué necesitas <b>→</b></button>
          </Heading>
          <div className="value-grid">
            {VALUES.map(([title, text, icon]) => (
              <article className="value-card" key={title}>
                <span className="value-icon"><Icon name={icon} /></span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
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
