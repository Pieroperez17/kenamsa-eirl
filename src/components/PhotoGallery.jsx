import { useRef, useState } from 'react'

// Foto principal con miniaturas; al pulsarla se ve completa y en grande.
export default function PhotoGallery({ images, alt }) {
  const [selected, setSelected] = useState(0)
  const dialog = useRef(null)
  const index = selected < images.length ? selected : 0
  const image = images[index]
  return (
    <div>
      <button type="button" className="product-photo product-zoom" aria-label={`Ampliar foto de ${alt}`} onClick={() => dialog.current.showModal()}>
        <img src={image} alt={alt} />
      </button>
      {images.length > 1 && (
        <div className="product-thumbs">
          {images.map((src, i) => (
            <button type="button" key={src} aria-label={`Ver foto ${i + 1}`} aria-pressed={i === index} onClick={() => setSelected(i)}><img src={src} alt="" /></button>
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
