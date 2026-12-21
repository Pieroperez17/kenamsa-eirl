import { useId, useState } from 'react'
import { CONTACT } from '../lib/contact'
import { availableValues, findStock, fixSelection, waitsFor } from '../lib/productOptions'

// Nunca se promete stock: sin un registro del panel solo se invita a consultar.
const STOCK_TEXT = {
  available: 'Disponible, sujeto a confirmación',
  out: 'Consultar fecha de abastecimiento',
  unknown: 'Consultar disponibilidad',
}

// Medida y longitud se redactan como frase; el resto, como «espesor 2.0 mm».
function describe({ name }, value) {
  if (/^medida/i.test(name)) return ` de ${value}`
  if (/^longitud/i.test(name)) return `, en ${value} de longitud`
  return `, ${name.toLowerCase()} ${value}`
}

// Frase para las fichas simples: «de 2 mm de espesor, en acero galvanizado y 6.00 metros de longitud».
function describeSimple({ name }, value) {
  if (/^espesor/i.test(name)) return ` de ${value} de espesor`
  if (/^material/i.test(name)) return `, en ${value.charAt(0).toLowerCase()}${value.slice(1)}`
  if (/^longitud/i.test(name)) return ` y ${value} de longitud`
  return describe({ name }, value)
}

const ICONS = {
  layers: 'M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5',
  length: 'M2 6v12M22 6v12M5 12h14M8 9l-3 3 3 3M16 9l3 3-3 3',
}

const swatch = (attribute, value) => {
  if (!/^material/i.test(attribute.name)) return null
  if (/galvaniz/i.test(value)) return 'galvanized'
  return /negro|LAC/i.test(value) ? 'black' : null
}

// Selector de variantes de la ficha: cada atributo muestra solo los valores que se venden
// con lo ya elegido. Al cotizar se envía todo lo seleccionado.
export default function ProductOptions({ options, name, reference, onQuote }) {
  const id = useId()
  const [selection, setSelection] = useState(() => fixSelection(options, []))
  const [fields, setFields] = useState(() => options.fields.map(() => ''))
  const [quantity, setQuantity] = useState('')
  const [warning, setWarning] = useState('')

  const choose = (index, value) => {
    const next = [...selection]
    next[index] = value
    setSelection(fixSelection(options, next))
    setWarning('')
  }

  const missing = options.attributes.find((_, index) => !selection[index])

  const { simple } = options
  const tracked = Boolean(options.stock)
  const stock = tracked && !missing ? findStock(options, selection)?.status ?? 'unknown' : null
  const amount = quantity.trim() && `${quantity.trim()} unidades`
  const extras = [
    ...options.fields.map((field, index) => fields[index].trim() && `${field.label.toLowerCase()}: ${fields[index].trim()}${field.unit ? ` ${field.unit}` : ''}`),
    amount && `cantidad: ${amount}`,
  ].filter(Boolean)
  const chosen = (phrase) => options.attributes.map((attribute, index) => phrase(attribute, selection[index])).join('')
  const extraText = extras.length > 0 ? ` (${extras.join(', ')})` : ''
  let message = `Hola, quisiera cotizar: ${reference}`
  if (!missing && simple) message = `Hola, quisiera cotizar ${/^perfil /i.test(name) ? 'un ' : ''}${name}${chosen(describeSimple)}${extraText}. Por favor, quisiera conocer el precio y la disponibilidad.`
  else if (!missing) message = `Hola, estoy interesado en cotizar ${name}${chosen(describe)}${extraText}. Quisiera conocer el precio y la disponibilidad de stock.`

  const openWhatsapp = (event) => {
    if (!(tracked || simple) || !missing) return
    event.preventDefault()
    setWarning(`Elige ${missing.name.toLowerCase()}.`)
  }

  const submit = (event) => {
    event.preventDefault()
    if (missing) return setWarning(`Elige ${missing.name.toLowerCase()}.`)
    const lines = [
      ...options.attributes.map((attribute, index) => `${attribute.name}: ${selection[index]}`),
      ...options.fields.map((field, index) => fields[index].trim() && `${field.label}: ${fields[index].trim()}${field.unit ? ` ${field.unit}` : ''}`),
    ].filter(Boolean)
    onQuote({ configuration: lines.join('\n'), quantity: amount })
  }

  return (
    <form className={simple ? 'product-options simple' : 'product-options'} onSubmit={submit} noValidate>
      <h2>{options.attributes.length > 0 ? 'Elige las características' : 'Solicita tu medida personalizada'}</h2>
      {options.fields.length > 1 && <p className="option-hint option-intro">Completa las medidas que conozcas; puedes dejar las demás en blanco.</p>}
      {options.attributes.map((attribute, index) => {
        const values = availableValues(options, selection, index)
        const previous = waitsFor(options, selection, index)
        return (
          <fieldset className="option-group" key={attribute.name}>
            <legend>
              {simple && <svg viewBox="0 0 24 24" aria-hidden="true"><path d={/^longitud/i.test(attribute.name) ? ICONS.length : ICONS.layers} /></svg>}
              <span>{attribute.name}{simple && <small>Selecciona una opción</small>}</span>
            </legend>
            {previous ? (
              <p className="option-hint">Elige primero {previous.name.toLowerCase()}.</p>
            ) : (
              <div className={tracked && !simple ? 'option-values option-values-wide' : 'option-values'}>
                {values.map((value) => (
                  <button type="button" key={value} aria-pressed={selection[index] === value} onClick={() => choose(index, value)}>
                    {simple && swatch(attribute, value) && <i className={`swatch ${swatch(attribute, value)}`} aria-hidden="true" />}
                    {value}
                  </button>
                ))}
              </div>
            )}
          </fieldset>
        )
      })}
      {(!simple || options.fields.length > 0) && <div className="option-fields">
        {options.fields.map((field, index) => (
          <label key={field.label} htmlFor={`${id}-${index}`}>
            {field.label}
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
        {!simple && <label htmlFor={`${id}-quantity`}>
          Cantidad
          <span className="option-input">
            <input id={`${id}-quantity`} type="number" inputMode="numeric" min="1" step="1" value={quantity} placeholder="0" onChange={(event) => setQuantity(event.target.value)} />
            <small>unid.</small>
          </span>
        </label>}
      </div>}
      {tracked && (
        <div className="option-summary" role="status">
          <strong>Presentación seleccionada</strong>
          {missing ? (
            <p>Elige {missing.name.toLowerCase()} para ver la disponibilidad.</p>
          ) : (
            <>
              <p className="option-summary-value">{selection.join(' · ')}</p>
              <p className={`stock-status ${stock}`}>{STOCK_TEXT[stock]}</p>
              <small>Disponibilidad y precio sujetos a confirmación.</small>
            </>
          )}
        </div>
      )}
      {warning && <p className="option-warning" role="alert">{warning}</p>}
      <div className="option-actions">
        <button className="button button-primary" type="submit">Solicitar cotización <b>→</b></button>
        <a className="button button-whatsapp" href={`${CONTACT.whatsappUrl}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" onClick={openWhatsapp}>Consultar por WhatsApp</a>
        {!tracked && !simple && <span>Precio según características del pedido.</span>}
      </div>
    </form>
  )
}
