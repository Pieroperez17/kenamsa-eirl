import { useId, useRef, useState } from 'react'
import { CONTACT } from '../lib/contact'
import { activeOptions, availableValues, findStock, fixSelection, waitsFor, withArticle } from '../lib/productOptions'

// Nunca se promete stock: sin un registro del panel solo se invita a consultar.
const STOCK_TEXT = {
  available: 'Disponible, sujeto a confirmación',
  out: 'Sin stock: consulta la fecha de abastecimiento',
  unknown: 'Consultar disponibilidad',
}

const ICONS = {
  layers: 'M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5',
  length: 'M2 6v12M22 6v12M5 12h14M8 9l-3 3 3 3M16 9l3 3-3 3',
}

// Cada característica redactada para el mensaje de WhatsApp.
function describe({ name }, value) {
  if (/^espesor/i.test(name)) return `de ${value} de espesor`
  if (/^material/i.test(name)) return `en ${value.charAt(0).toLowerCase()}${value.slice(1)}`
  if (/^medida de desarrollo/i.test(name)) return `con medida de desarrollo de ${value}`
  if (/^medida/i.test(name)) return `de ${value}`
  if (/^longitud/i.test(name)) return `de ${value} de longitud`
  return `${name.toLowerCase()}: ${value}`
}

const COLORS = { rojo: '#c4161c', azul: '#0d2f8f', blanco: '#fff' }

const swatch = (attribute, value) => {
  if (!/^material/i.test(attribute.name)) return null
  if (/galvaniz/i.test(value)) return 'galvanized'
  return /negro|LAC/i.test(value) ? 'black' : null
}

// Configurador de la ficha: cada atributo muestra solo los valores que se venden con lo ya elegido,
// y lo que no esté en el catálogo se escribe como requerimiento especial. Al cotizar se envía todo.
export default function ProductOptions({ options: saved, name, code, onPhoto, onQuote }) {
  const id = useId()
  const customInput = useRef(null)
  const options = activeOptions(saved)
  const [selection, setSelection] = useState(() => fixSelection(options, []))
  const [fields, setFields] = useState(() => options.fields.map(() => ''))
  // Lo que escribe el cliente al elegir el valor personalizado de un atributo (por ejemplo, su propia medida).
  const [written, setWritten] = useState(() => options.attributes.map(() => ''))
  const [quantity, setQuantity] = useState('')
  const [customOpen, setCustomOpen] = useState(false)
  const [custom, setCustom] = useState('')
  const [notes, setNotes] = useState('')
  const [warning, setWarning] = useState('')
  const [emptyWritten, setEmptyWritten] = useState(false)

  const choose = (index, value) => {
    const next = [...selection]
    // Pulsar la opción elegida la desmarca, por ejemplo para pedir un espesor especial.
    next[index] = value === selection[index] ? '' : value
    const fixed = fixSelection(options, next)
    setSelection(fixed)
    setWarning('')
    const pictured = options.attributes.findIndex((attribute) => attribute.photos)
    const picked = fixed[pictured]
    if (pictured >= 0 && picked !== selection[pictured]) onPhoto(picked ? { value: picked, src: options.attributes[pictured].photos[picked] } : null)
  }

  const isCustom = (index) => Boolean(options.attributes[index].custom) && selection[index] === options.attributes[index].custom
  const shown = (index) => (isCustom(index) ? written[index].trim() && `${written[index].trim()} (personalizada)` : selection[index])

  const special = customOpen ? custom.trim() : ''
  const remarks = customOpen ? notes.trim() : ''
  const needsMeasures = options.fields.some((field) => field.required)
  const missing = [
    ...options.attributes.filter((_, index) => !shown(index)).map((attribute) => attribute.name),
    ...options.fields.filter((field, index) => field.required && !(Number(fields[index]) > 0)).map((field) => field.label),
    ...(needsMeasures && !options.simple && !(Number(quantity) > 0) ? ['Cantidad'] : []),
  ].map((label) => label.toLowerCase())
  // Quien pide algo especial no tiene que elegir además una opción del catálogo.
  const blocked = missing.length > 0 && !special && !remarks
  const stock = options.stock && selection.every(Boolean) ? findStock(options, selection)?.status ?? 'unknown' : null
  const amount = quantity.trim() && `${quantity.trim()} unidades`

  const chosen = options.attributes.map((attribute, index) => ({ attribute, value: shown(index) })).filter(({ value }) => value)
  const measures = options.fields
    .map((field, index) => ({ label: field.label, value: fields[index].trim() && `${fields[index].trim()}${field.unit ? ` ${field.unit}` : ''}` }))
    .filter(({ value }) => value)
  const requirement = [
    ...chosen.map(({ attribute, value }) => [attribute.name, value]),
    ...measures.map(({ label, value }) => [label, value]),
    ['Especificación personalizada', special],
    ['Observaciones', remarks],
  ].filter(([, value]) => value)
  const summary = [['Producto', name], ['Código', code], ...requirement, ['Cantidad', amount]].filter(([, value]) => value)

  const message = [
    `Hola, quisiera cotizar ${[
      withArticle(name),
      code && `código ${code}`,
      ...chosen.map(({ attribute, value }) => describe(attribute, value)),
      ...measures.map(({ label, value }) => `${label.toLowerCase()}: ${value}`),
      amount && `cantidad: ${amount}`,
    ].filter(Boolean).join(', ')}.`,
    special && `Necesito una especificación personalizada: ${special.replace(/\.$/, '')}.`,
    remarks && `Observaciones: ${remarks.replace(/\.$/, '')}.`,
    `Por favor, quisiera conocer el precio y la ${stock === 'out' ? 'fecha de abastecimiento' : 'disponibilidad'}.`,
  ].filter(Boolean).join(' ')

  const whatsappUrl = `${CONTACT.whatsappUrl}?text=${encodeURIComponent(message)}`

  // Con una medida escrita por el cliente, la consulta va directo a WhatsApp aunque falten otras opciones.
  const sendWritten = (event, index) => {
    if (written[index].trim()) return
    event.preventDefault()
    setEmptyWritten(true)
    event.currentTarget.parentElement.querySelector('input').focus()
  }

  const warn = () => setWarning(`Falta completar: ${missing.join(', ')}. Si no ves lo que buscas, escribe tu medida especial.`)

  const openWhatsapp = (event) => {
    if (!blocked) return
    event.preventDefault()
    warn()
  }

  const requestQuote = () => onQuote({ configuration: requirement.map((line) => line.join(': ')).join('\n').slice(0, 1500), quantity: amount })

  const submit = (event) => {
    event.preventDefault()
    if (blocked) return warn()
    requestQuote()
  }

  const requestCustom = () => {
    if (special || remarks) return requestQuote()
    // Al abrirse, el campo toma el foco solo (autoFocus).
    if (customOpen) customInput.current.focus()
    setCustomOpen(true)
    setWarning('')
  }

  return (
    <form className="product-options" onSubmit={submit} noValidate>
      <h2>Configura tu producto</h2>
      {options.attributes.map((attribute, index) => {
        const previous = waitsFor(options, selection, index)
        return (
          <fieldset className="option-group" key={attribute.name}>
            <legend>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={/^(longitud|medida)/i.test(attribute.name) ? ICONS.length : ICONS.layers} /></svg>
              <span>{attribute.name}<small>Selecciona una opción</small></span>
            </legend>
            {previous ? (
              <p className="option-hint">Elige primero {previous.name.toLowerCase()}.</p>
            ) : (
              <div className="option-values">
                {availableValues(options, selection, index).map((value) => (
                  <button type="button" key={value} aria-pressed={selection[index] === value} onClick={() => choose(index, value)}>
                    {swatch(attribute, value) && <i className={`swatch ${swatch(attribute, value)}`} aria-hidden="true" />}
                    {/^color/i.test(attribute.name) && COLORS[value.toLowerCase()] && <i className="swatch" style={{ background: COLORS[value.toLowerCase()] }} aria-hidden="true" />}
                    {value}
                  </button>
                ))}
              </div>
            )}
            {isCustom(index) && (
              <div className="option-written">
                <label>
                  Escribe la {attribute.name.toLowerCase()} que necesitas
                  <input
                    autoFocus
                    maxLength="120"
                    value={written[index]}
                    placeholder="Cada tramo en mm, separados por ×"
                    aria-invalid={emptyWritten && !written[index].trim()}
                    onChange={(event) => {
                      setWritten(written.map((value, i) => (i === index ? event.target.value : value)))
                      setWarning('')
                      setEmptyWritten(false)
                    }}
                  />
                </label>
                {emptyWritten && !written[index].trim() && <p className="option-written-hint" role="alert">Escribe la medida para enviarla por WhatsApp.</p>}
                <a className="button button-primary" href={whatsappUrl} target="_blank" rel="noreferrer" onClick={(event) => sendWritten(event, index)}>
                  Enviar consulta por WhatsApp
                </a>
              </div>
            )}
          </fieldset>
        )
      })}

      {(options.fields.length > 0 || !options.simple) && (
        <div className="option-fields">
          {options.fields.length > 1 && !needsMeasures && <p className="option-hint">Completa las medidas que conozcas; puedes dejar las demás en blanco.</p>}
          {options.fields.map((field, index) => (
            <label key={field.label} htmlFor={`${id}-${index}`}>
              <span>{field.label}{field.required && ' *'}</span>
              <span className="option-input">
                <input
                  id={`${id}-${index}`}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={fields[index]}
                  placeholder="0"
                  onChange={(event) => setFields(fields.map((value, i) => (i === index ? event.target.value : value)))}
                />
                {field.unit && <small>{field.unit}</small>}
              </span>
            </label>
          ))}
          {!options.simple && (
            <label htmlFor={`${id}-quantity`}>
              <span>Cantidad{needsMeasures && ' *'}</span>
              <span className="option-input">
                <input id={`${id}-quantity`} type="number" inputMode="numeric" min="1" step="1" value={quantity} placeholder="0" onChange={(event) => setQuantity(event.target.value)} />
                <small>unid.</small>
              </span>
            </label>
          )}
        </div>
      )}

      <div className="option-custom">
        <button type="button" aria-expanded={customOpen} aria-controls={`${id}-custom`} onClick={() => setCustomOpen(!customOpen)}>¿Necesitas otra medida o espesor?</button>
        <div id={`${id}-custom`} hidden={!customOpen}>
          {customOpen && (
            <>
              <label>Características especiales
                <input ref={customInput} autoFocus maxLength="300" value={custom} placeholder="Ej. espesor de 3.5 mm, longitud de 5 metros" onChange={(event) => { setCustom(event.target.value); setWarning('') }} />
              </label>
              <label>Observaciones
                <textarea rows="3" maxLength="600" value={notes} placeholder="Cuéntanos para qué lo necesitas o cualquier otro detalle" onChange={(event) => { setNotes(event.target.value); setWarning('') }} />
              </label>
            </>
          )}
        </div>
      </div>

      <div className="option-summary">
        <h3>Resumen de tu selección</h3>
        <dl>
          {summary.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <div role="status">
          {missing.length > 0 && !special && !remarks && <p>Por completar: {missing.join(', ')}.</p>}
          {stock && !special && <p className={`stock-status ${stock}`}>{STOCK_TEXT[stock]}</p>}
        </div>
        <small>Precio y disponibilidad sujetos a confirmación.</small>
      </div>

      {warning && <p className="option-warning" role="alert">{warning}</p>}
      <div className="option-actions">
        <button className="button button-primary" type="submit">Solicitar cotización <b>→</b></button>
        <a className="button button-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer" onClick={openWhatsapp}>Consultar por WhatsApp</a>
      </div>

      <div className="option-offer">
        <h3>¿No encuentras la medida o el espesor que necesitas?</h3>
        <p>En KENAMSA evaluamos requerimientos especiales y buscamos alternativas para atender tus necesidades.</p>
        <button className="button button-whatsapp" type="button" onClick={requestCustom}>Solicitar cotización personalizada</button>
      </div>
    </form>
  )
}
