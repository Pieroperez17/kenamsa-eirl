import { Buffer } from 'node:buffer'
import { adminRoute } from '../../server/auth.js'
import { HttpError, json } from '../../server/http.js'
import { savePhoto } from '../../server/storage.js'

// El panel reduce cada foto y la convierte a JPEG antes de enviarla.
export const POST = adminRoute(async (request) => {
  const data = Buffer.from(await request.arrayBuffer())
  if (data.length > 4 * 1024 * 1024) throw new HttpError(413, 'La foto es demasiado pesada.')
  if (data.length < 4 || data.readUIntBE(0, 3) !== 0xffd8ff) throw new HttpError(400, 'El archivo no es una foto JPEG.')
  return json({ url: await savePhoto(data) })
})
