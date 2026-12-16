import { adminRoute, changePassword, currentUser, login, logout } from '../server/auth.js'
import { clientIp, json, readJson, route } from '../server/http.js'

export const GET = route(async (request) => {
  const user = await currentUser(request)
  return json({ user: user && { email: user.email } })
})

export const POST = route(async (request) => {
  const { email, password } = await readJson(request)
  const { user, cookie } = await login(email, password, clientIp(request))
  return json({ user }, { headers: { 'Set-Cookie': cookie } })
})

/** Cambia la contraseña de quien tiene la sesión abierta. */
export const PUT = adminRoute(async (request, user) => {
  const { current, next } = await readJson(request)
  return json({ ok: true }, { headers: { 'Set-Cookie': await changePassword(user, current, next) } })
})

export const DELETE = route(async (request) => json({ ok: true }, { headers: { 'Set-Cookie': await logout(request) } }))
