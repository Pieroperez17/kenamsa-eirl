// Recibe el formulario de cotización: lo guarda en la base y lo envía por correo con Resend.
// Variables de entorno: RESEND_API_KEY, QUOTE_TO y QUOTE_FROM (las dos últimas, opcionales).
import { Buffer } from 'node:buffer'
import { randomBytes } from 'node:crypto'
import process from 'node:process'
import { addAttempt, checkLimit } from '../server/auth.js'
import { query, transaction } from '../server/db.js'
import { clientIp, HttpError, json, route } from '../server/http.js'
import { isAllowedFile, MAX_TOTAL_BYTES, totalSize } from '../src/lib/quoteRules.js'

const FIELDS = [
  ['name', 'Nombre', 120, true],
  ['company', 'Empresa', 160],
  ['phone', 'Teléfono', 40, true],
  ['email', 'Correo', 160, true],
  ['type', 'Tipo de solicitud', 80],
  ['product', 'Producto o categoría', 200],
  ['configuration', 'Características elegidas', 1500],
  ['quantity', 'Cantidad', 120],
  ['city', 'Ciudad o región de entrega', 120],
  ['details', 'Requerimiento', 5000],
]

const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

function createReference() {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date()).replaceAll('-', '')
  return `COT-${date}-${randomBytes(3).toString('hex').toUpperCase()}`
}

function readFields(form) {
  const data = {}
  for (const [key, label, max, required] of FIELDS) {
    const value = form.get(key)
    data[key] = typeof value === 'string' ? value.trim() : ''
    if (required && !data[key]) throw new HttpError(400, `Falta completar: ${label}.`)
    if (data[key].length > max) throw new HttpError(400, `El campo ${label} es demasiado largo.`)
  }
  // Si eligió las características en la ficha del producto, la descripción es opcional.
  if (!data.details && !data.configuration) throw new HttpError(400, 'Falta completar: Requerimiento.')
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(data.email)) throw new HttpError(400, 'Revisa el correo electrónico.')
  return data
}

async function readFiles(form) {
  const files = form.getAll('files').filter((file) => typeof file !== 'string' && file.size > 0)
  if (files.some((file) => !isAllowedFile(file.name))) throw new HttpError(400, 'Hay un archivo con un formato no permitido.')
  if (totalSize(files) > MAX_TOTAL_BYTES) throw new HttpError(413, 'Los archivos superan el tamaño permitido.')
  return Promise.all(files.map(async (file) => ({
    filename: file.name,
    content: Buffer.from(await file.arrayBuffer()).toString('base64'),
  })))
}

async function limitRequests(request) {
  const key = `quote:${clientIp(request)}`
  try {
    await checkLimit(key, 10, 60)
    await addAttempt(key)
  } catch (error) {
    if (error.status === 429) throw error
    console.error('No se pudo revisar el límite de solicitudes.', error)
  }
}

async function sendEmail(reference, data, attachments) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) throw new Error('Falta configurar RESEND_API_KEY')
  const rows = FIELDS.filter(([key]) => data[key]).map(([key, label]) => [label, data[key]])
  const cells = rows.map(([label, value]) =>
    `<tr><td valign="top"><b>${label}</b></td><td style="white-space:pre-line">${escapeHtml(value)}</td></tr>`)
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(25000),
    body: JSON.stringify({
      from: process.env.QUOTE_FROM || 'KENAMSA Web <onboarding@resend.dev>',
      to: [process.env.QUOTE_TO || 'kenamsaeirl61@gmail.com'],
      reply_to: data.email,
      subject: `[${reference}] ${data.type || 'Cotización'}: ${data.company || data.name}`.replace(/\s+/g, ' '),
      text: rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
      html: `<h2>Nueva solicitud ${reference}</h2><table cellpadding="8">${cells.join('')}</table><p>Responde este correo para escribirle directamente al cliente.</p>`,
      attachments,
    }),
  })
  if (!response.ok) throw new Error(`Resend respondió ${response.status}: ${await response.text()}`)
}

async function attempt(reference, action) {
  try {
    await action()
    return true
  } catch (error) {
    console.error(`Solicitud ${reference}:`, error)
    return false
  }
}

export const POST = route(async (request) => {
  const form = await request.formData().catch(() => null)
  if (!form) throw new HttpError(400, 'No pudimos leer la solicitud.')
  const reference = createReference()
  // Campo oculto para las personas: si llega con texto, lo llenó un bot.
  if (form.get('website')) return json({ reference })

  const data = readFields(form)
  const files = await readFiles(form)
  await limitRequests(request)

  const saved = await attempt(reference, () => query(
    `INSERT INTO quotes (reference, ${FIELDS.map(([key]) => key).join(', ')}, file_names)
     VALUES ($1, ${FIELDS.map((_, i) => `$${i + 2}`).join(', ')}, $${FIELDS.length + 2})`,
    [reference, ...FIELDS.map(([key]) => data[key]), JSON.stringify(files.map((file) => file.filename))],
  ))
  const sent = await attempt(reference, () => sendEmail(reference, data, files))
  if (sent) {
    if (saved) await attempt(reference, () => query('UPDATE quotes SET email_sent = true WHERE reference = $1', [reference]))
    return json({ reference })
  }

  // Sin correo, los archivos solo quedan en la base; si tampoco se guardan, el cliente debe saberlo.
  const saveFiles = () => transaction(files.map((file) => [
    "INSERT INTO quote_files (quote_id, name, data) SELECT id, $2::text, decode($3, 'base64') FROM quotes WHERE reference = $1",
    [reference, file.filename, file.content],
  ]))
  const complete = saved && (files.length === 0 || (await attempt(reference, saveFiles)))
  if (!complete) throw new HttpError(502, 'No pudimos enviar tu solicitud.')
  return json({ reference })
})
