import Drawing from '../components/Drawing'
import PhotoGallery from '../components/PhotoGallery'
import ProductOptions from '../components/ProductOptions'
import { usePublicCatalog } from '../lib/hooks'
import { CONTACT } from '../lib/contact'
import { hasOptions } from '../lib/productOptions'
import { categoryUrl } from '../lib/routes'
import NotFound from './NotFound'

export default function ProductPage({ productId, onQuote }) {
  const { loaded, failed, categories, products } = usePublicCatalog()
  if (!loaded) return <div className="catalog-loading" />
  if (failed) return <NotFound message="No pudimos cargar el catálogo" detail="Recarga la página en un momento o escríbenos por WhatsApp." />
  const product = products.find((item) => item.id === productId)
  if (!product) return <NotFound message="No encontramos este producto" />
  const category = categories.find((item) => item.id === product.categoryId)
  const reference = `${product.name}${product.code ? ` (${product.code})` : ''}`

  // Medidas, espesores y material siempre se muestran, salvo que un selector con stock los reemplace; el resto, solo si tiene información.
  const fallback = product.options.stock ? '' : 'A consultar'
  const rows = [
    ['Material', product.material || fallback],
    ['Medidas', product.dimensions || fallback],
    ['Espesores', product.thickness || fallback],
    ['Acabado', product.finish],
    ['Aplicaciones', product.applications],
    ['Modalidad de suministro', product.supply],
    ...product.specs.map((spec) => [spec.label, spec.value]),
  ].filter(([label, value]) => label && value)

  return (
    <section className="container product-page">
      <nav className="breadcrumbs" aria-label="Ruta">
        <a href="/inicio">Inicio</a> / <a href="/productos">Productos</a> / <a href={categoryUrl(category)}>{category.name}</a>
      </nav>
      <div className="product-detail">
        {product.images.length > 0
          ? <PhotoGallery images={product.images} alt={product.name} />
          : <div className="product-photo"><Drawing type={product.drawing} /></div>}
        <div>
          {product.code && <p className="product-code">Código {product.code}</p>}
          <h1>{product.name}</h1>
          <p className="product-description">{product.description}</p>
          {hasOptions(product.options) ? (
            <ProductOptions key={product.id} options={product.options} name={product.name} reference={reference} onQuote={(choice) => onQuote({ product: reference, ...choice })} />
          ) : (
            <>
              <div className="product-detail-actions">
                <button className="button button-primary" type="button" onClick={() => onQuote({ product: reference })}>Solicitar cotización <b>→</b></button>
              </div>
              <p className="product-whatsapp">
                <a href={`${CONTACT.whatsappUrl}?text=${encodeURIComponent(`Hola, quisiera cotizar: ${reference}`)}`} target="_blank" rel="noreferrer">Consultar por WhatsApp</a>
              </p>
            </>
          )}
          {rows.length > 0 && !product.options.simple && (
            <>
              <h2>Especificaciones técnicas</h2>
              <dl className="spec-list">
                {rows.map(([label, value], index) => <div key={index}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
