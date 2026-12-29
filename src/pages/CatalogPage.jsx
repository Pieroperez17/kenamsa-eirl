import { useState } from 'react'
import Drawing from '../components/Drawing'
import Icon from '../components/Icon'
import { usePublicCatalog } from '../lib/hooks'
import NotFound from './NotFound'
import '../catalog-page.css'

/** Catálogo completo en una sola página: foto y nombre de cada producto, agrupados por categoría. */
export default function CatalogPage() {
  const { loaded, failed, categories, products } = usePublicCatalog()
  const [status, setStatus] = useState('idle')

  if (!loaded) return <div className="catalog-loading" />
  if (failed) return <NotFound message="No pudimos cargar el catálogo" detail="Recarga la página en un momento o escríbenos por WhatsApp." />

  const groups = categories
    .map((category) => ({ ...category, items: products.filter((product) => product.categoryId === category.id) }))
    .filter((group) => group.items.length > 0)

  const download = async () => {
    setStatus('working')
    try {
      // El generador de PDF solo se descarga cuando alguien lo pide.
      const { downloadCatalogPdf } = await import('../lib/catalogPdf')
      await downloadCatalogPdf(groups)
      setStatus('idle')
    } catch (error) {
      console.error('No se pudo generar el PDF.', error)
      setStatus('error')
    }
  }

  return (
    <>
      <section className="catalog-head">
        <div className="container catalog-head-inner">
          <div>
            <p className="catalog-eyebrow">KENAMSA E.I.R.L.</p>
            <h1>Catálogo de productos</h1>
            <p>Productos metalmecánicos y soluciones industriales.</p>
          </div>
          <div className="catalog-download">
            <button className="button button-primary" type="button" onClick={download} disabled={status === 'working'}>
              <Icon name="quote" />{status === 'working' ? 'Generando PDF…' : 'Descargar catálogo en PDF'}
            </button>
            {status === 'error' && <p role="alert">No se pudo generar el PDF. Revisa tu conexión e inténtalo de nuevo.</p>}
          </div>
        </div>
      </section>
      <div className="container catalog-list">
        {groups.map((group) => (
          <section key={group.id} aria-labelledby={`catalogo-${group.id}`}>
            <h2 id={`catalogo-${group.id}`}>{group.name}</h2>
            <ul>
              {group.items.map((product) => (
                <li key={product.id} data-product={product.id}>
                  <div className="catalog-photo">
                    {product.images[0]
                      ? <img src={product.images[0]} alt="" loading="lazy" crossOrigin="anonymous" />
                      : <Drawing type={product.drawing} />}
                  </div>
                  <h3>{product.name}</h3>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
