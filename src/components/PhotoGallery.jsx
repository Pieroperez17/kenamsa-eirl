import { useRef, useState } from 'react'

// Foto principal con miniaturas; al pulsarla se ve completa y en grande.
// "choice" es lo elegido en la ficha, por ejemplo un color: { value, src }. Sin src, avisa que su foto está pendiente.
export default function PhotoGallery({ images, alt, choice }) {
  const [selected, setSelected] = useState(0)
  const [seen, setSeen] = useState(choice)
  const [pending, setPending] = useState('')
  if (choice !== seen) {
    setSeen(choice)
    setSelected(Math.max(0, images.indexOf(choice?.src)))
    setPending(choice && !choice.src ? choice.value : '')
  }
  const dialog = useRef(null)
  const index = selected < images.length ? selected : 0
  const image = images[index]
  return (
    <div>
      {pending ? (
        <div className="product-photo photo-pending" role="status"><p>{pending}: foto próximamente</p></div>
      ) : <button type="button" className="product-photo product-zoom" aria-label={`Ampliar foto de ${alt}`} onClick={() => dialog.current.showModal()}>
        <img src={image} alt={alt} />
      </button>}
      {images.length > 1 && (
        <div className="product-thumbs">
          {images.map((src, i) => (
            <button type="button" key={src} aria-label={`Ver foto ${i + 1}`} aria-pressed={!pending && i === index} onClick={() => { setSelected(i); setPending('') }}><img src={src} alt="" /></button>
          ))}
        </div>
      )}
      <dialog className="photo-dialog" ref={dialog} aria-label={`Foto de ${alt}`} onClick={() => dialog.current.close()}>
        <button type="button" aria-label="Cerrar">×</button>
        <img src={image} alt={alt} loading="lazy" />
      </dialog>
    </div>
  )
}
