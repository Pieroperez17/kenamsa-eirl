import process from 'node:process'

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export const json = (body, { status = 200, headers = {} } = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

/** Bloquea peticiones que otros sitios intenten hacer con la sesión del administrador. */
function checkSameSite(request) {
  const origin = request.headers.get('origin')
  if (!origin) return
  const host = URL.canParse(origin) ? new URL(origin).host : ''
  if (host !== (request.headers.get('x-forwarded-host') ?? request.headers.get('host'))) {
    throw new HttpError(403, 'Solicitud no permitida.')
  }
}

export async function readJson(request) {
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') throw new HttpError(400, 'No pudimos leer los datos enviados.')
  return body
}

export const searchParam = (request, name) => new URL(request.url, 'http://local').searchParams.get(name)

// Vercel escribe x-real-ip; un visitante no puede falsificarla.
export const clientIp = (request) => request.headers.get('x-real-ip') ?? 'local'
export const isOnVercel = () => Boolean(process.env.VERCEL)

/** Convierte los errores en respuestas JSON con un mensaje que se puede mostrar. */
export const route = (action) => async (request) => {
  try {
    if (request.method !== 'GET') checkSameSite(request)
    return await action(request)
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, { status: error.status })
    console.error(`${request.method} ${new URL(request.url, 'http://local').pathname}`, error)
    return json({ error: 'Ocurrió un problema en el servidor. Intenta de nuevo.' }, { status: 500 })
  }
}
