// Acceso a la base de datos: Neon en Vercel; en desarrollo, la base local que crea server/dev.js.
import process from 'node:process'
import { neon } from '@neondatabase/serverless'
import { HttpError } from './http.js'

let client

function getClient() {
  if (client) return client
  if (globalThis.kenamsaDevDb) {
    client = globalThis.kenamsaDevDb
  } else if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL)
    client = {
      query: (text, params) => sql.query(text, params),
      transaction: (statements) => sql.transaction(statements.map(([text, params]) => sql.query(text, params))),
    }
  } else {
    throw new HttpError(503, 'La base de datos no está configurada.')
  }
  return client
}

/** Ejecuta una consulta y devuelve las filas. */
export const query = async (text, params = []) => getClient().query(text, params)

/** Ejecuta varias sentencias [texto, parámetros]: se aplican todas o ninguna. */
export const transaction = async (statements) =>
  getClient().transaction(statements.map(([text, params = []]) => [text, params]))
