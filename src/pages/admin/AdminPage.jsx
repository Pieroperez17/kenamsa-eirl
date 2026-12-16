import { useEffect, useState } from 'react'
import { getSession, logout } from './adminApi'
import CatalogPanel from './CatalogPanel'
import LoginForm from './LoginForm'
import PasswordForm from './PasswordForm'
import QuotesPanel from './QuotesPanel'
import './admin.css'

const TABS = [['products', 'Productos'], ['categories', 'Categorías'], ['quotes', 'Solicitudes'], ['password', 'Contraseña']]

export default function AdminPage() {
  const [session, setSession] = useState({ loading: true })
  const [tab, setTab] = useState('products')

  useEffect(() => {
    getSession().then(({ user }) => setSession({ user }), (error) => setSession({ error: error.message }))
  }, [])

  if (session.loading) return <div className="catalog-loading" />
  if (!session.user) return <LoginForm error={session.error} onLogin={(user) => setSession({ user })} />

  const leave = async () => {
    try {
      await logout()
      setSession({})
    } catch (error) {
      window.alert(error.message)
    }
  }

  return (
    <section className="container admin">
      <div className="admin-user">
        <span>{session.user.email}</span>
        <button type="button" onClick={leave}>Cerrar sesión</button>
      </div>
      <div className="admin-tabs">
        {TABS.map(([id, label]) => (
          <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'quotes' && <QuotesPanel />}
      {tab === 'password' && <PasswordForm />}
      {(tab === 'products' || tab === 'categories') && <CatalogPanel key={tab} tab={tab} />}
    </section>
  )
}
