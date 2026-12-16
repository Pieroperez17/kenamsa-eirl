import { useRef, useState } from 'react'

const EXTENSIONS = ['.pdf', '.xlsx', '.xls', '.jpg', '.jpeg', '.png', '.dwg']
const MAX_MB = 20

const sameFile = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
const formatSize = (bytes) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`)

export default function FileDrop({ name, label }) {
  const input = useRef(null)
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const [errors, setErrors] = useState([])

  // El <input> conserva la lista final, así el formulario envía los archivos como un campo normal.
  const update = (next) => {
    const transfer = new DataTransfer()
    next.forEach((file) => transfer.items.add(file))
    input.current.files = transfer.files
    setFiles(next)
  }

  const add = (incoming) => {
    const next = [...files]
    const problems = []
    for (const file of incoming) {
      if (!EXTENSIONS.some((extension) => file.name.toLowerCase().endsWith(extension))) problems.push(`"${file.name}" no tiene un formato permitido.`)
      else if (file.size > MAX_MB * 1024 * 1024) problems.push(`"${file.name}" supera los ${MAX_MB} MB.`)
      else if (!next.some((current) => sameFile(current, file))) next.push(file)
    }
    setErrors(problems)
    update(next)
  }

  const drop = (event) => {
    event.preventDefault()
    setDragging(false)
    add([...event.dataTransfer.files])
  }

  return (
    <div className="file-drop">
      <span className="field-label">{label}</span>
      <label
        className={dragging ? 'drop-zone dragging' : 'drop-zone'}
        onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false) }}
        onDrop={drop}
      >
        <input ref={input} name={name} type="file" multiple accept={EXTENSIONS.join(',')} aria-label={label} onChange={(event) => add([...event.target.files])} />
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0L7 9m5-5 5 5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></svg>
        <strong>{dragging ? 'Suelta los archivos aquí' : <>Arrastra tus archivos o <u>selecciónalos</u></>}</strong>
        <span>PDF, Excel, JPG, PNG o DWG. Hasta {MAX_MB} MB cada uno.</span>
      </label>
      {errors.length > 0 && <div className="drop-errors" role="alert">{errors.map((error, index) => <p key={index}>{error}</p>)}</div>}
      {files.length > 0 && (
        <ul className="drop-files">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${file.lastModified}`}>
              <b>{file.name.split('.').pop()}</b>
              <span>{file.name}</span>
              <small>{formatSize(file.size)}</small>
              <button type="button" aria-label={`Quitar ${file.name}`} onClick={() => { setErrors([]); update(files.filter((_, i) => i !== index)) }}>×</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
