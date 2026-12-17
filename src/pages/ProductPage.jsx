import { useState } from 'react'
import Drawing from '../components/Drawing'
import ProductOptions from '../components/ProductOptions'
import { usePublicCatalog } from '../lib/hooks'
import { CONTACT } from '../lib/contact'
import { hasOptions } from '../lib/productOptions'
import { categoryUrl } from '../lib/routes'
import NotFound from './NotFound'

export default function ProductPage({ productId, onQuote }) {
  const { loaded, failed, categories, products } = usePublicCatalog()
  const [selected, setSelected] = useState(0)
  if (!loaded) return <div className="catalog-loading" />
  if (failed) return <NotFound message="No pudimos cargar el catálogo" detail="Recarga la página en un momento o escríbenos por WhatsApp." />
  const product = products.find((item) => item.id === productId)
  if (!product) return <NotFound message="No encontramos este producto" />
  const category = categories.find((item) => item.id === product.categoryId)
  const image = product.images[selected] ?? product.images[0]
  const reference = `${product.name}${product.code ? ` (${product.code})` : ''}`

  // Medidas, espesores y material siempre se muestran; el resto, solo si tiene información.
  const rows = [
    ['Material', product.material || 'A consultar'],
    ['Medidas', product.dimensions || 'A consultar'],
    ['Espesores', product.thickness || 'A consultar'],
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
        <div>
          <div className="product-photo">
            {image ? <img src={image} alt={product.name} /> : <Drawing type={product.drawing} />}
          </div>
          {product.images.length > 1 && (
            <div className="product-thumbs">
              {product.images.map((src, index) => (
                <button type="button" key={index} aria-label={`Ver foto ${index + 1}`} aria-pressed={src === image} onClick={() => setSelected(index)}><img src={src} alt="" /></button>
              ))}
            </div>
          )}
        </div>
        <div>
          {product.code && <p className="product-code">Código {product.code}</p>}
          <h1>{product.name}</h1>
          <p className="product-description">{product.description}</p>
          {hasOptions(product.options) ? (
            <ProductOptions key={product.id} options={product.options} onQuote={(choice) => onQuote({ product: reference, ...choice })} />
          ) : (
            <div className="product-detail-actions">
              <button className="button button-primary" type="button" onClick={() => onQuote({ product: reference })}>Solicitar cotización <b>→</b></button>
            </div>
          )}
          <p className="product-whatsapp">
            <a href={`${CONTACT.whatsappUrl}?text=${encodeURIComponent(`Hola, quisiera cotizar: ${reference}`)}`} target="_blank" rel="noreferrer">Consultar por WhatsApp</a>
          </p>
          <h2>Especificaciones técnicas</h2>
          <dl className="spec-list">
            {rows.map(([label, value], index) => <div key={index}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  )
}
