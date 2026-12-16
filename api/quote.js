// Función de Vercel: recibe el formulario de cotización y lo envía por correo con Resend.
// Variables de entorno: RESEND_API_KEY (obligatoria), QUOTE_TO y QUOTE_FROM (opcionales).
import { Buffer } from 'node:buffer'
import { randomBytes } from 'node:crypto'
import process from 'node:process'
import { isAllowedFile, MAX_TOTAL_BYTES, totalSize } from '../src/lib/quoteRules.js'

const FIELDS = [
  ['name', 'Nombre', 120, true],
  ['company', 'Empresa', 160],
  ['phone', 'Teléfono', 40, true],
  ['email', 'Correo', 160, true],
  ['type', 'Tipo de solicitud', 80],
  ['product', 'Producto o categoría', 200],
  ['quantity', 'Cantidad', 120],
  ['details', 'Requerimiento', 5000, true],
]

const reply = (status, body) => Response.json(body, { status })
const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

function createReference() {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date()).replaceAll('-', '')
  return `COT-${date}-${randomBytes(2).toString('hex').toUpperCase()}`
}

function isSameSite(request) {
  const origin = request.headers.get('origin')
  if (!origin) return true
  try {
    return new URL(origin).host === (request.headers.get('x-forwarded-host') ?? request.headers.get('host'))
  } catch {
    return false
  }
}

export async function POST(request) {
  if (!isSameSite(request)) return reply(403, { error: 'Solicitud no permitida.' })

  let form
  try {
    form = await request.formData()
  } catch {
    return reply(400, { error: 'No pudimos leer la solicitud.' })
  }

  // Campo oculto para las personas: si llega con texto, lo llenó un bot.
  if (form.get('website')) return reply(200, { reference: createReference() })

  const data = {}
  for (const [key, label, max, required] of FIELDS) {
    const value = form.get(key)
    data[key] = typeof value === 'string' ? value.trim() : ''
    if (required && !data[key]) return reply(400, { error: `Falta completar: ${label}.` })
    if (data[key].length > max) return reply(400, { error: `El campo ${label} es demasiado largo.` })
  }
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(data.email)) return reply(400, { error: 'Revisa el correo electrónico.' })

  const files = form.getAll('files').filter((file) => typeof file !== 'string' && file.size > 0)
  if (files.some((file) => !isAllowedFile(file.name))) return reply(400, { error: 'Hay un archivo con un formato no permitido.' })
  if (totalSize(files) > MAX_TOTAL_BYTES) return reply(413, { error: 'Los archivos superan el tamaño permitido.' })

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.error('Falta configurar RESEND_API_KEY')
    return reply(503, { error: 'El envío de solicitudes no está disponible en este momento.' })
  }

  const reference = createReference()
  const rows = FIELDS.filter(([key]) => data[key]).map(([key, label]) => [label, data[key]])
  const subject = `[${reference}] ${data.type || 'Cotización'}: ${data.company || data.name}`.replace(/\s+/g, ' ')
  const attachments = await Promise.all(files.map(async (file) => ({
    filename: file.name,
    content: Buffer.from(await file.arrayBuffer()).toString('base64'),
  })))

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        from: process.env.QUOTE_FROM || 'KENAMSA Web <onboarding@resend.dev>',
        to: [process.env.QUOTE_TO || 'kenamsaeirl61@gmail.com'],
        reply_to: data.email,
        subject,
        text: rows.map(([label, value]) => `${label}: ${value}`).join('\n'),
        html: `<h2>Nueva solicitud ${reference}</h2><table cellpadding="8">${rows.map(([label, value]) => `<tr><td valign="top"><b>${label}</b></td><td style="white-space:pre-line">${escapeHtml(value)}</td></tr>`).join('')}</table><p>Responde este correo para escribirle directamente al cliente.</p>`,
        attachments,
      }),
    })
    if (!response.ok) throw new Error(`Resend respondió ${response.status}: ${await response.text()}`)
  } catch (error) {
    console.error(`No se envió ${reference}.`, error)
    return reply(502, { error: 'No pudimos enviar tu solicitud.' })
  }
  return reply(200, { reference })
}
