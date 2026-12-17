import { useEffect, useState } from 'react'
import { QUOTE_STATUSES } from '../../lib/quoteRules'
import { deleteQuote, getQuotes, quoteFileUrl, setQuoteStatus } from './adminApi'

const formatDate = (value) =>
  new Date(value).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima' })

function whatsappUrl(phone) {
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 9) return null
  return `https://wa.me/${digits.length === 9 ? `51${digits}` : digits}`
}

function Quote({ quote, onStatus, onDelete }) {
  const whatsapp = whatsappUrl(quote.phone)
  const rows = [['Tipo', quote.type], ['Producto', quote.product], ['Características', quote.configuration], ['Cantidad', quote.quantity], ['Entrega', quote.city], ['Requerimiento', quote.details]]
  return (
    <details className="admin-quote">
      <summary>
        <span className="admin-item">
          <strong>{quote.company || quote.name}</strong>
          <span>{[quote.product || quote.type, formatDate(quote.created_at), quote.reference].filter(Boolean).join(' · ')}</span>
        </span>
        <span className={quote.status === 'nueva' ? 'admin-status new' : 'admin-status'}>{quote.status}</span>
      </summary>
      <div className="admin-quote-body">
        <p>
          <strong>{quote.name}</strong><br />
          <a href={`mailto:${quote.email}?subject=${encodeURIComponent(`Cotización ${quote.reference}`)}`}>{quote.email}</a><br />
          {whatsapp ? <a href={whatsapp} target="_blank" rel="noreferrer">{quote.phone} (WhatsApp)</a> : quote.phone}
        </p>
        <dl className="spec-list">
          {rows.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          {quote.file_names.length > 0 && (
            <div>
              <dt>Archivos</dt>
              <dd>
                {quote.files.length > 0
                  ? quote.files.map((file) => <a key={file.id} href={quoteFileUrl(file.id)} download={file.name}>{file.name}</a>)
                  : <>{quote.file_names.join(', ')}<br /><small>Están adjuntos en el correo de esta solicitud.</small></>}
              </dd>
            </div>
          )}
        </dl>
        {!quote.email_sent && <p className="admin-notice error">El aviso por correo no salió; esta solicitud solo está aquí.</p>}
        <div className="admin-quote-actions">
          <label>Estado
            <select value={quote.status} onChange={(event) => onStatus(quote, event.target.value)}>
              {QUOTE_STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <button type="button" className="danger" onClick={() => onDelete(quote)}>Eliminar</button>
        </div>
      </div>
    </details>
  )
}

export default function QuotesPanel() {
  const [state, setState] = useState({ loading: true, quotes: [], more: false })
  const [error, setError] = useState('')

  const load = (before, current) =>
    getQuotes(before).then(
      ({ quotes, more }) => setState({ loading: false, quotes: [...current, ...quotes], more }),
      (problem) => {
        setError(problem.message)
        setState((previous) => ({ ...previous, loading: false }))
      },
    )

  useEffect(() => {
    load(0, [])
  }, [])

  const run = async (action, change) => {
    setError('')
    try {
      await action()
      setState((current) => ({ ...current, quotes: change(current.quotes) }))
    } catch (problem) {
      setError(problem.message)
    }
  }

  const changeStatus = (quote, status) =>
    run(() => setQuoteStatus(quote.id, status), (quotes) => quotes.map((item) => (item.id === quote.id ? { ...item, status } : item)))

  const remove = (quote) =>
    window.confirm(`¿Eliminar la solicitud ${quote.reference}? No se puede deshacer.`) &&
    run(() => deleteQuote(quote.id), (quotes) => quotes.filter((item) => item.id !== quote.id))

  return (
    <>
      <h1>Solicitudes de cotización</h1>
      {error && <p className="admin-notice error" role="alert">{error}</p>}
      {state.loading && <p className="admin-empty">Cargando…</p>}
      {!state.loading && !error && state.quotes.length === 0 && <p className="admin-empty">Todavía no hay solicitudes. Aparecerán aquí cuando un cliente envíe el formulario.</p>}
      <div className="admin-quotes">
        {state.quotes.map((quote) => <Quote key={quote.id} quote={quote} onStatus={changeStatus} onDelete={remove} />)}
      </div>
      {state.more && <button type="button" onClick={() => load(state.quotes.at(-1).id, state.quotes)}>Ver más antiguas</button>}
    </>
  )
}
