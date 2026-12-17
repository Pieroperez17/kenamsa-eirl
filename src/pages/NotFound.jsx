export default function NotFound({ message, detail = 'Es posible que se haya retirado o que el enlace haya cambiado.' }) {
  return (
    <section className="section container catalog-empty">
      <h1>{message}</h1>
      <p>{detail}</p>
      <a className="button button-primary" href="/productos">Ver categorías de productos <b>→</b></a>
    </section>
  )
}
