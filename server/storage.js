// Fotos del catálogo: Vercel Blob en producción; en desarrollo, la carpeta local de server/dev.js.
import { randomUUID } from 'node:crypto'
import { del, put } from '@vercel/blob'

export async function savePhoto(data) {
  const name = `catalogo/${randomUUID()}.jpg`
  if (globalThis.kenamsaDevStorage) return globalThis.kenamsaDevStorage.save(name, data)
  const { url } = await put(name, data, { access: 'public', contentType: 'image/jpeg', cacheControlMaxAge: 31536000 })
  return url
}

export async function removePhotos(urls) {
  if (globalThis.kenamsaDevStorage) return globalThis.kenamsaDevStorage.remove(urls)
  const own = urls.filter((url) => URL.canParse(url) && new URL(url).hostname.endsWith('.blob.vercel-storage.com'))
  if (own.length > 0) await del(own)
}
