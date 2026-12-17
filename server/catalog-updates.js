// Datos que envió KENAMSA para la migración 004: fotos, variantes de planchas y coberturas, y perfil Omega.
// Solo cambia lo indicado; si una foto ya fue reemplazada desde el panel, se respeta.
import { normalizeProduct } from '../src/lib/catalogModel.js'
import { insertProduct } from './catalog.js'
import { query } from './db.js'

const photo = (name) => `/images/productos/${name}.jpg`

const GALVANIZADO = 'Acero galvanizado'
const LAC = 'Acero LAC (laminado en caliente)'
const LAC_THICKNESS = ['2.5 mm', '3.0 mm', '4.0 mm', '4.5 mm', '6.0 mm', '8.0 mm']

const UPDATES = [
  { id: 'perfil-metalico-c', images: [photo('perfil-c')] },
  { id: 'perfil-metalico-u', images: [photo('perfil-u')] },
  { id: 'perfil-metalico-z', images: [photo('perfil-z')] },
  { id: 'perfil-especial-bajo-plano', images: [photo('perfil-personalizado')] },
  {
    id: 'plancha-galvanizada',
    images: [photo('plancha-galvanizada')],
    fields: {
      material: GALVANIZADO,
      thickness: '2.0 mm y 2.2 mm',
      dimensions: '1500 × 6000 mm y 1200 × 2400 mm',
      options: {
        attributes: [
          { name: 'Tipo de material', values: [GALVANIZADO] },
          { name: 'Espesor', values: ['2.0 mm', '2.2 mm'] },
          { name: 'Medidas', values: ['1500 × 6000 mm', '1200 × 2400 mm'] },
        ],
        combos: [[GALVANIZADO, '2.0 mm', '1500 × 6000 mm'], [GALVANIZADO, '2.2 mm', '1200 × 2400 mm']],
        fields: [],
      },
    },
  },
  {
    id: 'plancha-lac-astm-a36',
    images: [photo('plancha-lac')],
    fields: {
      name: 'Planchas LAC – Acero laminado en caliente',
      material: LAC,
      thickness: '2.0 mm a 8.0 mm, según la medida',
      dimensions: '1200 × 6000 mm y 1500 × 6000 mm',
      options: {
        attributes: [
          { name: 'Material', values: [LAC] },
          { name: 'Medida', values: ['1200 × 6000 mm', '1500 × 6000 mm'] },
          { name: 'Espesor', values: ['2.0 mm', ...LAC_THICKNESS] },
        ],
        combos: [[LAC, '1200 × 6000 mm', '2.0 mm'], ...LAC_THICKNESS.map((thickness) => [LAC, '1500 × 6000 mm', thickness])],
        fields: [],
      },
    },
  },
  // Las coberturas pasan a ser un solo producto con variantes; las fichas anteriores se ocultan, no se borran.
  ...['cobertura-aluzinc-tr3', 'cobertura-aluzinc-tr4', 'cobertura-aluzinc-tr5'].map((id) => ({ id, fields: { published: false, featured: false } })),
]

const NEW_PRODUCTS = [
  {
    after: 'perfil-metalico-z',
    product: {
      id: 'perfil-metalico-omega',
      code: 'KMS-PER-005',
      name: 'Perfil metálico Omega',
      categoryId: 'perfiles-metalicos',
      description: 'Perfil de sección omega para coberturas, cerramientos y estructuras livianas.',
      drawing: 'perfil-u',
      images: [photo('perfil-omega')],
    },
  },
  {
    product: {
      id: 'coberturas-de-aluzinc',
      code: 'KMS-COB-004',
      name: 'Coberturas de Aluzinc',
      categoryId: 'coberturas-metalicas',
      description: 'Coberturas de Aluzinc cortadas a la longitud que necesitas a partir de bobinas. Elige el modelo, el espesor y el color, e indica la longitud y la cantidad.',
      material: 'Aluzinc',
      thickness: '0.30 mm y 0.40 mm',
      dimensions: 'Longitud según requerimiento',
      finish: 'Rojo / Blanco o Azul / Blanco (cara superior de color y cara inferior blanca)',
      drawing: 'cobertura-4',
      images: [photo('cobertura-aluzinc')],
      featured: true,
      options: {
        attributes: [
          { name: 'Modelo o perfil', values: ['TR4', 'TR3', 'Acanalado', 'Ondulado'] },
          { name: 'Espesor', values: ['0.30 mm', '0.40 mm'] },
          { name: 'Color', values: ['Rojo / Blanco', 'Azul / Blanco'] },
        ],
        combos: null,
        fields: [{ label: 'Longitud requerida', unit: 'm' }],
      },
    },
  },
]

const CATEGORY_PHOTOS = {
  'perfiles-metalicos': photo('perfil-c'),
  'planchas-y-laminas-metalicas': photo('plancha-galvanizada'),
  'coberturas-metalicas': photo('cobertura-aluzinc'),
}

const COLUMNS = { name: 'name', material: 'material', thickness: 'thickness', dimensions: 'dimensions', published: 'published', featured: 'featured' }

function updateStatement({ id, images, fields = {} }) {
  const sets = []
  const values = [id]
  const add = (sql, value) => {
    values.push(value)
    sets.push(sql.replace('?', `$${values.length}`))
  }
  for (const [key, value] of Object.entries(fields)) {
    if (key === 'options') add('options = ?::jsonb', JSON.stringify(value))
    else add(`${COLUMNS[key]} = ?`, value)
  }
  if (images) add("images = CASE WHEN images = '[]'::jsonb THEN ?::jsonb ELSE images END", JSON.stringify(images))
  return [`UPDATE products SET ${sets.join(', ')}, updated_at = now() WHERE id = $1`, values]
}

export async function PRODUCT_UPDATES() {
  const rows = await query('SELECT id, code FROM products')
  const ids = new Set(rows.map((row) => row.id))
  const codes = new Set(rows.map((row) => row.code.toLowerCase()))
  const categories = new Set((await query('SELECT id FROM categories')).map((row) => row.id))

  const inserts = NEW_PRODUCTS
    .filter(({ product }) => !ids.has(product.id) && categories.has(product.categoryId))
    .flatMap(({ after, product }) => {
      const item = normalizeProduct({ ...product, code: codes.has(product.code.toLowerCase()) ? '' : product.code })
      // Se inserta al final; los productos que iban después en la categoría pasan detrás del nuevo.
      const moveBehind = after
        ? [['UPDATE products SET position = position + 1000 WHERE category_id = $1 AND position > (SELECT position FROM products WHERE id = $2) AND id <> $3',
          [item.categoryId, after, item.id]]]
        : []
      return [insertProduct(item), ...moveBehind]
    })

  return [
    ...UPDATES.filter((update) => ids.has(update.id)).map(updateStatement),
    ...inserts,
    ...Object.entries(CATEGORY_PHOTOS).map(([id, image]) => ["UPDATE categories SET image = $2 WHERE id = $1 AND image = ''", [id, image]]),
  ]
}
