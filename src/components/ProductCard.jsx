import Drawing from './Drawing'
import { productUrl } from '../lib/routes'

export default function ProductCard({ product, category, compact, onQuote }) {
  const image = product.images[0]
  return (
    <article className="product-card">
      {!compact && (
        <a className="product-image" href={productUrl(product)} tabIndex={-1} aria-hidden="true">
          {image ? <img src={image} alt="" loading="lazy" /> : <Drawing type={product.drawing} />}
          {product.code && <span>{product.code}</span>}
        </a>
      )}
      <div className="product-info">
        {compact && product.code && <p>{product.code}</p>}
        {category && <p>{category.name}</p>}
        <h3><a href={productUrl(product)}>{product.name}</a></h3>
        {product.description && <p className="product-summary">{product.description}</p>}
        <div className="product-actions">
          <a href={productUrl(product)}>Ver ficha <b>→</b></a>
          <button type="button" onClick={() => onQuote({ product: `${product.name}${product.code ? ` (${product.code})` : ''}`, project: Boolean(product.options.project) })}>Cotizar</button>
        </div>
      </div>
    </article>
  )
}
