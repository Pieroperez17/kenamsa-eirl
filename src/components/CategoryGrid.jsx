import Drawing from './Drawing'
import { categoryUrl } from '../lib/routes'

export default function CategoryGrid({ categories, products }) {
  return (
    <div className="category-grid">
      {categories.map((category) => {
        const count = products.filter((product) => product.categoryId === category.id).length
        return (
          <a className="category-card" href={categoryUrl(category)} key={category.id}>
            <div className="category-visual">
              {category.image ? <img src={category.image} alt="" loading="lazy" /> : <Drawing type={category.drawing} />}
            </div>
            <h3>{category.name}</h3>
            <p>{category.description}</p>
            <span className="category-more">
              {count === 0 ? 'Consultar' : `Ver ${count} ${count === 1 ? 'producto' : 'productos'}`} <b>→</b>
            </span>
          </a>
        )
      })}
    </div>
  )
}
