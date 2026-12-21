// Datos de la migración 005: fotos y fichas que KENAMSA envió por WhatsApp.
// Un campo solo se cambia si conserva el valor anterior ("from"); lo editado desde el panel se respeta.
import { normalizeProduct } from '../src/lib/catalogModel.js'
import { insertProduct } from './catalog.js'
import { query } from './db.js'

const photo = (name) => `/images/productos/${name}.jpg`
const cover = (name) => `/images/categorias/${name}.jpg`

const CATEGORIES = [
  { id: 'perfiles-metalicos', image: { from: photo('perfil-c'), to: cover('perfiles') } },
  { id: 'coberturas-metalicas', image: { from: photo('cobertura-aluzinc'), to: cover('coberturas') } },
  { id: 'vigas-y-productos-estructurales', image: { from: '', to: cover('vigas') } },
  { id: 'estructuras-y-fabricacion-metalica', image: { from: '', to: cover('estructuras') } },
  {
    id: 'equipamiento-industrial-y-almacenamiento',
    image: { from: '', to: cover('equipamiento') },
    description: {
      from: 'Equipamiento para plantas, talleres, almacenes y operaciones logísticas.',
      to: 'Soluciones metálicas para plantas, talleres, almacenes y operaciones logísticas.',
    },
  },
  {
    id: 'productos-especiales-y-soluciones-a-medida',
    image: { from: '', to: photo('piezas-especiales-1') },
    description: {
      from: 'Piezas y componentes desarrollados a partir de un plano, una muestra o un requerimiento técnico.',
      to: 'Fabricación de piezas metálicas especiales por volumen, a partir de planos, muestras o especificaciones técnicas.',
    },
  },
]

// Medidas en blanco: el cliente final indica lo que necesita y KENAMSA lo evalúa.
const SIZE = [{ label: 'Largo', unit: 'm' }, { label: 'Ancho', unit: 'm' }, { label: 'Altura', unit: 'm' }, { label: 'Capacidad de carga', unit: 'kg' }]
const BATCH = {
  attributes: [{ name: 'Frecuencia del pedido', values: ['Pedido único', 'Pedido recurrente'] }],
  combos: null,
  fields: [{ label: 'Largo', unit: 'mm' }, { label: 'Ancho', unit: 'mm' }, { label: 'Espesor', unit: 'mm' }],
}
const special = (id, code, name, description) => ({
  id, code, name, description, categoryId: 'productos-especiales-y-soluciones-a-medida', drawing: 'pieza', options: BATCH,
  dimensions: 'Según plano o muestra', thickness: 'Según evaluación técnica', material: 'Según requerimiento',
  specs: [{ label: 'Atención', value: 'Pedidos por volumen y producción por lotes' }],
})

const CUT = special('pieza-a-medida', 'KMS-ESP-001', 'Piezas metálicas cortadas a medida', 'Placas, bases de acero y piezas con geometrías especiales, fabricadas mediante corte láser.')

const PRODUCTS = [
  { id: 'viga-h', images: { from: [], to: [photo('viga-h')] } },
  { id: 'coberturas-de-aluzinc', images: { from: [photo('cobertura-aluzinc')], to: [photo('cobertura-aluzinc'), photo('cobertura-aluzinc-azul')] } },
  {
    id: 'estructura-metalica',
    images: { from: [], to: [photo('nave-industrial')] },
    name: { from: 'Estructura metálica', to: 'Estructura de nave industrial' },
  },
  {
    id: 'pieza-a-medida',
    name: { from: 'Componente fabricado a medida', to: CUT.name },
    description: { from: 'Componentes fabricados o coordinados según las especificaciones del cliente.', to: CUT.description },
    dimensions: { from: 'Según plano', to: CUT.dimensions },
    thickness: { from: '', to: CUT.thickness },
    material: { from: '', to: CUT.material },
    specs: { from: [], to: CUT.specs },
    options: { from: { attributes: [], combos: null, fields: [] }, to: BATCH },
  },
  // La reemplaza «Piezas especiales según plano o muestra»; queda oculta, no borrada.
  { id: 'pieza-para-mantenimiento', published: { from: true, to: false } },
]

const equipment = (item) => ({
  categoryId: 'equipamiento-industrial-y-almacenamiento', drawing: 'rack', material: 'Acero',
  dimensions: 'Según requerimiento', thickness: 'Según evaluación técnica', ...item,
})

const NEW_PRODUCTS = [
  {
    id: 'portico-metalico-industrial',
    name: 'Pórtico metálico industrial',
    categoryId: 'estructuras-y-fabricacion-metalica',
    description: 'Pórticos metálicos para naves y ampliaciones industriales, desarrollados según los planos y requerimientos del proyecto.',
    dimensions: 'Según proyecto', drawing: 'estructura', images: [photo('portico-metalico')],
  },
  equipment({
    id: 'racks-de-carga-pesada',
    name: 'Racks de carga pesada',
    description: 'Estructuras metálicas para el almacenamiento organizado de pallets, mercadería y productos de gran volumen o peso.',
    applications: 'Almacenes industriales, centros de distribución, empresas manufactureras y centros logísticos.',
    specs: [{ label: 'Tipo de sistema', value: 'Rack selectivo para almacenamiento de pallets' }, { label: 'Capacidad de carga', value: 'Según evaluación técnica' }],
    images: [photo('rack-carga-pesada')], options: { fields: SIZE },
  }),
  equipment({
    id: 'mini-racks-industriales',
    name: 'Mini racks industriales',
    description: 'Estructuras metálicas para almacenar y organizar productos, herramientas, cajas, materiales y mercadería, con configuraciones adaptables.',
    applications: 'Almacenes, talleres, comercios y espacios industriales.',
    specs: [{ label: 'Capacidad de carga', value: 'Según evaluación técnica' }],
    images: [photo('mini-rack')], options: { fields: SIZE },
  }),
  equipment({
    id: 'parihuela-metalica-tipo-jaula',
    name: 'Parihuela metálica industrial tipo jaula',
    description: 'Solución para el almacenamiento, contención, organización y transporte de materiales, fardos textiles y componentes.',
    applications: 'Almacenamiento y transporte de productos de diferentes sectores.',
    specs: [{ label: 'Capacidad de carga', value: 'Según evaluación técnica' }],
    images: [photo('parihuela-jaula')], options: { fields: SIZE },
  }),
  equipment({
    id: 'parihuela-apilable-fardos-textiles',
    name: 'Parihuela metálica industrial apilable para fardos textiles',
    description: 'Estructura para almacenar, organizar y transportar fardos textiles, rollos de tela y materiales de gran volumen. Se puede apilar para aprovechar el espacio y desmontar cuando no está en uso. La fabricamos según las dimensiones y la capacidad que necesites.',
    finish: 'Pintura industrial',
    applications: 'Industria textil: fardos, rollos de tela y materia prima.\nIndustria manufacturera: componentes y productos semielaborados.\nAlmacenes y logística: mercadería y almacenamiento temporal.',
    specs: [
      { label: 'Estructura', value: 'Metálica reforzada, con base metálica sólida y soportes perimetrales' },
      { label: 'Sistema', value: 'Apilable y desmontable' },
      { label: 'Manipulación', value: 'Mediante montacargas' },
      { label: 'Capacidad de carga', value: 'Según evaluación técnica' },
    ],
    images: [photo('parihuela-fardos-1'), photo('parihuela-fardos-2'), photo('parihuela-fardos-3')],
    options: { fields: [...SIZE, { label: 'Niveles de apilamiento', unit: '' }] },
  }),
  equipment({
    id: 'carro-jaula-metalico-con-ruedas',
    name: 'Carro jaula metálico industrial con ruedas',
    description: 'Carro de transporte tipo roll container para almacenar, organizar y trasladar mercadería. Tiene estructura tubular, paneles laterales de malla, base metálica y puertas abatibles para facilitar la carga y descarga.',
    finish: 'Galvanizado o pintura industrial',
    applications: 'Almacenes y logística, supermercados y retail, industria manufacturera, lavanderías industriales y sector textil, hospitales y centros de salud.',
    specs: [
      { label: 'Estructura', value: 'Tubular metálica con paneles de malla' },
      { label: 'Puertas', value: 'Abatibles' },
      { label: 'Ruedas', value: 'Giratorias o fijas' },
      { label: 'Capacidad de carga', value: 'Según evaluación técnica' },
    ],
    images: [photo('carro-jaula')],
    options: {
      attributes: [{ name: 'Freno en las ruedas', values: ['Con freno', 'Sin freno'] }, { name: 'Acabado', values: ['Galvanizado', 'Pintura industrial'] }],
      combos: null,
      fields: SIZE,
    },
  }),
  special('componentes-metalicos-plegados', 'KMS-ESP-002', 'Componentes metálicos plegados', 'Soportes plegados, escuadras, piezas con dobleces especiales y plancha conformada.'),
  special('soportes-y-escuadras-industriales', 'KMS-ESP-003', 'Soportes y escuadras industriales', 'Elementos de fijación, refuerzo y sujeción, y bases de montaje.'),
  special('placas-y-bases-perforadas', 'KMS-ESP-004', 'Placas y bases metálicas perforadas', 'Placas de anclaje, montaje y fijación con perforaciones especiales.'),
  special('componentes-metalicos-soldados', 'KMS-ESP-005', 'Componentes metálicos soldados', 'Conjuntos soldados, soportes estructurales y ensamblados según plano.'),
  special('piezas-especiales-segun-plano', 'KMS-ESP-006', 'Piezas especiales según plano o muestra', 'Piezas personalizadas o de reemplazo, diseños especiales y fabricación repetitiva.'),
  // Sin texto del cliente todavía: quedan como borradores ocultos en el panel.
  {
    id: 'canaleta-metalica', name: 'Canaleta metálica', categoryId: 'coberturas-metalicas', published: false,
    description: 'Canaleta metálica para coberturas.', drawing: 'perfil-u', images: [photo('canaleta-roja'), photo('canaleta-azul')],
  },
  {
    id: 'soporte-para-canaleta', name: 'Soporte para canaleta', categoryId: 'coberturas-metalicas', published: false,
    description: 'Soporte metálico para canaleta.', drawing: 'perfil-u', images: [photo('soporte-canaleta')],
  },
]

const JSON_COLUMNS = new Set(['images', 'specs', 'options'])

function updates(table, items, currentById) {
  return items.flatMap(({ id, ...changes }) => {
    const current = currentById.get(id)
    if (!current) return []
    const valid = Object.entries(changes).filter(([key, { from }]) => JSON.stringify(current[key]) === JSON.stringify(from))
    if (valid.length === 0) return []
    const sets = valid.map(([key], i) => `${key} = $${i + 2}${JSON_COLUMNS.has(key) ? '::jsonb' : ''}`)
    const values = valid.map(([key, { to }]) => (JSON_COLUMNS.has(key) ? JSON.stringify(to) : to))
    return [[`UPDATE ${table} SET ${sets.join(', ')} WHERE id = $1`, [id, ...values]]]
  })
}

export async function photoUpdates() {
  const categories = new Map((await query('SELECT * FROM categories')).map((row) => [row.id, row]))
  const products = new Map((await query('SELECT * FROM products')).map((row) => [row.id, normalizeProduct(row)]))
  const codes = new Set([...products.values()].map((item) => item.code.toLowerCase()))
  return [
    ...updates('categories', CATEGORIES, categories),
    ...updates('products', PRODUCTS, products),
    ...NEW_PRODUCTS
      .filter((item) => !products.has(item.id) && categories.has(item.categoryId))
      .map((item) => insertProduct(normalizeProduct({ ...item, code: codes.has(item.code?.toLowerCase()) ? '' : item.code }))),
  ]
}
