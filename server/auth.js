import { Buffer } from 'node:buffer'
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { query, transaction } from './db.js'
import { HttpError, isOnVercel, route } from './http.js'

const derive = promisify(scrypt)
const COOKIE = 'kenamsa_session'
const SESSION_DAYS = 7
const SCRYPT = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }
const MIN_PASSWORD = 10

const hashToken = (token) => createHash('sha256').update(token).digest('hex')
const normalizeEmail = (email) => String(email ?? '').trim().toLowerCase().slice(0, 200)

async function hashPassword(password) {
  const salt = randomBytes(16)
  const key = await derive(password, salt, 64, SCRYPT)
  return `${salt.toString('base64')}:${key.toString('base64')}`
}

async function verifyPassword(password, stored) {
  const [salt, key] = stored.split(':').map((part) => Buffer.from(part, 'base64'))
  return timingSafeEqual(key, await derive(String(password ?? '').slice(0, 200), salt, key.length, SCRYPT))
}

function checkNewPassword(password) {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD || password.length > 200) {
    throw new HttpError(400, `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`)
  }
}

export const findUser = async (email) =>
  (await query('SELECT id, email, password_hash FROM users WHERE email = $1', [normalizeEmail(email)]))[0]

export async function createUser(email, password) {
  checkNewPassword(password)
  await query('INSERT INTO users (email, password_hash) VALUES ($1, $2)', [normalizeEmail(email), await hashPassword(password)])
}

/** Falla si "key" llegó al máximo de intentos en los últimos minutos. */
export async function checkLimit(key, max, minutes) {
  const [{ total }] = await query(
    "SELECT count(*)::int AS total FROM attempts WHERE key = $1 AND created_at > now() - $2 * interval '1 minute'",
    [key, minutes],
  )
  if (total >= max) throw new HttpError(429, 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.')
}

export const addAttempt = (key) =>
  transaction([
    ["DELETE FROM attempts WHERE created_at < now() - interval '1 day'"],
    ['INSERT INTO attempts (key) VALUES ($1)', [key]],
  ])

// Contraseña imposible de acertar: iguala el tiempo de respuesta cuando el correo no existe.
const dummyHash = hashPassword(randomBytes(32).toString('hex'))

export async function login(email, password, ip) {
  const limits = [[`login-ip:${ip}`, 10], [`login-email:${normalizeEmail(email)}`, 30]]
  for (const [key, max] of limits) await checkLimit(key, max, 15)
  const user = await findUser(email)
  const valid = await verifyPassword(password, user?.password_hash ?? (await dummyHash))
  if (!user || !valid) {
    for (const [key] of limits) await addAttempt(key)
    throw new HttpError(401, 'El correo o la contraseña no son correctos.')
  }
  return { user: { email: user.email }, cookie: await createSession(user.id) }
}

const sessionCookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${isOnVercel() ? '; Secure' : ''}`

async function createSession(userId) {
  const token = randomBytes(32).toString('base64url')
  await transaction([
    ['DELETE FROM sessions WHERE expires_at < now()'],
    [
      "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + $3 * interval '1 day')",
      [hashToken(token), userId, SESSION_DAYS],
    ],
  ])
  return sessionCookie(token, SESSION_DAYS * 86400)
}

function readToken(request) {
  const cookies = (request.headers.get('cookie') ?? '').split('; ')
  return cookies.find((part) => part.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1)
}

export async function currentUser(request) {
  const token = readToken(request)
  if (!token) return null
  const [user] = await query(
    `SELECT users.id, users.email, users.password_hash FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE token_hash = $1 AND expires_at > now()`,
    [hashToken(token)],
  )
  return user ?? null
}

export async function logout(request) {
  const token = readToken(request)
  if (token) await query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(token)])
  return sessionCookie('', 0)
}

export async function changePassword(user, current, next) {
  const key = `password:${user.id}`
  await checkLimit(key, 10, 15)
  checkNewPassword(next)
  if (!(await verifyPassword(current, user.password_hash))) {
    await addAttempt(key)
    throw new HttpError(400, 'La contraseña actual no es correcta.')
  }
  // Cierra todas las sesiones abiertas y entrega una nueva a quien hizo el cambio.
  await transaction([
    ['UPDATE users SET password_hash = $1 WHERE id = $2', [await hashPassword(next), user.id]],
    ['DELETE FROM sessions WHERE user_id = $1', [user.id]],
  ])
  return createSession(user.id)
}

/** Ruta que solo responde con una sesión válida. */
export const adminRoute = (action) =>
  route(async (request) => {
    const user = await currentUser(request)
    if (!user) throw new HttpError(401, 'Tu sesión terminó. Inicia sesión en otra pestaña y vuelve a intentarlo aquí.')
    return action(request, user)
  })
