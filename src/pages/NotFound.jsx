export default function NotFound({ message }) {
  return (
    <section className="section container catalog-empty">
      <h1>{message}</h1>
      <p>Es posible que se haya retirado del catálogo o que el enlace haya cambiado.</p>
      <a className="button button-dark" href="#productos">Ver categorías de productos <b>→</b></a>
    </section>
  )
}
