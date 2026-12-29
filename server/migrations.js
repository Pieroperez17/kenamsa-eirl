// Cambios de la base, en orden. Para modificarla se agrega una migración nueva; no se editan las ya publicadas.
import { readFile } from 'node:fs/promises'
import { normalizeCatalog } from '../src/lib/catalogModel.js'
import { insertCategory, insertProduct } from './catalog.js'
import { PRODUCT_UPDATES } from './catalog-updates.js'
import { coverUpdates, gutterSupport, whiteGutterPhoto } from './catalog-covers.js'
import { photoUpdates } from './catalog-photos.js'
import { newStructures } from './catalog-structures.js'
import { query, transaction } from './db.js'

const MIGRATIONS = [
  {
    id: '001-tablas',
    statements: async () => [
      [`CREATE TABLE users (
        id serial PRIMARY KEY, email text NOT NULL UNIQUE, password_hash text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now())`],
      [`CREATE TABLE sessions (
        token_hash text PRIMARY KEY, user_id integer NOT NULL REFERENCES users ON DELETE CASCADE,
        expires_at timestamptz NOT NULL)`],
      [`CREATE TABLE attempts (
        id bigserial PRIMARY KEY, key text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`],
      ['CREATE INDEX attempts_key ON attempts (key, created_at)'],
      [`CREATE TABLE categories (
        id text PRIMARY KEY, name text NOT NULL, description text NOT NULL, drawing text NOT NULL,
        image text NOT NULL, published boolean NOT NULL, position integer NOT NULL)`],
      [`CREATE TABLE products (
        id text PRIMARY KEY, category_id text NOT NULL REFERENCES categories, code text NOT NULL, name text NOT NULL,
        description text NOT NULL, material text NOT NULL, dimensions text NOT NULL, thickness text NOT NULL,
        finish text NOT NULL, applications text NOT NULL, supply text NOT NULL, specs jsonb NOT NULL,
        drawing text NOT NULL, images jsonb NOT NULL, featured boolean NOT NULL, published boolean NOT NULL,
        position integer NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())`],
      ["CREATE UNIQUE INDEX products_code ON products (lower(code)) WHERE code <> ''"],
      [`CREATE TABLE quotes (
        id serial PRIMARY KEY, reference text NOT NULL UNIQUE, name text NOT NULL, company text NOT NULL,
        phone text NOT NULL, email text NOT NULL, type text NOT NULL, product text NOT NULL, quantity text NOT NULL,
        details text NOT NULL, file_names jsonb NOT NULL, email_sent boolean NOT NULL DEFAULT false,
        status text NOT NULL DEFAULT 'nueva', created_at timestamptz NOT NULL DEFAULT now())`],
      [`CREATE TABLE quote_files (
        id serial PRIMARY KEY, quote_id integer NOT NULL REFERENCES quotes ON DELETE CASCADE,
        name text NOT NULL, data bytea NOT NULL)`],
    ],
  },
  {
    id: '002-catalogo-inicial',
    statements: async () => {
      const seed = normalizeCatalog(JSON.parse(await readFile(new URL('./catalog-seed.json', import.meta.url), 'utf8')))
      // Las columnas "options" y "subcategory" llegaron en 004 y 013; en una base nueva tienen que existir antes de cargar el catálogo.
      return [
        ["ALTER TABLE products ADD COLUMN IF NOT EXISTS subcategory text NOT NULL DEFAULT ''"],
        ["ALTER TABLE products ADD COLUMN IF NOT EXISTS options jsonb NOT NULL DEFAULT '{}'"],
        ...seed.categories.map(insertCategory),
        ...seed.products.map(insertProduct),
      ]
    },
  },
  {
    id: '003-ciudad-de-entrega',
    statements: async () => [["ALTER TABLE quotes ADD COLUMN city text NOT NULL DEFAULT ''"]],
  },
  {
    id: '004-variantes-y-fotos',
    statements: async () => [
      ["ALTER TABLE products ADD COLUMN IF NOT EXISTS options jsonb NOT NULL DEFAULT '{}'"],
      ["ALTER TABLE quotes ADD COLUMN configuration text NOT NULL DEFAULT ''"],
      ...(await PRODUCT_UPDATES()),
    ],
  },
  { id: '005-fotos-y-equipamiento', statements: photoUpdates },
  {
    id: '006-quitar-componente-estructural',
    statements: async () => [["DELETE FROM products WHERE id = 'componente-estructural'"]],
  },
  {
    // El stock empieza sin registros: la web no afirma disponibilidad hasta que se actualice en el panel.
    id: '007-medidas-viga-h',
    statements: async () => [
      [`UPDATE products SET options = $1::jsonb, updated_at = now()
        WHERE id = 'viga-h' AND jsonb_array_length(coalesce(options->'attributes', '[]'::jsonb)) = 0`,
      [JSON.stringify({
        attributes: [
          { name: 'Medida y peso', values: ['4" x 4" – 13 lbs', '6" x 6" – 15 lbs', '6" x 6" – 20 lbs'] },
          { name: 'Longitud', values: ['6 metros', '9 metros'] },
        ],
        combos: null,
        fields: [],
        stock: [],
      })]],
      [`UPDATE products SET description = 'Vigas de acero para aplicaciones estructurales e industriales.'
        WHERE id = 'viga-h' AND description = 'Viga de sección H para elementos estructurales.'`],
    ],
  },
  {
    id: '008-selectores-de-perfiles',
    statements: async () => [
      [`UPDATE products SET options = $1::jsonb, updated_at = now()
        WHERE id IN ('perfil-metalico-c', 'perfil-metalico-u', 'perfil-metalico-z', 'perfil-metalico-omega', 'perfil-especial-bajo-plano')
          AND jsonb_array_length(coalesce(options->'attributes', '[]'::jsonb)) = 0`,
      [JSON.stringify({
        attributes: [
          { name: 'Espesor', values: ['2 mm', '2.5 mm', '3 mm', '4.5 mm', '6 mm', '8 mm'] },
          { name: 'Material', values: ['Acero galvanizado', 'Acero LAC negro ASTM A36'] },
          { name: 'Longitud', values: ['2.40 metros', '6.00 metros'] },
        ],
        combos: null,
        fields: [],
        simple: true,
      })]],
    ],
  },
  {
    // Los materiales de las planchas pasan a llamarse igual que en los perfiles, sin tocar lo demás.
    id: '009-materiales-uniformes',
    statements: async () => [
      [`UPDATE products SET
          material = CASE WHEN material = 'Acero LAC (laminado en caliente)' THEN 'Acero LAC negro ASTM A36' ELSE material END,
          options = replace(options::text, '"Acero LAC (laminado en caliente)"', '"Acero LAC negro ASTM A36"')::jsonb,
          updated_at = now()
        WHERE id = 'plancha-lac-astm-a36'`],
      [`UPDATE products SET options = replace(options::text, '"Tipo de material"', '"Material"')::jsonb, updated_at = now()
        WHERE id = 'plancha-galvanizada'`],
    ],
  },
  { id: '010-coberturas-y-accesorios', statements: coverUpdates },
  {
    // Texto enviado por KENAMSA; las medidas y los espesores ya se eligen en el configurador.
    id: '011-informacion-tecnica-de-coberturas',
    statements: async () => [
      [`UPDATE products SET material = $1, dimensions = '', thickness = '', finish = $2, applications = $3, specs = $4::jsonb,
          options = options || '{"specs": true}'::jsonb, updated_at = now()
        WHERE id = 'coberturas-de-aluzinc'`,
      [
        'Acero recubierto con aleación de aluminio y zinc (Aluzinc).',
        'Prepintado, con cara inferior blanca.',
        'Techos, coberturas, cerramientos y revestimientos.',
        JSON.stringify([
          { label: 'Tipo de producto', value: 'Cobertura metálica prepintada.' },
          { label: 'Perfiles disponibles', value: 'TR3, TR4 y TR5, según producto.' },
        ]),
      ]],
    ],
  },
  { id: '012-foto-de-canaleta-blanca', statements: whiteGutterPhoto },
  {
    id: '013-subcategorias-y-soporte-para-canaletas',
    statements: async () => [
      ["ALTER TABLE products ADD COLUMN IF NOT EXISTS subcategory text NOT NULL DEFAULT ''"],
      ...(await gutterSupport()),
    ],
  },
  {
    id: '014-portada-de-planchas',
    statements: async () => [
      [`UPDATE categories SET image = '/images/categorias/planchas.jpg'
        WHERE id = 'planchas-y-laminas-metalicas' AND image = '/images/productos/plancha-galvanizada.jpg'`],
    ],
  },
  {
    id: '015-formulario-de-proyecto',
    statements: async () => [
      [`UPDATE products SET options = options || $1::jsonb, updated_at = now()
        WHERE id IN ('estructura-metalica', 'portico-metalico-industrial') AND options->'project' IS NULL`,
      [JSON.stringify({
        project: {
          types: ['Nave industrial', 'Almacén industrial', 'Taller industrial', 'Planta de producción', 'Otro'],
          service: [
            'Diseño y fabricación según requerimientos del proyecto.',
            'Material: acero estructural según especificaciones aprobadas.',
            'Dimensiones personalizadas.',
            'Montaje, según alcance contratado.',
          ],
        },
      })]],
      [`UPDATE products SET description = 'Diseño y fabricación de estructuras metálicas para naves industriales, almacenes, talleres y plantas de producción. Desarrollamos proyectos según planos, dimensiones y requerimientos específicos de cada cliente.'
        WHERE id = 'estructura-metalica' AND description = 'Estructuras metálicas desarrolladas a partir de los requerimientos y planos del proyecto.'`],
    ],
  },
  { id: '016-nuevas-estructuras', statements: newStructures },
  {
    // Pedido de KENAMSA: los perfiles C, U y Z muestran su medida de desarrollo estándar y permiten escribir otra.
    id: '017-medida-de-desarrollo-perfiles',
    statements: async () => {
      const standard = {
        'perfil-metalico-c': '20 × 50 × 100 × 50 × 20 mm',
        'perfil-metalico-u': '50 × 100 × 50 mm',
        'perfil-metalico-z': '25 × 80 × 210 × 80 × 25 mm',
      }
      const rows = await query('SELECT id, options FROM products WHERE id IN ($1, $2, $3)', Object.keys(standard))
      return rows.flatMap(({ id, options = {} }) => {
        const development = {
          name: 'Medida de desarrollo',
          values: [`${standard[id]} (estándar)`, 'Medida personalizada'],
          custom: 'Medida personalizada',
        }
        const attributes = options.attributes ?? []
        if (attributes.some((attribute) => attribute.name === development.name)) return []
        // Las combinaciones y el stock guardan un valor por atributo, en orden: el nuevo atributo va primero.
        const updated = {
          ...options,
          attributes: [development, ...attributes],
          combos: Array.isArray(options.combos) ? options.combos.flatMap((combo) => development.values.map((value) => [value, ...combo])) : null,
          ...(Array.isArray(options.stock) && { stock: options.stock.map((item) => ({ ...item, combo: [development.values[0], ...item.combo] })) }),
        }
        return [['UPDATE products SET options = $1::jsonb, updated_at = now() WHERE id = $2', [JSON.stringify(updated), id]]]
      })
    },
  },
  {
    // Pedido de KENAMSA: fotos para los productos a medida, que solo mostraban un dibujo.
    // No reemplaza las fotos que ya se hayan subido desde el panel.
    id: '018-fotos-de-productos-a-medida',
    statements: async () => Object.entries({
      'pieza-a-medida': '/images/servicios/corte-laser.jpg',
      'componentes-metalicos-plegados': '/images/productos/componentes-plegados.jpg',
      'soportes-y-escuadras-industriales': '/images/productos/piezas-especiales-2.jpg',
      'placas-y-bases-perforadas': '/images/productos/placas-perforadas.jpg',
      'componentes-metalicos-soldados': '/images/servicios/soldadura.jpg',
      'piezas-especiales-segun-plano': '/images/servicios/diseno-fabricacion.jpg',
    }).map(([id, image]) => [
      `UPDATE products SET images = $1::jsonb, updated_at = now() WHERE id = $2 AND images = '[]'::jsonb`,
      [JSON.stringify([image]), id],
    ]),
  },
]

export async function migrate() {
  await query('CREATE TABLE IF NOT EXISTS migrations (id text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())')
  const done = new Set((await query('SELECT id FROM migrations')).map((row) => row.id))
  const applied = []
  for (const { id, statements } of MIGRATIONS) {
    if (done.has(id)) continue
    await transaction([...(await statements()), ['INSERT INTO migrations (id) VALUES ($1)', [id]]])
    applied.push(id)
  }
  return applied
}
