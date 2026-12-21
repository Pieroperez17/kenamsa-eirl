// Datos de la migración 010: categoría «Coberturas metálicas y accesorios», colores y canaletas de desfogue.
import { normalizeProduct } from '../src/lib/catalogModel.js'
import { insertProduct } from './catalog.js'
import { query } from './db.js'

const photo = (name) => `/images/productos/${name}.jpg`
const COVER_PHOTOS = { Rojo: photo('cobertura-aluzinc'), Azul: photo('cobertura-aluzinc-azul'), Blanco: photo('cobertura-aluzinc-blanco') }
// Sin entrada para el blanco: la ficha avisa que su foto está pendiente.
const GUTTER_PHOTOS = { Rojo: photo('canaleta-roja'), Azul: photo('canaleta-azul') }
const COLORS = ['Rojo', 'Azul', 'Blanco']
const RENAMED = { 'Rojo / Blanco': 'Rojo', 'Azul / Blanco': 'Azul' }

const GUTTER = {
  id: 'canaleta-metalica',
  name: 'Canaletas de desfogue de Aluzinc',
  categoryId: 'coberturas-metalicas',
  description: 'Canaletas de desfogue de Aluzinc prepintado, fabricadas con las dimensiones y la longitud que necesitas. Elige el color y el espesor, e indica las medidas y la cantidad.',
  material: 'Aluzinc prepintado',
  drawing: 'perfil-u',
  images: Object.values(GUTTER_PHOTOS),
  options: {
    attributes: [
      { name: 'Material', values: ['Aluzinc prepintado'] },
      { name: 'Color', values: COLORS, photos: GUTTER_PHOTOS },
      { name: 'Espesor', values: ['0.30 mm', '0.40 mm'] },
    ],
    combos: null,
    fields: [
      { label: 'Ancho de la base', unit: 'mm', required: true },
      { label: 'Altura de los laterales', unit: 'mm', required: true },
      { label: 'Ancho de las pestañas o alas superiores', unit: 'mm', required: true },
      { label: 'Longitud', unit: 'm', required: true },
    ],
  },
}

// Los colores se renombran también en las combinaciones y el stock que se hayan cargado desde el panel.
function withColors(options) {
  const rename = (combo) => combo.map((value) => RENAMED[value] ?? value)
  return {
    ...options,
    attributes: options.attributes.map((attribute) => (attribute.name === 'Color'
      ? { ...attribute, values: [...new Set([...attribute.values.map((value) => RENAMED[value] ?? value), ...COLORS])], photos: COVER_PHOTOS }
      : attribute)),
    combos: options.combos?.map(rename) ?? null,
    ...(options.stock && { stock: options.stock.map((item) => ({ ...item, combo: rename(item.combo) })) }),
  }
}

export async function coverUpdates() {
  const rows = await query("SELECT * FROM products WHERE id IN ('coberturas-de-aluzinc', 'canaleta-metalica')")
  const cover = rows.find((row) => row.id === 'coberturas-de-aluzinc')
  const gutter = normalizeProduct(GUTTER)
  const statements = [[
    "UPDATE categories SET name = $1, description = $2 WHERE id = 'coberturas-metalicas'",
    ['Coberturas metálicas y accesorios', 'Coberturas de Aluzinc en perfiles TR4, TR3, acanalados y ondulados, además de canaletas de desfogue y accesorios metálicos para sistemas de techado.'],
  ]]
  if (cover) {
    const before = normalizeProduct(cover)
    const { options, images } = normalizeProduct({ ...before, images: [...new Set([...before.images, ...Object.values(COVER_PHOTOS)])], options: withColors(before.options) })
    statements.push([
      `UPDATE products SET options = $1::jsonb, images = $2::jsonb, updated_at = now(),
         finish = CASE WHEN finish LIKE 'Rojo / Blanco o Azul / Blanco%' THEN 'Rojo, azul o blanco' ELSE finish END
       WHERE id = 'coberturas-de-aluzinc'`,
      [JSON.stringify(options), JSON.stringify(images)],
    ])
  }
  // La canaleta ya existía como borrador oculto.
  if (rows.some((row) => row.id === GUTTER.id)) {
    statements.push([
      `UPDATE products SET name = $1, description = $2, material = $3, options = $4::jsonb, images = $5::jsonb,
         category_id = 'coberturas-metalicas', published = true, updated_at = now() WHERE id = 'canaleta-metalica'`,
      [gutter.name, gutter.description, gutter.material, JSON.stringify(gutter.options), JSON.stringify(gutter.images)],
    ])
  } else {
    statements.push(insertProduct(gutter))
  }
  return statements
}

/** Migración 012: foto de la canaleta blanca, si nadie le asignó otra desde el panel. */
export async function whiteGutterPhoto() {
  const [row] = await query("SELECT * FROM products WHERE id = 'canaleta-metalica'")
  if (!row) return []
  const before = normalizeProduct(row)
  const white = photo('canaleta-blanca')
  const { options, images } = normalizeProduct({
    ...before,
    images: [...new Set([...before.images, white])],
    options: {
      ...before.options,
      attributes: before.options.attributes.map((attribute) => (attribute.name === 'Color'
        ? { ...attribute, photos: { Blanco: white, ...attribute.photos } }
        : attribute)),
    },
  })
  return [[
    "UPDATE products SET options = $1::jsonb, images = $2::jsonb, updated_at = now() WHERE id = 'canaleta-metalica'",
    [JSON.stringify(options), JSON.stringify(images)],
  ]]
}
