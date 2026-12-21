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

  const tracked = Boolean(options.stock)
  const stock = tracked && !missing ? findStock(options, selection)?.status ?? 'unknown' : null
  const amount = quantity.trim() && `${quantity.trim()} unidades`
  const extras = [
    ...options.fields.map((field, index) => fields[index].trim() && `${field.label.toLowerCase()}: ${fields[index].trim()}${field.unit ? ` ${field.unit}` : ''}`),
    amount && `cantidad: ${amount}`,
  ].filter(Boolean)
  const message = missing
    ? `Hola, quisiera cotizar: ${reference}`
    : `Hola, estoy interesado en cotizar ${name}${options.attributes.map((attribute, index) => describe(attribute, selection[index])).join('')}${extras.length > 0 ? ` (${extras.join(', ')})` : ''}. Quisiera conocer el precio y la disponibilidad de stock.`

  const openWhatsapp = (event) => {
    if (!tracked || !missing) return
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
    <form className="product-options" onSubmit={submit} noValidate>
      <h2>{options.attributes.length > 0 ? 'Elige las características' : 'Solicita tu medida personalizada'}</h2>
      {options.fields.length > 1 && <p className="option-hint option-intro">Completa las medidas que conozcas; puedes dejar las demás en blanco.</p>}
      {options.attributes.map((attribute, index) => {
        const values = availableValues(options, selection, index)
        const previous = waitsFor(options, selection, index)
        return (
          <fieldset className="option-group" key={attribute.name}>
            <legend>{attribute.name}</legend>
            {previous ? (
              <p className="option-hint">Elige primero {previous.name.toLowerCase()}.</p>
            ) : (
              <div className={tracked ? 'option-values option-values-wide' : 'option-values'}>
                {values.map((value) => (
                  <button type="button" key={value} aria-pressed={selection[index] === value} onClick={() => choose(index, value)}>{value}</button>
                ))}
              </div>
            )}
          </fieldset>
        )
      })}
      <div className="option-fields">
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
        <label htmlFor={`${id}-quantity`}>
          Cantidad
          <span className="option-input">
            <input id={`${id}-quantity`} type="number" inputMode="numeric" min="1" step="1" value={quantity} placeholder="0" onChange={(event) => setQuantity(event.target.value)} />
            <small>unid.</small>
          </span>
        </label>
      </div>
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
        {!tracked && <span>Precio según características del pedido.</span>}
      </div>
    </form>
  )
}
