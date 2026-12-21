import Drawing from '../components/Drawing'
import PhotoGallery from '../components/PhotoGallery'
import ProductCard from '../components/ProductCard'
import { usePublicCatalog } from '../lib/hooks'
import { categoryUrl } from '../lib/routes'
import { CATEGORY_EXTRAS } from '../lib/siteContent'
import NotFound from './NotFound'

export default function CategoryPage({ categoryId, onQuote }) {
  const { loaded, failed, categories, products } = usePublicCatalog()
  if (!loaded) return <div className="catalog-loading" />
  if (failed) return <NotFound message="No pudimos cargar el catálogo" detail="Recarga la página en un momento o escríbenos por WhatsApp." />
  const category = categories.find((item) => item.id === categoryId)
  if (!category) return <NotFound message="No encontramos esta categoría" />
  const items = products.filter((product) => product.categoryId === category.id)
  // Primero los productos sin subcategoría; después, un grupo por cada una.
  const groups = [...new Set(['', ...items.map((product) => product.subcategory)])]
    .map((name) => ({ name, items: items.filter((product) => product.subcategory === name) }))
    .filter((group) => group.items.length > 0)
  const extras = CATEGORY_EXTRAS[category.id] ?? {}
  const quoteCategory = () => onQuote({ product: category.name })

  return (
    <>
      <section className="category-hero">
        <div className="category-hero-visual">
          {category.image ? <img src={category.image} alt="" /> : <Drawing type={category.drawing} />}
        </div>
        <div className="container category-hero-inner">
          <nav className="breadcrumbs" aria-label="Ruta"><a href="/inicio">Inicio</a> / <a href="/productos">Productos</a></nav>
          <h1>{category.name}</h1>
          <p>{category.description}</p>
          {extras.highlights && <ul className="category-highlights">{extras.highlights.map((item) => <li key={item}>{item}</li>)}</ul>}
          <button className="button button-primary" type="button" onClick={quoteCategory}>Solicitar cotización <b>→</b></button>
        </div>
      </section>
      <section className="container category-body">
        <nav className="category-nav" aria-label="Categorías de productos">
          <h2>Categorías</h2>
          {categories.map((item) => (
            <a key={item.id} href={categoryUrl(item)} aria-current={item.id === category.id ? 'page' : undefined}>{item.name}</a>
          ))}
        </nav>
        <div>
          {extras.gallery && (
            <div className="category-intro">
              <PhotoGallery images={extras.gallery} alt={extras.galleryAlt} />
              <div>
                <h2>{extras.title}</h2>
                <p>{extras.text}</p>
                <h3>Procesos de fabricación</h3>
                <ul className="process-tags">{extras.processes.map((item) => <li key={item}>{item}</li>)}</ul>
                <p className="category-note">{extras.note}</p>
                <button className="button button-primary" type="button" onClick={quoteCategory}>Cotizar por volumen <b>→</b></button>
              </div>
            </div>
          )}
          {items.length > 0 ? (
            groups.map((group) => (
              <div className="product-group" key={group.name}>
                {group.name && <h2>{group.name}</h2>}
                <div className="product-grid">
                  {group.items.map((product) => <ProductCard key={product.id} product={product} compact={extras.compact} onQuote={onQuote} />)}
                </div>
              </div>
            ))
          ) : (
            <div className="catalog-empty">
              <h2>Cuéntanos qué necesitas</h2>
              <p>Aún no hay fichas publicadas en esta categoría. Envíanos tu requerimiento y evaluamos alternativas de fabricación o suministro.</p>
              <button className="button button-primary" type="button" onClick={quoteCategory}>Enviar requerimiento <b>→</b></button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
