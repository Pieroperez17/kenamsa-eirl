import { useState } from 'react'
import { DEFAULT_DRAWING } from '../../lib/drawings'
import { fileToImage } from '../../lib/images'
import { normalizeOptions } from '../../lib/productOptions'
import { saveProduct } from './adminApi'
import DrawingSelect from './DrawingSelect'
import OptionsEditor from './OptionsEditor'

const EMPTY = {
  id: '', code: '', name: '', categoryId: '', subcategory: '', description: '', material: '', dimensions: '', thickness: '', finish: '',
  applications: '', supply: '', specs: [], options: { attributes: [], combos: null, fields: [] }, drawing: DEFAULT_DRAWING, images: [], featured: false, published: true,
}

const SUPPLY = ['Fabricación propia', 'Distribución', 'Fabricación coordinada con proveedor']

export default function ProductForm({ item, catalog, defaultCategory, onCancel, onSaved }) {
  const { categories, products } = catalog
  const [form, setForm] = useState(() => {
    if (item) return item
    const category = categories.find((option) => option.id === defaultCategory) ?? categories[0]
    return { ...EMPTY, categoryId: category.id, drawing: category.drawing }
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (changes) => setForm((current) => ({ ...current, ...changes }))
  const field = (name) => ({ value: form[name], onChange: (event) => set({ [name]: event.target.value }) })
  const setSpec = (index, changes) => set({ specs: form.specs.map((spec, i) => (i === index ? { ...spec, ...changes } : spec)) })

  const addImages = async (event) => {
    const files = [...event.target.files]
    event.target.value = ''
    setBusy(true)
    setError('')
    for (const file of files) {
      try {
        const image = await fileToImage(file)
        setForm((current) => ({ ...current, images: [...current.images, image] }))
      } catch (problem) {
        setError(problem.message)
      }
    }
    setBusy(false)
  }

  const submit = async (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const code = form.code.trim()
    if (!name) return setError('Escribe el nombre del producto.')
    const repeated = code && products.find((product) => product.id !== form.id && product.code.toLowerCase() === code.toLowerCase())
    if (repeated) return setError(`El código ${code} ya lo usa "${repeated.name}".`)
    const specs = form.specs.map((spec) => ({ label: spec.label.trim(), value: spec.value.trim() })).filter((spec) => spec.label || spec.value)
    if (specs.some((spec) => !spec.label || !spec.value)) return setError('Cada especificación necesita un nombre y un valor.')
    const options = normalizeOptions(form.options)
    if (options.combos?.length === 0) return setError('Marca al menos una combinación que se venda, o elige "Todas las combinaciones".')
    setBusy(true)
    try {
      await saveProduct({ ...form, name, code, specs, options })
      onSaved(`Se guardó "${name}".`)
    } catch (problem) {
      setError(problem.message)
      setBusy(false)
    }
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <h1>{item ? 'Editar producto' : 'Nuevo producto'}</h1>
      <div className="admin-form-grid">
        <label>Nombre<input required {...field('name')} /></label>
        <label>Código<input placeholder="Ej. KMS-PER-005" {...field('code')} /></label>
        <label>Categoría
          <select {...field('categoryId')}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
        </label>
        <label>Subcategoría (opcional)<input list="subcategorias" placeholder="Ej. Accesorios para canaletas" {...field('subcategory')} /></label>
        <datalist id="subcategorias">
          {[...new Set(products.filter((product) => product.categoryId === form.categoryId).map((product) => product.subcategory))].filter(Boolean).map((name) => <option key={name} value={name} />)}
        </datalist>
        <label>Modalidad de suministro
          <select {...field('supply')}>
            <option value="">Sin indicar</option>
            {[...new Set([...SUPPLY, form.supply])].filter(Boolean).map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
      </div>
      <label>Descripción<textarea rows="3" {...field('description')} /></label>

      <fieldset>
        <legend>Fotografías</legend>
        {form.images.length > 0 && (
          <div className="admin-photos">
            {form.images.map((src, index) => (
              <figure key={index}>
                <img src={src} alt={`Foto ${index + 1}`} />
                {index === 0
                  ? <span>Principal</span>
                  : <button type="button" onClick={() => set({ images: [src, ...form.images.filter((_, i) => i !== index)] })}>Hacer principal</button>}
                <button type="button" onClick={() => set({ images: form.images.filter((_, i) => i !== index) })}>Quitar</button>
              </figure>
            ))}
          </div>
        )}
        <label>Agregar fotos<input type="file" accept="image/*" multiple disabled={busy} onChange={addImages} /></label>
        <DrawingSelect value={form.drawing} onChange={(drawing) => set({ drawing })} />
      </fieldset>

      <fieldset>
        <legend>Ficha técnica</legend>
        <div className="admin-form-grid">
          <label>Material<input {...field('material')} /></label>
          <label>Medidas<input {...field('dimensions')} /></label>
          <label>Espesores<input {...field('thickness')} /></label>
          <label>Acabado<input {...field('finish')} /></label>
        </div>
        <label>Aplicaciones<textarea rows="2" {...field('applications')} /></label>
        <p className="admin-hint">Solo se ven en la ficha si marcas «Mostrar también la información técnica», más abajo.</p>
        {form.specs.map((spec, index) => (
          <div className="admin-spec" key={index}>
            <label>Especificación<input placeholder="Ej. Norma" value={spec.label} onChange={(event) => setSpec(index, { label: event.target.value })} /></label>
            <label>Valor<input value={spec.value} onChange={(event) => setSpec(index, { value: event.target.value })} /></label>
            <button type="button" onClick={() => set({ specs: form.specs.filter((_, i) => i !== index) })}>Quitar</button>
          </div>
        ))}
        <button type="button" onClick={() => set({ specs: [...form.specs, { label: '', value: '' }] })}>Agregar especificación</button>
      </fieldset>

      <OptionsEditor images={form.images} value={form.options} onChange={(options) => set({ options })} />

      <label className="admin-check"><input type="checkbox" checked={form.published} onChange={(event) => set({ published: event.target.checked })} />Visible en la web</label>
      <label className="admin-check"><input type="checkbox" checked={form.featured} onChange={(event) => set({ featured: event.target.checked })} />Destacar en la página de inicio</label>
      {error && <p className="admin-notice error" role="alert">{error}</p>}
      <div className="admin-form-actions">
        <button className="button button-dark" type="submit" disabled={busy}>{busy ? 'Un momento…' : 'Guardar producto'}</button>
        <button type="button" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  )
}
