// Se ejecuta antes de cada compilación en Vercel (ver buildCommand en vercel.json).
import process from 'node:process'
import { createUser, findUser } from './auth.js'
import { migrate } from './migrations.js'

if (process.env.VERCEL_ENV !== 'production') {
  console.log('Base de datos: sin cambios (solo se actualiza en producción).')
} else {
  const applied = await migrate()
  console.log(`Base de datos: ${applied.length ? `se aplicó ${applied.join(', ')}` : 'al día'}.`)

  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env
  if (!email || !password) {
    console.log('Administrador: faltan ADMIN_EMAIL o ADMIN_PASSWORD; no se crea ninguno.')
  } else if (await findUser(email)) {
    console.log('Administrador: ya existe; no se modifica su contraseña.')
  } else {
    await createUser(email, password)
    console.log('Administrador: creado.')
  }
}
