// Datos de la migración 016: productos de estructuras enviados por KENAMSA, con el formulario de proyecto.
import { normalizeProduct } from '../src/lib/catalogModel.js'
import { insertProduct } from './catalog.js'
import { query } from './db.js'

const structure = (id, name, description, types) => ({
  id, name, description, categoryId: 'estructuras-y-fabricacion-metalica', drawing: 'estructura',
  images: [`/images/productos/${id}.jpg`],
  options: {
    project: {
      types: [...types, 'Otro'],
      service: [
        'Diseño y fabricación según requerimientos del proyecto.',
        'Material: acero estructural según especificaciones aprobadas.',
        'Dimensiones personalizadas.',
        'Montaje, según alcance contratado.',
      ],
    },
  },
})

const PRODUCTS = [
  structure('mezzanines-metalicos', 'Mezzanines metálicos', 'Plataformas y entrepisos industriales.', ['Mezzanine', 'Plataforma industrial', 'Entrepiso industrial']),
  structure('soportes-industriales', 'Soportes industriales', 'Soportes para equipos, tuberías e instalaciones.', ['Soporte para equipos', 'Soporte para tuberías', 'Soporte para instalaciones']),
  structure('plataformas-de-acceso', 'Plataformas de acceso', 'Pasarelas y estructuras de mantenimiento.', ['Plataforma de acceso', 'Pasarela', 'Estructura de mantenimiento']),
  structure('estructuras-de-cobertura', 'Estructuras de cobertura', 'Marquesinas y coberturas especiales.', ['Marquesina', 'Cobertura especial']),
]

export async function newStructures() {
  const existing = new Set((await query('SELECT id FROM products')).map((row) => row.id))
  return PRODUCTS.filter((item) => !existing.has(item.id)).map((item) => insertProduct(normalizeProduct(item)))
}
