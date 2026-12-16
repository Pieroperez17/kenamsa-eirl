import { useState } from 'react'
import { changePassword } from './adminApi'

export default function PasswordForm() {
  const [notice, setNotice] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    const element = event.currentTarget
    const form = new FormData(element)
    if (form.get('next') !== form.get('repeat')) return setNotice({ error: true, text: 'Las contraseñas nuevas no coinciden.' })
    setBusy(true)
    try {
      await changePassword(form.get('current'), form.get('next'))
      element.reset()
      setNotice({ text: 'Contraseña actualizada. Se cerraron las demás sesiones.' })
    } catch (error) {
      setNotice({ error: true, text: error.message })
    }
    setBusy(false)
  }

  return (
    <form className="admin-login" onSubmit={submit}>
      <h1>Cambiar contraseña</h1>
      <label>Contraseña actual<input name="current" type="password" required autoComplete="current-password" /></label>
      <label>Contraseña nueva<input name="next" type="password" required minLength="10" autoComplete="new-password" /></label>
      <label>Repite la contraseña nueva<input name="repeat" type="password" required minLength="10" autoComplete="new-password" /></label>
      <p className="admin-hint">Usa al menos 10 caracteres.</p>
      {notice && <p className={notice.error ? 'admin-notice error' : 'admin-notice'} role="status">{notice.text}</p>}
      <button className="button button-dark" type="submit" disabled={busy}>Cambiar contraseña</button>
    </form>
  )
}
