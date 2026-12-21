import { useState } from 'react'
import FileDrop from './FileDrop'
import { CONTACT } from '../lib/contact'
import { withArticle } from '../lib/productOptions'

const PLANS = ['Sí, tengo planos', 'Tengo fotografías o referencias', 'No tengo planos, necesito asesoramiento']
const MEASURES = [['width', 'Ancho', 'Ej. 20'], ['length', 'Largo', 'Ej. 50'], ['height', 'Altura', 'Ej. 8']]
const EMPTY = { type: '', area: '', width: '', length: '', height: '', plans: '', details: '' }

const sentence = (text) => `${text.trim().replace(/\.$/, '')}.`

// Ficha de proyectos a medida (naves, pórticos…). Nada es obligatorio: se puede consultar sin planos ni medidas.
export default function ProjectForm({ project, name, code, onQuote }) {
  const [data, setData] = useState(EMPTY)
  const [files, setFiles] = useState([])
  const field = (key) => ({ value: data[key], onChange: (event) => setData({ ...data, [key]: event.target.value }) })
  const numeric = { type: 'number', inputMode: 'decimal', min: '0', step: 'any' }

  const area = Number(data.area) > 0 ? `${data.area} m²` : ''
  const measures = MEASURES.filter(([key]) => Number(data[key]) > 0).map(([key, label]) => `${label} ${data[key]} m`).join(' · ')
  const details = data.details.trim()
  const requirement = [['Tipo de proyecto', data.type], ['Área aproximada', area], ['Dimensiones', measures], ['Planos', data.plans]]
  const summary = [
    ['Producto', name], ['Código', code], ...requirement, ['Descripción', details],
    ['Archivos', files.map((file) => file.name).join(', ')],
  ]

  const message = [
    `Hola, quisiera cotizar un proyecto: ${withArticle(name)}${code ? ` (código ${code})` : ''}.`,
    data.type && `Tipo de proyecto: ${sentence(data.type)}`,
    area && `Área aproximada: ${area}.`,
    measures && `Dimensiones aproximadas: ${measures}.`,
    data.plans && `¿Cuento con planos? ${sentence(data.plans)}`,
    details && `Descripción: ${sentence(details.slice(0, 1200))}`,
    files.length > 0 && 'Enviaré mis archivos por este chat.',
    'Quisiera que evalúen mi requerimiento y me preparen una propuesta.',
  ].filter(Boolean).join('\n')

  const submit = (event) => {
    event.preventDefault()
    onQuote({
      configuration: requirement.filter(([, value]) => value).map((line) => line.join(': ')).join('\n').slice(0, 1500),
      details, files, project: true,
    })
  }

  return (
    <form className="project-form" onSubmit={submit} noValidate onDragOver={(event) => event.preventDefault()} onDrop={(event) => event.preventDefault()}>
      <h2>Cuéntanos sobre tu proyecto</h2>
      <p>Cada proyecto tiene necesidades diferentes. Cuéntanos qué necesitas y nuestro equipo evaluará tu requerimiento para preparar una propuesta.</p>

      <div className="project-fields">
        {project.types.length > 0 && (
          <label className="quote-field">Tipo de proyecto
            <select {...field('type')}>
              <option value="">Selecciona el tipo de proyecto</option>
              {project.types.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
        )}
        <label className="quote-field">Área aproximada del proyecto (m²)<input {...numeric} {...field('area')} placeholder="Ej. 1000" /></label>
        <fieldset>
          <legend>Dimensiones aproximadas (opcional)</legend>
          {MEASURES.map(([key, label, placeholder]) => (
            <label className="quote-field" key={key}>{label} (m)<input {...numeric} {...field(key)} placeholder={placeholder} /></label>
          ))}
        </fieldset>
        <label className="quote-field">¿Cuentas con planos?
          <select {...field('plans')}>
            <option value="">Selecciona una opción</option>
            {PLANS.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label className="quote-field">Descripción del proyecto
          <textarea {...field('details')} rows="5" maxLength="3000" placeholder="Cuéntanos qué necesitas, dónde se desarrollará el proyecto y qué características buscas. Si aún no tienes medidas, también podemos ayudarte." />
        </label>
        <FileDrop label="Adjuntar planos, imágenes o documentos" onChange={setFiles} />
      </div>

      <div className="option-summary">
        <h3>Resumen de tu solicitud</h3>
        <dl>
          {summary.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <small>Los datos del proyecto se usarán para evaluar y preparar tu cotización.</small>
      </div>

      <div className="option-actions">
        <button className="button button-primary" type="submit">Solicitar cotización <b>→</b></button>
        <a className="button button-whatsapp" href={`${CONTACT.whatsappUrl}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">Consultar por WhatsApp</a>
      </div>
      {files.length > 0 && <p className="project-note">Si consultas por WhatsApp, adjunta tus archivos en el chat: desde la web no se pueden enviar solos.</p>}
    </form>
  )
}
