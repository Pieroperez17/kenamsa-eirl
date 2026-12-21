import { useState } from 'react'
import Drawing from '../components/Drawing'
import PhotoGallery from '../components/PhotoGallery'
import ProductOptions from '../components/ProductOptions'
import ProjectForm from '../components/ProjectForm'
import { usePublicCatalog } from '../lib/hooks'
import { categoryUrl } from '../lib/routes'
import NotFound from './NotFound'

export default function ProductPage({ productId, onQuote }) {
  const { loaded, failed, categories, products } = usePublicCatalog()
  const [choice, setChoice] = useState({ productId, photo: null })
  if (!loaded) return <div className="catalog-loading" />
  if (failed) return <NotFound message="No pudimos cargar el catálogo" detail="Recarga la página en un momento o escríbenos por WhatsApp." />
  const product = products.find((item) => item.id === productId)
  if (!product) return <NotFound message="No encontramos este producto" />
  const category = categories.find((item) => item.id === product.categoryId)
  const { project } = product.options
  const reference = `${product.name}${product.code ? ` (${product.code})` : ''}`

  // El configurador reemplaza a las especificaciones técnicas; solo se muestran si se activan en el panel.
  const rows = !product.options.specs ? [] : [
    ['Material', product.material],
    ['Medidas', product.dimensions],
    ['Espesores', product.thickness],
    ...product.specs.map((spec) => [spec.label, spec.value]),
    ['Acabado', product.finish],
    ['Aplicaciones', product.applications],
    ['Modalidad de suministro', product.supply],
  ].filter(([label, value]) => label && value)

  return (
    <section className="container product-page">
      <nav className="breadcrumbs" aria-label="Ruta">
        <a href="/inicio">Inicio</a> / <a href="/productos">Productos</a> / <a href={categoryUrl(category)}>{category.name}</a>{product.subcategory && ` / ${product.subcategory}`}
      </nav>
      <div className={project ? 'product-detail project-detail' : 'product-detail'}>
        {product.images.length > 0
          ? <PhotoGallery key={product.id} images={product.images} alt={product.name} choice={choice.productId === product.id ? choice.photo : null} />
          : <div className="product-photo"><Drawing type={product.drawing} /></div>}
        <div>
          {product.code && <p className="product-code">Código {product.code}</p>}
          <h1>{product.name}</h1>
          <p className="product-description">{product.description}</p>
          {project
            ? <ProjectForm key={product.id} project={project} name={product.name} code={product.code} onQuote={(request) => onQuote({ product: reference, ...request })} />
            : <ProductOptions key={product.id} options={product.options} name={product.name} code={product.code} onPhoto={(photo) => setChoice({ productId: product.id, photo })} onQuote={(choice) => onQuote({ product: reference, ...choice })} />}
          {project?.service.length > 0 && (
            <div className="product-info-card">
              <h2>Información del servicio</h2>
              <ul className="service-list">{project.service.map((line) => <li key={line}>{line}</li>)}</ul>
            </div>
          )}
          {rows.length > 0 && (
            <div className="product-info-card">
              <h2>Información técnica del producto</h2>
              <dl className="spec-list">
                {rows.map(([label, value], index) => <div key={index}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
