import { useState } from 'react'
import { createId, saveCategory } from '../../lib/catalogStore'
import { DEFAULT_DRAWING } from '../../lib/drawings'
import { fileToImage } from '../../lib/images'
import DrawingSelect from './DrawingSelect'

const EMPTY = { id: '', name: '', description: '', drawing: DEFAULT_DRAWING, image: '', published: true }

export default function CategoryForm({ item, catalog, onCancel, onSaved }) {
  const [form, setForm] = useState(item ?? EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (changes) => setForm((current) => ({ ...current, ...changes }))

  const addImage = async (event) => {
    const [file] = event.target.files
    event.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const image = await fileToImage(file)
      set({ image })
    } catch (problem) {
      setError(problem.message)
    }
    setBusy(false)
  }

  const submit = async (event) => {
    event.preventDefault()
    const name = form.name.trim()
    if (!name) return setError('Escribe el nombre de la categoría.')
    setBusy(true)
    try {
      await saveCategory({ ...form, name, id: form.id || createId(name, catalog.categories) })
      onSaved(`Se guardó "${name}".`)
    } catch (problem) {
      setError(`No se pudo guardar. ${problem?.message ?? ''}`)
      setBusy(false)
    }
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <h1>{item ? 'Editar categoría' : 'Nueva categoría'}</h1>
      <label>Nombre<input required value={form.name} onChange={(event) => set({ name: event.target.value })} /></label>
      <label>Descripción<textarea rows="3" value={form.description} onChange={(event) => set({ description: event.target.value })} /></label>
      <fieldset>
        <legend>Fotografía de portada</legend>
        {form.image && (
          <div className="admin-photos"><figure><img src={form.image} alt="Portada" /><button type="button" onClick={() => set({ image: '' })}>Quitar</button></figure></div>
        )}
        <label>{form.image ? 'Reemplazar foto' : 'Agregar foto'}<input type="file" accept="image/*" disabled={busy} onChange={addImage} /></label>
        <DrawingSelect value={form.drawing} onChange={(drawing) => set({ drawing })} />
      </fieldset>
      <label className="admin-check"><input type="checkbox" checked={form.published} onChange={(event) => set({ published: event.target.checked })} />Visible en la web</label>
      {error && <p className="admin-notice error" role="alert">{error}</p>}
      <div className="admin-form-actions">
        <button className="button button-dark" type="submit" disabled={busy}>Guardar categoría</button>
        <button type="button" onClick={onCancel}>Cancelar</button>
      </div>
    </form>
  )
}
