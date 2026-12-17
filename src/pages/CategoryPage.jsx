import Drawing from '../components/Drawing'
import ProductCard from '../components/ProductCard'
import { usePublicCatalog } from '../lib/hooks'
import { categoryUrl } from '../lib/routes'
import NotFound from './NotFound'

export default function CategoryPage({ categoryId, onQuote }) {
  const { loaded, failed, categories, products } = usePublicCatalog()
  if (!loaded) return <div className="catalog-loading" />
  if (failed) return <NotFound message="No pudimos cargar el catálogo" detail="Recarga la página en un momento o escríbenos por WhatsApp." />
  const category = categories.find((item) => item.id === categoryId)
  if (!category) return <NotFound message="No encontramos esta categoría" />
  const items = products.filter((product) => product.categoryId === category.id)
  const quoteCategory = () => onQuote({ product: category.name })

  return (
    <>
      <section className="category-hero">
        <div className="container category-hero-inner">
          <div>
            <nav className="breadcrumbs" aria-label="Ruta"><a href="/inicio">Inicio</a> / <a href="/productos">Productos</a></nav>
            <h1>{category.name}</h1>
            <p>{category.description}</p>
            <button className="button button-primary" type="button" onClick={quoteCategory}>Solicitar cotización <b>→</b></button>
          </div>
          <div className="category-hero-visual">
            {category.image ? <img src={category.image} alt="" /> : <Drawing type={category.drawing} />}
          </div>
        </div>
      </section>
      <section className="container category-body">
        <nav className="category-nav" aria-label="Categorías de productos">
          <h2>Categorías</h2>
          {categories.map((item) => (
            <a key={item.id} href={categoryUrl(item)} aria-current={item.id === category.id ? 'page' : undefined}>{item.name}</a>
          ))}
        </nav>
        {items.length > 0 ? (
          <div className="product-grid">
            {items.map((product) => <ProductCard key={product.id} product={product} onQuote={onQuote} />)}
          </div>
        ) : (
          <div className="catalog-empty">
            <h2>Cuéntanos qué necesitas</h2>
            <p>Aún no hay fichas publicadas en esta categoría. Envíanos tu requerimiento y evaluamos alternativas de fabricación o suministro.</p>
            <button className="button button-primary" type="button" onClick={quoteCategory}>Enviar requerimiento <b>→</b></button>
          </div>
        )}
      </section>
    </>
  )
}
