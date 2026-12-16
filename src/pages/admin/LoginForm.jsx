import { useState } from 'react'
import { login } from './adminApi'

export default function LoginForm({ error: initialError = '', onLogin }) {
  const [error, setError] = useState(initialError)
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      onLogin((await login(form.get('email'), form.get('password'))).user)
    } catch (problem) {
      setError(problem.message)
      setBusy(false)
    }
  }

  return (
    <section className="container admin">
      <form className="admin-login" onSubmit={submit}>
        <h1>Administración</h1>
        <label>Correo<input name="email" type="email" required autoComplete="username" /></label>
        <label>Contraseña<input name="password" type="password" required autoComplete="current-password" /></label>
        {error && <p className="admin-notice error" role="alert">{error}</p>}
        <button className="button button-dark" type="submit" disabled={busy}>{busy ? 'Ingresando…' : 'Iniciar sesión'}</button>
      </form>
    </section>
  )
}
