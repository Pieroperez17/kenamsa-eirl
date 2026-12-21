import { allCombos, comboKey, findStock, LIMITS, normalizeOptions, sellableCombos } from '../../lib/productOptions'

// Editor de variantes del producto. Mientras se escribe, los valores se guardan tal cual (una línea por valor);
// normalizeOptions los limpia al guardar.
const today = () => new Date().toLocaleDateString('en-CA')
const showDate = (date) => date.split('-').reverse().join('/')

export default function OptionsEditor({ value, onChange }) {
  const { attributes, combos, fields } = value
  const clean = normalizeOptions(value)
  const possible = clean.attributes.length > 0 ? allCombos(clean.attributes) : []
  const tooMany = possible.length > LIMITS.combos
  const selected = new Set((combos ?? possible).map(comboKey))

  const set = (changes) => onChange({ ...value, ...changes })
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

  return (
    <fieldset>
      <legend>Variantes para cotizar</legend>
      <p className="admin-hint">
        El cliente elige los atributos en este orden (por ejemplo, primero la medida y luego el espesor).
        Escribe un valor por línea. Sin atributos, la ficha muestra solo el botón de cotizar.
      </p>

      {attributes.map((attribute, index) => (
        <div className="admin-option" key={index}>
          <label>Atributo {index + 1}<input placeholder="Ej. Espesor" value={attribute.name} onChange={(event) => setAttribute(index, { name: event.target.value })} /></label>
          <label>Valores (uno por línea)
            <textarea rows={Math.min(8, Math.max(3, attribute.values.length + 1))} placeholder={'2.0 mm\n2.5 mm'} value={attribute.values.join('\n')}
              onChange={(event) => setAttribute(index, { values: event.target.value.split('\n') })} />
          </label>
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
              {sellableCombos(clean).map((combo) => {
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

      {clean.attributes.length > 0 && (
        <label className="admin-check">
          <input type="checkbox" checked={value.simple === true} onChange={(event) => set({ simple: event.target.checked })} />
          Ficha simple: solo los selectores y los botones, sin especificaciones técnicas ni cantidad
        </label>
      )}

      <h3>Datos que escribe el cliente</h3>
      <p className="admin-hint">Campos numéricos, como la longitud requerida. La cantidad se pide siempre, salvo en la ficha simple.</p>
      {fields.map((field, index) => (
        <div className="admin-spec" key={index}>
          <label>Campo<input placeholder="Ej. Longitud requerida" value={field.label} onChange={(event) => setField(index, { label: event.target.value })} /></label>
          <label>Unidad<input placeholder="Ej. m" value={field.unit} onChange={(event) => setField(index, { unit: event.target.value })} /></label>
          <button type="button" onClick={() => set({ fields: fields.filter((_, i) => i !== index) })}>Quitar</button>
        </div>
      ))}
      {fields.length < LIMITS.fields && <button type="button" onClick={() => set({ fields: [...fields, { label: '', unit: '' }] })}>Agregar campo</button>}
    </fieldset>
  )
}
