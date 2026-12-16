import { useRef, useState } from 'react'
import Drawing from '../../components/Drawing'
import { deleteCategory, deleteProduct, moveCategory, resetCatalog, saveCatalog } from '../../lib/catalogStore'
import { useCatalog } from '../../lib/hooks'
import CategoryForm from './CategoryForm'
import ProductForm from './ProductForm'
import './admin.css'

function Thumb({ image, drawing }) {
  return <div className="admin-thumb">{image ? <img src={image} alt="" /> : <Drawing type={drawing} />}</div>
}

export default function AdminPage() {
  const catalog = useCatalog()
  const { loaded, edited, categories, products } = catalog
  const [tab, setTab] = useState('products')
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState(null)
  const importInput = useRef(null)

  if (!loaded) return <div className="catalog-loading" />

  const run = async (action, message) => {
    try {
      await action()
      setNotice({ text: message })
    } catch (error) {
      setNotice({ error: true, text: `No se pudo completar la acción. ${error?.message ?? ''}` })
    }
  }

  const open = (type, item = null) => {
    setNotice(null)
    setEditing({ type, item })
  }

  const finish = (message) => {
    setEditing(null)
    setNotice({ text: message })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  if (editing) {
    const Form = editing.type === 'product' ? ProductForm : CategoryForm
    return (
      <section className="container admin">
        <Form item={editing.item} catalog={catalog} defaultCategory={filter} onCancel={() => setEditing(null)} onSaved={finish} />
      </section>
    )
  }

  const exportCatalog = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ categories, products }, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'catalog.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const importCatalog = async (event) => {
    const [file] = event.target.files
    event.target.value = ''
    if (!file || !window.confirm('El archivo reemplazará todo el catálogo guardado en este navegador. ¿Continuar?')) return
    await run(async () => {
      let data
      try {
        data = JSON.parse(await file.text())
      } catch {
        throw new Error('El archivo no es un JSON válido.')
      }
      await saveCatalog(data)
    }, 'Catálogo importado.')
  }

  const query = search.trim().toLowerCase()
  const shown = products.filter((product) =>
    (!filter || product.categoryId === filter) &&
    (!query || `${product.name} ${product.code}`.toLowerCase().includes(query)))
  const countIn = (category) => products.filter((product) => product.categoryId === category.id).length

  return (
    <section className="container admin">
      <div className="admin-head">
        <div>
          <h1>Administrar catálogo</h1>
          <p>{products.length} productos en {categories.length} categorías</p>
        </div>
        <button className="button button-dark" type="button" onClick={() => open(tab === 'products' ? 'product' : 'category')} disabled={tab === 'products' && categories.length === 0}>
          {tab === 'products' ? 'Agregar producto' : 'Agregar categoría'}
        </button>
      </div>

      <div className="admin-info">
        <p><strong>Versión de prueba.</strong> Los cambios se guardan solo en este navegador; los visitantes no los verán hasta conectar el backend.</p>
        <div>
          <button type="button" onClick={exportCatalog}>Exportar</button>
          <button type="button" onClick={() => importInput.current.click()}>Importar</button>
          <button type="button" disabled={!edited} onClick={() => window.confirm('Se perderán los cambios guardados en este navegador y volverá el catálogo inicial. ¿Continuar?') && run(resetCatalog, 'Se restauró el catálogo inicial.')}>Restaurar inicial</button>
          <input ref={importInput} type="file" accept=".json,application/json" hidden onChange={importCatalog} />
        </div>
      </div>

      {notice && <p className={notice.error ? 'admin-notice error' : 'admin-notice'} role="status">{notice.text}</p>}

      <div className="admin-tabs">
        <button type="button" aria-pressed={tab === 'products'} onClick={() => setTab('products')}>Productos</button>
        <button type="button" aria-pressed={tab === 'categories'} onClick={() => setTab('categories')}>Categorías</button>
      </div>

      {tab === 'products' ? (
        <>
          <div className="admin-filters">
            <label>Categoría
              <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                <option value="">Todas</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>
            <label>Buscar<input type="search" value={search} placeholder="Nombre o código" onChange={(event) => setSearch(event.target.value)} /></label>
          </div>
          <ul className="admin-list">
            {shown.map((product) => (
              <li key={product.id}>
                <Thumb image={product.images[0]} drawing={product.drawing} />
                <div className="admin-item">
                  <strong>{product.name}</strong>
                  <span>{[product.code, categories.find((item) => item.id === product.categoryId)?.name, product.featured && 'Destacado', !product.published && 'Oculto'].filter(Boolean).join(' · ')}</span>
                </div>
                <div className="admin-actions">
                  <button type="button" onClick={() => open('product', product)} aria-label={`Editar ${product.name}`}>Editar</button>
                  <button type="button" className="danger" aria-label={`Eliminar ${product.name}`} onClick={() => window.confirm(`¿Eliminar "${product.name}"? No se puede deshacer.`) && run(() => deleteProduct(product.id), `Se eliminó "${product.name}".`)}>Eliminar</button>
                </div>
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p className="admin-empty">{query || filter ? 'Ningún producto coincide con el filtro.' : 'Todavía no hay productos.'}</p>}
        </>
      ) : (
        <ul className="admin-list">
          {categories.map((category, index) => {
            const count = countIn(category)
            return (
              <li key={category.id}>
                <Thumb image={category.image} drawing={category.drawing} />
                <div className="admin-item">
                  <strong>{category.name}</strong>
                  <span>{count} {count === 1 ? 'producto' : 'productos'}{!category.published && ' · Oculta'}</span>
                </div>
                <div className="admin-actions">
                  <button type="button" disabled={index === 0} aria-label={`Subir ${category.name}`} onClick={() => run(() => moveCategory(category.id, -1), 'Orden actualizado.')}>↑</button>
                  <button type="button" disabled={index === categories.length - 1} aria-label={`Bajar ${category.name}`} onClick={() => run(() => moveCategory(category.id, 1), 'Orden actualizado.')}>↓</button>
                  <button type="button" onClick={() => open('category', category)} aria-label={`Editar ${category.name}`}>Editar</button>
                  <button type="button" className="danger" disabled={count > 0} title={count > 0 ? 'Primero mueve o elimina sus productos' : undefined} aria-label={`Eliminar ${category.name}`} onClick={() => window.confirm(`¿Eliminar la categoría "${category.name}"? No se puede deshacer.`) && run(() => deleteCategory(category.id), `Se eliminó "${category.name}".`)}>Eliminar</button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
