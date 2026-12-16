import { Buffer } from 'node:buffer'
import { adminRoute } from '../../server/auth.js'
import { query } from '../../server/db.js'
import { HttpError, json, readJson, searchParam } from '../../server/http.js'
import { QUOTE_STATUSES } from '../../src/lib/quoteRules.js'

const PAGE = 50
const numberParam = (request, name) => Math.trunc(Number(searchParam(request, name))) || 0

async function downloadFile(id) {
  const [file] = await query("SELECT name, encode(data, 'base64') AS data FROM quote_files WHERE id = $1", [id])
  if (!file) throw new HttpError(404, 'El archivo ya no existe.')
  // Siempre como descarga: son archivos de desconocidos y no deben abrirse dentro del sitio.
  return new Response(Buffer.from(file.data, 'base64'), {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    },
  })
}

export const GET = adminRoute(async (request) => {
  const fileId = numberParam(request, 'file')
  if (fileId) return downloadFile(fileId)
  const rows = await query(
    `SELECT quotes.*, (
       SELECT coalesce(json_agg(json_build_object('id', quote_files.id, 'name', quote_files.name) ORDER BY quote_files.id), '[]')
       FROM quote_files WHERE quote_id = quotes.id) AS files
     FROM quotes WHERE $1::int = 0 OR id < $1::int ORDER BY id DESC LIMIT ${PAGE + 1}`,
    [numberParam(request, 'before')],
  )
  return json({ quotes: rows.slice(0, PAGE), more: rows.length > PAGE })
})

export const PUT = adminRoute(async (request) => {
  const { id, status } = await readJson(request)
  if (!QUOTE_STATUSES.includes(status)) throw new HttpError(400, 'El estado no es válido.')
  const rows = await query('UPDATE quotes SET status = $2 WHERE id = $1 RETURNING id', [Math.trunc(Number(id)) || 0, status])
  if (rows.length === 0) throw new HttpError(404, 'Esta solicitud ya no existe.')
  return json({ ok: true })
})

export const DELETE = adminRoute(async (request) => {
  await query('DELETE FROM quotes WHERE id = $1', [numberParam(request, 'id')])
  return json({ ok: true })
})
