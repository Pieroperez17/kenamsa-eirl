import { activeOptions, allCombos, comboKey, findStock, LIMITS, normalizeOptions, PROJECT_DEFAULTS, sellableCombos } from '../../lib/productOptions'

// Editor de variantes del producto. Mientras se escribe, los valores se guardan tal cual (una línea por valor);
// normalizeOptions los limpia al guardar.
const today = () => new Date().toLocaleDateString('en-CA')
const showDate = (date) => date.split('-').reverse().join('/')

export default function OptionsEditor({ value, images, onChange }) {
  const { attributes, combos, fields, project } = value
  const clean = normalizeOptions(value)
  const possible = clean.attributes.length > 0 ? allCombos(clean.attributes) : []
  const tooMany = possible.length > LIMITS.combos
  const selected = new Set((combos ?? possible).map(comboKey))

  const set = (changes) => onChange({ ...value, ...changes })
  const active = activeOptions(clean)
  const toggleValue = (index, item) => {
    const off = attributes[index].off ?? []
    setAttribute(index, { off: off.includes(item) ? off.filter((other) => other !== item) : [...off, item] })
  }
  const setAttribute = (index, changes) => set({ attributes: attributes.map((item, i) => (i === index ? { ...item, ...changes } : item)) })
  const moveUp = (index) => {
    const next = [...attributes]
    ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
    // Las combinaciones guardan los valores en el orden de los atributos; al reordenar se vuelven a marcar todas.
    const swap = (combo) => {
      const moved = [...combo]
      ;[moved[index - 1], moved[index]] = [moved[index], moved[index - 1]]
      return moved
    }
    set({ attributes: next, combos: null, stock: clean.stock?.map((item) => ({ ...item, combo: swap(item.combo) })) })
  }
  const setStock = (combo, status) => set({
    stock: [
      ...value.stock.filter((item) => comboKey(item.combo) !== comboKey(combo)),
      ...(status ? [{ combo, status, updated: today() }] : []),
    ],
  })
  const toggleCombo = (combo) => {
    const key = comboKey(combo)
    set({ combos: possible.filter((item) => (comboKey(item) === key ? !selected.has(key) : selected.has(comboKey(item)))) })
  }
  const setField = (index, changes) => set({ fields: fields.map((item, i) => (i === index ? { ...item, ...changes } : item)) })

  const setSpecs = (event) => set({ specs: event.target.checked })
  const formType = (
    <label className="admin-check">
      <input type="checkbox" checked={Boolean(project)} onChange={(event) => set({ project: event.target.checked ? PROJECT_DEFAULTS : undefined })} />
      Es un proyecto a medida (naves, pórticos, estructuras…): usar el formulario de proyecto
    </label>
  )

  if (project) {
    const setService = (event) => set({ project: { ...project, service: event.target.value.split('\n') } })
    return (
      <fieldset>
        <legend>Formulario de proyecto</legend>
        {formType}
        <p className="admin-hint">
          La ficha pide área, dimensiones, planos, descripción y archivos; no pide cantidad ni medidas de catálogo.
          Las variantes que tuviera el producto se conservan y vuelven si desmarcas esta casilla.
        </p>
        <label>Información del servicio (una línea por punto)<textarea rows="5" value={project.service.join('\n')} onChange={setService} /></label>
        <label className="admin-check"><input type="checkbox" checked={value.specs === true} onChange={setSpecs} />Mostrar también la información técnica</label>
      </fieldset>
    )
  }

  return (
    <fieldset>
      <legend>Variantes para cotizar</legend>
      {formType}
      <p className="admin-hint">
        El cliente elige los atributos en este orden (por ejemplo, primero la medida y luego el espesor).
        Escribe un valor por línea y desmarca los que no quieras mostrar por ahora. Sin atributos, el cliente escribe su requerimiento.
      </p>

      {attributes.map((attribute, index) => (
        <div className="admin-option" key={index}>
          <label>Atributo {index + 1}<input placeholder="Ej. Espesor" value={attribute.name} onChange={(event) => setAttribute(index, { name: event.target.value })} /></label>
          <label>Valores (uno por línea)
            <textarea rows={Math.min(8, Math.max(3, attribute.values.length + 1))} placeholder={'2.0 mm\n2.5 mm'} value={attribute.values.join('\n')}
              onChange={(event) => setAttribute(index, { values: event.target.value.split('\n') })} />
          </label>
          {attribute.values.some((item) => item.trim()) && (
            <div className="admin-active" role="group" aria-label={`Opciones activas de ${attribute.name || `atributo ${index + 1}`}`}>
              <span>Se muestran en la web:</span>
              {[...new Set(attribute.values.map((item) => item.trim()).filter(Boolean))].map((item) => (
                <label className="admin-check" key={item}>
                  <input type="checkbox" checked={!attribute.off?.includes(item)} onChange={() => toggleValue(index, item)} />
                  {item}
                </label>
              ))}
            </div>
          )}
          {attribute.values.some((item) => item.trim()) && (
            <label>Opción en la que el cliente escribe su propio valor
              <select value={attribute.custom ?? ''} onChange={(event) => setAttribute(index, { custom: event.target.value || undefined })}>
                <option value="">Ninguna</option>
                {[...new Set(attribute.values.map((item) => item.trim()).filter(Boolean))].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          )}
          {images.length > 0 && attribute.values.some((item) => item.trim()) && (
            <details className="admin-value-photos" open={Boolean(attribute.photos)}>
              <summary>Foto para cada valor</summary>
              <p className="admin-hint">Al elegir el valor, la ficha muestra esa foto. Si asignas al menos una, los que queden sin foto avisan que está pendiente.</p>
              {[...new Set(attribute.values.map((item) => item.trim()).filter(Boolean))].map((item) => (
                <div key={item}>
                  <label>{item}
                    <select value={images.indexOf(attribute.photos?.[item])} onChange={(event) => setAttribute(index, { photos: { ...attribute.photos, [item]: images[event.target.value] ?? '' } })}>
                      <option value={-1}>Sin foto</option>
                      {images.map((_, i) => <option key={i} value={i}>Foto {i + 1}</option>)}
                    </select>
                  </label>
                  {images.includes(attribute.photos?.[item]) && <img src={attribute.photos[item]} alt="" />}
                </div>
              ))}
            </details>
          )}
          <div className="admin-option-actions">
            {index > 0 && <button type="button" onClick={() => moveUp(index)}>Subir</button>}
            <button type="button" onClick={() => set({ attributes: attributes.filter((_, i) => i !== index), combos: null })}>Quitar</button>
          </div>
        </div>
      ))}
      {attributes.length < LIMITS.attributes && (
        <button type="button" onClick={() => set({ attributes: [...attributes, { name: '', values: [] }], combos: null })}>Agregar atributo</button>
      )}

      {clean.attributes.length > 1 && (
        <div className="admin-combos">
          <h3>Combinaciones que se venden</h3>
          <label className="admin-check">
            <input type="radio" checked={combos === null} onChange={() => set({ combos: null })} />
            Todas las combinaciones (al agregar un valor nuevo, se vende con todos los demás)
          </label>
          <label className="admin-check">
            <input type="radio" checked={combos !== null} disabled={tooMany} onChange={() => set({ combos: possible })} />
            Solo las que marque
          </label>
          {tooMany && <p className="admin-hint">Hay {possible.length} combinaciones posibles; para elegirlas una por una deben ser {LIMITS.combos} o menos.</p>}
          {combos !== null && !tooMany && (
            <div className="admin-combo-list">
              <p className="admin-hint">{selected.size} de {possible.length} marcadas. Las combinaciones nuevas aparecen sin marcar.</p>
              {possible.map((combo) => (
                <label className="admin-check" key={comboKey(combo)}>
                  <input type="checkbox" checked={selected.has(comboKey(combo))} onChange={() => toggleCombo(combo)} />
                  {combo.join(' · ')}
                </label>
              ))}
            </div>
          )}
        </div>
      )}

      {clean.attributes.length > 0 && (
        <div className="admin-stock">
          <h3>Stock por combinación</h3>
          <label className="admin-check">
            <input type="checkbox" checked={Boolean(value.stock)} disabled={tooMany} onChange={(event) => set({ stock: event.target.checked ? [] : undefined })} />
            Mostrar la disponibilidad en la ficha
          </label>
          {value.stock && !tooMany && (
            <>
              <p className="admin-hint">Las que dejes «Sin actualizar» muestran «Consultar disponibilidad». Recuerda guardar el producto.</p>
              {sellableCombos(active).map((combo) => {
                const record = findStock(value, combo)
                return (
                  <div className="admin-stock-row" key={comboKey(combo)}>
                    <label>{combo.join(' · ')}
                      <select value={record?.status ?? ''} onChange={(event) => setStock(combo, event.target.value)}>
                        <option value="">Sin actualizar</option>
                        <option value="available">Disponible</option>
                        <option value="out">Agotado</option>
                      </select>
                    </label>
                    <span>{record?.updated ? `Actualizado el ${showDate(record.updated)}` : ''}</span>
                  </div>
                )
              })}
            </>
          )}
        </div>
      )}

      <h3>Qué muestra la ficha</h3>
      <label className="admin-check">
        <input type="checkbox" checked={value.simple !== true} onChange={(event) => set({ simple: !event.target.checked })} />
        Pedir la cantidad
      </label>
      <label className="admin-check">
        <input type="checkbox" checked={value.specs === true} onChange={setSpecs} />
        Mostrar también la información técnica
      </label>

      <h3>Datos que escribe el cliente</h3>
      <p className="admin-hint">Campos numéricos, como la longitud requerida. Si alguno es obligatorio, la cantidad también lo es. El campo para medidas especiales aparece en todas las fichas.</p>
      {fields.map((field, index) => (
        <div className="admin-spec admin-field" key={index}>
          <label>Campo<input placeholder="Ej. Longitud requerida" value={field.label} onChange={(event) => setField(index, { label: event.target.value })} /></label>
          <label>Unidad<input placeholder="Ej. m" value={field.unit} onChange={(event) => setField(index, { unit: event.target.value })} /></label>
          <label className="admin-check"><input type="checkbox" checked={field.required === true} onChange={(event) => setField(index, { required: event.target.checked })} />Obligatorio</label>
          <button type="button" onClick={() => set({ fields: fields.filter((_, i) => i !== index) })}>Quitar</button>
        </div>
      ))}
      {fields.length < LIMITS.fields && <button type="button" onClick={() => set({ fields: [...fields, { label: '', unit: '' }] })}>Agregar campo</button>}
    </fieldset>
  )
}
