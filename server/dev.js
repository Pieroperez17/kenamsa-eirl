// Permite usar la API con "npm run dev", sin claves: base Postgres y fotos dentro de .datos.local/.
// Nunca toca los datos de producción. Para empezar de cero, borra esa carpeta con el servidor apagado.
import { Buffer } from 'node:buffer'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'

// Solo existe en la base local de cada computadora.
const DEV_ADMIN = { email: 'admin@kenamsa.test', password: 'kenamsa-local' }

async function startLocalServices(server) {
  const { PGlite } = await import('@electric-sql/pglite')
  const folder = join(server.config.root, '.datos.local')
  const photos = join(folder, 'fotos')
  await mkdir(photos, { recursive: true })
  const db = await PGlite.create(join(folder, 'base'))

  globalThis.kenamsaDevDb = {
    query: async (text, params) => (await db.query(text, params)).rows,
    transaction: (statements) =>
      db.transaction(async (tx) => {
        const results = []
        for (const [text, params] of statements) results.push((await tx.query(text, params)).rows)
        return results
      }),
  }
  globalThis.kenamsaDevStorage = {
    save: async (name, data) => {
      await writeFile(join(photos, basename(name)), data)
      return `/fotos-locales/${basename(name)}`
    },
    remove: async (urls) => {
      const own = urls.filter((url) => url.startsWith('/fotos-locales/'))
      for (const url of own) await rm(join(photos, basename(url)), { force: true })
    },
  }
  server.httpServer?.once('close', () => db.close())

  const { migrate } = await server.ssrLoadModule('/server/migrations.js')
  const { createUser, findUser } = await server.ssrLoadModule('/server/auth.js')
  await migrate()
  if (!(await findUser(DEV_ADMIN.email))) await createUser(DEV_ADMIN.email, DEV_ADMIN.password)
  return photos
}

async function toRequest(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const body = ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks)
  return new Request(`http://${req.headers.host}${req.originalUrl}`, { method: req.method, headers: req.headers, body })
}

export function localApi() {
  return {
    name: 'kenamsa-local-api',
    apply: 'serve',
    configureServer(server) {
      let starting
      const start = () => (starting ??= startLocalServices(server))
      server.middlewares.use(async (req, res, next) => {
        // En Vercel, /sitemap.xml se reescribe a /api/sitemap (vercel.json); aquí se imita.
        const url = new URL(req.originalUrl, 'http://local')
        const pathname = url.pathname === '/sitemap.xml' ? '/api/sitemap' : url.pathname
        try {
          if (pathname.startsWith('/fotos-locales/')) {
            const photo = await readFile(join(await start(), basename(pathname)))
            res.setHeader('Content-Type', 'image/jpeg')
            return res.end(photo)
          }
          if (!/^\/api\/[a-z/]+$/.test(pathname)) return next()
          await start()
          const handler = (await server.ssrLoadModule(`${pathname}.js`))[req.method]
          const response = handler ? await handler(await toRequest(req)) : new Response(null, { status: 405 })
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (error) {
          next(error)
        }
      })
    },
  }
}
