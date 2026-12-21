import { useId, useState } from 'react'
import { availableValues, fixSelection, waitsFor } from '../lib/productOptions'

// Selector de variantes de la ficha: cada atributo muestra solo los valores que se venden
// con lo ya elegido. Al cotizar se envía todo lo seleccionado.
export default function ProductOptions({ options, onQuote }) {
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

  const submit = (event) => {
    event.preventDefault()
    if (missing) return setWarning(`Elige ${missing.name.toLowerCase()}.`)
    const lines = [
      ...options.attributes.map((attribute, index) => `${attribute.name}: ${selection[index]}`),
      ...options.fields.map((field, index) => fields[index].trim() && `${field.label}: ${fields[index].trim()}${field.unit ? ` ${field.unit}` : ''}`),
    ].filter(Boolean)
    onQuote({ configuration: lines.join('\n'), quantity: quantity.trim() && `${quantity.trim()} unidades` })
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
              <div className="option-values">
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
      {warning && <p className="option-warning" role="alert">{warning}</p>}
      <div className="option-actions">
        <button className="button button-primary" type="submit">Solicitar cotización <b>→</b></button>
        <span>Precio según características del pedido.</span>
      </div>
    </form>
  )
}
