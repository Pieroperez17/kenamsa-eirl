import { useEffect, useRef, useState } from 'react'
import Drawing from '../../components/Drawing'
import { normalizeCatalog } from '../../lib/catalogModel'
import { deleteCategory, deleteProduct, getCatalog, orderCategories, replaceCatalog } from './adminApi'
import CategoryForm from './CategoryForm'
import { discardLocalCatalog, readLocalCatalog } from './localCatalog'
import ProductForm from './ProductForm'

function Thumb({ image, drawing }) {
  return <div className="admin-thumb">{image ? <img src={image} alt="" /> : <Drawing type={drawing} />}</div>
}

export default function CatalogPanel({ tab }) {
  const [catalog, setCatalog] = useState(null)
  const [local, setLocal] = useState(null)
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState(null)
  const [busy, setBusy] = useState(false)
  const importInput = useRef(null)

  useEffect(() => {
    getCatalog().then(setCatalog, (error) => setNotice({ error: true, text: error.message }))
    readLocalCatalog().then(setLocal)
  }, [])

  const noticeBox = notice && <p className={notice.error ? 'admin-notice error' : 'admin-notice'} role="status">{notice.text}</p>
  if (!catalog) return noticeBox || <p className="admin-empty">Cargando…</p>
  const { categories, products } = catalog

  const run = async (action, message) => {
    setBusy(true)
    try {
      await action()
      setCatalog(await getCatalog())
      setNotice({ text: message })
    } catch (error) {
      setNotice({ error: true, text: error.message })
    }
    setBusy(false)
  }

  const finish = (message) => {
    setEditing(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
    return run(async () => {}, message)
  }

  if (editing) {
    const Form = tab === 'products' ? ProductForm : CategoryForm
    return <Form item={editing.item} catalog={catalog} defaultCategory={filter} onCancel={() => setEditing(null)} onSaved={finish} />
  }

  const open = (item) => {
    setNotice(null)
    setEditing({ item })
  }

  const move = (index, step) => {
    const ids = categories.map((category) => category.id)
    ;[ids[index], ids[index + step]] = [ids[index + step], ids[index]]
    return run(() => orderCategories(ids), 'Orden actualizado.')
  }

  const exportCatalog = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(catalog, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'catalogo-kenamsa.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const importCatalog = async (event) => {
    const [file] = event.target.files
    event.target.value = ''
    if (!file || !window.confirm('El archivo reemplazará todo el catálogo de la web. ¿Continuar?')) return
    await run(async () => {
      const data = await file.text().then(JSON.parse).catch(() => {
        throw new Error('El archivo no es un JSON válido.')
      })
      await replaceCatalog(normalizeCatalog(data))
    }, 'Catálogo importado.')
  }

  const uploadLocal = () =>
    window.confirm('Esto reemplazará el catálogo actual de la web por el que guardaste en este navegador. ¿Continuar?') &&
    run(async () => {
      await replaceCatalog(local)
      await discardLocalCatalog()
      setLocal(null)
    }, 'Se subió el catálogo de este navegador.')

  const discardLocal = async () => {
    if (!window.confirm('Se borrará la copia guardada en este navegador. La web no cambia. ¿Continuar?')) return
    await discardLocalCatalog()
    setLocal(null)
  }

  const query = search.trim().toLowerCase()
  const shown = products.filter((product) =>
    (!filter || product.categoryId === filter) &&
    (!query || `${product.name} ${product.code}`.toLowerCase().includes(query)))
  const isProducts = tab === 'products'

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{isProducts ? 'Productos' : 'Categorías'}</h1>
          <p>{products.length} productos en {categories.length} categorías</p>
        </div>
        <button className="button button-dark" type="button" onClick={() => open(null)} disabled={busy || (isProducts && categories.length === 0)}>
          {isProducts ? 'Agregar producto' : 'Agregar categoría'}
        </button>
      </div>

      {local && (
        <div className="admin-info">
          <p><strong>Hay un catálogo guardado en este navegador</strong> de antes de conectar la base de datos ({local.products.length} productos).</p>
          <div>
            <button type="button" disabled={busy} onClick={uploadLocal}>Subirlo a la web</button>
            <button type="button" disabled={busy} onClick={discardLocal}>Descartarlo</button>
          </div>
        </div>
      )}

      {noticeBox}

      {isProducts ? (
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
                  <button type="button" disabled={busy} onClick={() => open(product)} aria-label={`Editar ${product.name}`}>Editar</button>
                  <button type="button" disabled={busy} className="danger" aria-label={`Eliminar ${product.name}`} onClick={() => window.confirm(`¿Eliminar "${product.name}"? No se puede deshacer.`) && run(() => deleteProduct(product.id), `Se eliminó "${product.name}".`)}>Eliminar</button>
                </div>
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p className="admin-empty">{query || filter ? 'Ningún producto coincide con el filtro.' : 'Todavía no hay productos.'}</p>}
        </>
      ) : (
        <ul className="admin-list">
          {categories.map((category, index) => {
            const count = products.filter((product) => product.categoryId === category.id).length
            return (
              <li key={category.id}>
                <Thumb image={category.image} drawing={category.drawing} />
                <div className="admin-item">
                  <strong>{category.name}</strong>
                  <span>{count} {count === 1 ? 'producto' : 'productos'}{!category.published && ' · Oculta'}</span>
                </div>
                <div className="admin-actions">
                  <button type="button" disabled={busy || index === 0} aria-label={`Subir ${category.name}`} onClick={() => move(index, -1)}>↑</button>
                  <button type="button" disabled={busy || index === categories.length - 1} aria-label={`Bajar ${category.name}`} onClick={() => move(index, 1)}>↓</button>
                  <button type="button" disabled={busy} onClick={() => open(category)} aria-label={`Editar ${category.name}`}>Editar</button>
                  <button type="button" className="danger" disabled={busy || count > 0} title={count > 0 ? 'Primero mueve o elimina sus productos' : undefined} aria-label={`Eliminar ${category.name}`} onClick={() => window.confirm(`¿Eliminar la categoría "${category.name}"? No se puede deshacer.`) && run(() => deleteCategory(category.id), `Se eliminó "${category.name}".`)}>Eliminar</button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <div className="admin-backup">
        <button type="button" onClick={exportCatalog}>Descargar respaldo</button>
        <button type="button" disabled={busy} onClick={() => importInput.current.click()}>Importar respaldo</button>
        <input ref={importInput} type="file" accept=".json,application/json" hidden onChange={importCatalog} />
      </div>
    </>
  )
}
