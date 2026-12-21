import { useState } from 'react'
import FileDrop from './FileDrop'

import { CONTACT } from '../lib/contact'

const WHATSAPP = CONTACT.whatsappUrl

async function sendQuote(form) {
  let response
  let result
  try {
    response = await fetch('/api/quote', { method: 'POST', body: form, signal: AbortSignal.timeout(60000) })
    result = await response.json()
  } catch {
    throw new Error('No pudimos enviar tu solicitud.')
  }
  if (!response.ok || !result.reference) throw new Error(result.error || 'No pudimos enviar tu solicitud.')
  return result.reference
}

// Si el correo falla, el cliente puede mandar lo mismo por WhatsApp sin volver a escribirlo.
function whatsappUrl(form) {
  const lines = [['Nombre', 'name'], ['Empresa', 'company'], ['Solicitud', 'type'], ['Producto', 'product'], ['Características', 'configuration'], ['Cantidad', 'quantity'], ['Entrega', 'city'], ['Requerimiento', 'details']]
    .map(([label, key]) => [label, form.get(key)?.trim().slice(0, 1200)])
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)
  return `${WHATSAPP}?text=${encodeURIComponent(['Hola, quisiera una cotización.', ...lines].join('\n'))}`
}

// Desde una tarjeta de servicios, el tipo de solicitud ya viene elegido.
function requestType(product) {
  if (!product.startsWith('Servicio: ')) return 'Cotización de producto'
  return product.includes('según plano') ? 'Fabricación bajo plano' : 'Servicio de procesamiento'
}

export default function QuoteModal({ product, configuration = '', quantity = '', details = '', files = [], project = false, onClose }) {
  const [sending, setSending] = useState(false)
  const [reference, setReference] = useState('')
  const [failure, setFailure] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    if (sending) return
    const form = new FormData(event.currentTarget)
    setSending(true)
    setFailure(null)
    try {
      setReference(await sendQuote(form))
    } catch (error) {
      setFailure({ message: error.message, whatsapp: whatsappUrl(form) })
    }
    setSending(false)
  }

  return (
    <div className="modal-backdrop" role="presentation" onDragOver={(event) => event.preventDefault()} onDrop={(event) => event.preventDefault()} onMouseDown={(event) => event.target === event.currentTarget && !sending && onClose()}>
      <section className="quote-modal" role="dialog" aria-modal="true" aria-labelledby="quote-title">
        <button className="modal-close" type="button" aria-label="Cerrar" disabled={sending} onClick={onClose}>×</button>
        {reference ? (
          <div className="success-state" role="status">
            <span>✓</span>
            <h2 id="quote-title">Solicitud enviada</h2>
            <p>Tu número de solicitud es <strong>{reference}</strong>.<br />Te responderemos por correo o teléfono.</p>
            <button className="button button-primary" type="button" onClick={onClose}>Cerrar</button>
          </div>
        ) : (
          <>
            <div className="quote-head">
              <h2 id="quote-title">Solicita tu cotización</h2>
              <p>Envíanos la información que tengas: no necesitas conocer todas las especificaciones.</p>
            </div>
            <form className="quote-form" onSubmit={submit}>
              <div className="quote-body">
                {configuration && (
                  <div className="quote-config">
                    <strong>{project ? 'Datos de tu proyecto' : 'Características elegidas'}</strong>
                    <p>{configuration}</p>
                    <input type="hidden" name="configuration" value={configuration} />
                  </div>
                )}
                <div className="form-grid">
                  <label className="quote-field">Nombre y apellidos *<input name="name" required maxLength="120" autoComplete="name" placeholder="Tu nombre" /></label>
                  <label className="quote-field">Empresa<input name="company" maxLength="160" autoComplete="organization" placeholder="Nombre de la empresa" /></label>
                  <label className="quote-field">Teléfono / WhatsApp *<input name="phone" type="tel" required maxLength="40" autoComplete="tel" placeholder="999 999 999" /></label>
                  <label className="quote-field">Correo *<input name="email" type="email" required maxLength="160" autoComplete="email" placeholder="correo@empresa.com" /></label>
                  <label className="quote-field">Tipo de solicitud<select name="type" defaultValue={project ? 'Proyecto especial' : requestType(product)}><option>Cotización de producto</option><option>Servicio de procesamiento</option><option>Fabricación bajo plano</option><option>Proyecto especial</option><option>Distribución y suministro</option></select></label>
                  {!project && <label className="quote-field">Cantidad<input name="quantity" maxLength="120" defaultValue={quantity} placeholder="Ej. 50 unidades" /></label>}
                  <label className="quote-field">Producto o servicio<input name="product" maxLength="200" defaultValue={product} placeholder="Ej. Perfil metálico C" /></label>
                  <label className="quote-field">Ciudad o región de entrega<input name="city" maxLength="120" autoComplete="address-level2" placeholder="Ej. Lima" /></label>
                </div>
                <label className="quote-field">Descripción del requerimiento{configuration ? ' (opcional)' : ' *'}<textarea name="details" required={!configuration} maxLength="5000" rows="4" defaultValue={details} placeholder="Cuéntanos lo que necesitas. Si las conoces, agrega dimensiones, espesor, material y acabado."></textarea></label>
                <FileDrop name="files" label="Planos, fotos o documentos" initialFiles={files} />
                <input className="quote-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              </div>
              {failure && (
                <p className="quote-error" role="alert">{failure.message} Tus datos siguen aquí: puedes intentar de nuevo o <a href={failure.whatsapp} target="_blank" rel="noreferrer">enviarlos por WhatsApp</a>.</p>
              )}
              <div className="quote-foot">
                <p>* Campos obligatorios</p>
                <button className="button button-primary" type="submit" disabled={sending}>{sending ? 'Enviando…' : <>Enviar solicitud <b>→</b></>}</button>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  )
}
