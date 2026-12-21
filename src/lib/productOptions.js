// Variantes de un producto: atributos que el cliente elige en orden (por ejemplo Medida → Espesor),
// las combinaciones que realmente se venden y campos libres como la longitud requerida.
//
// options = {
//   attributes: [{ name: 'Medida', values: ['1200 × 6000 mm', '1500 × 6000 mm'], off: ['1500 × 6000 mm'] }, ...],
//          // off: valores desactivados desde el panel; no se muestran en la ficha
//          // photos: { Rojo: '/foto.jpg' }: al elegir el valor cambia la foto; un valor sin foto avisa que está pendiente
//          // custom: 'Medida personalizada': al elegir ese valor, el cliente escribe la medida que necesita
//   combos: null | [['1200 × 6000 mm', '2.0 mm'], ...],   // null: todas las combinaciones se venden
//   fields: [{ label: 'Longitud requerida', unit: 'm', required: true }],   // con datos obligatorios, la cantidad también lo es
//   stock: [{ combo: ['6 m', '2.0 mm'], status: 'available' | 'out', updated: '2026-12-20' }],
//          // solo si se controla el stock; una combinación que no figura está sin actualizar
//   simple: true,   // la ficha no pide la cantidad
//   specs: true,    // la ficha muestra además las especificaciones técnicas
//   project: { service: ['Material: acero…'] },
//          // proyecto a medida: la ficha usa el formulario de proyecto en lugar del configurador
// }
export const LIMITS = { attributes: 6, values: 40, combos: 500, fields: 6, project: 12 }

// Lo que propone el panel al activar el formulario de proyecto en otro producto.
export const PROJECT_DEFAULTS = {
  service: [
    'Diseño y fabricación según requerimientos del proyecto.',
    'Material: acero estructural según especificaciones aprobadas.',
    'Dimensiones personalizadas.',
    'Montaje, según alcance contratado.',
  ],
}

const text = (value) => (typeof value === 'string' ? value.trim().slice(0, 120) : '')
const list = (value) => (Array.isArray(value) ? value : [])
const lines = (value) => [...new Set(list(value).map(text).filter(Boolean))].slice(0, LIMITS.project)

// «el Perfil», «la Viga», «las Coberturas»; si la palabra no lo deja claro, va sin artículo.
export function withArticle(name) {
  const word = name.split(' ')[0].toLowerCase()
  const article = [[/as$/, 'las'], [/s$/, 'los'], [/a$/, 'la'], [/[lo]$|^soporte$/, 'el']].find(([ending]) => ending.test(word))?.[1]
  return article ? `${article} ${name}` : name
}

export function normalizeOptions(raw) {
  const attributes = list(raw?.attributes)
    .map((attribute) => {
      const values = [...new Set(list(attribute?.values).map(text).filter(Boolean))].slice(0, LIMITS.values)
      const hidden = list(attribute?.off).map(text)
      const off = values.filter((value) => hidden.includes(value))
      const photos = Object.fromEntries(values.filter((value) => typeof attribute?.photos?.[value] === 'string' && attribute.photos[value]).map((value) => [value, attribute.photos[value]]))
      const custom = text(attribute?.custom)
      return {
        name: text(attribute?.name), values, ...(off.length > 0 && { off }), ...(Object.keys(photos).length > 0 && { photos }),
        ...(values.includes(custom) && { custom }),
      }
    })
    .filter((attribute) => attribute.name && attribute.values.length > 0)
    .slice(0, LIMITS.attributes)
  const fields = list(raw?.fields)
    .map((field) => ({ label: text(field?.label), unit: text(field?.unit), ...(field?.required === true && { required: true }) }))
    .filter((field) => field.label)
    .slice(0, LIMITS.fields)
  // Una combinación solo vale si cada valor sigue existiendo en su atributo.
  const combos = Array.isArray(raw?.combos)
    ? uniqueCombos(raw.combos.filter((combo) =>
      Array.isArray(combo) && combo.length === attributes.length && combo.every((value, i) => attributes[i].values.includes(value))))
      .slice(0, LIMITS.combos)
    : null
  const options = { attributes, combos: attributes.length > 0 ? combos : null, fields }
  if (Array.isArray(raw?.stock) && attributes.length > 0) options.stock = normalizeStock(raw.stock, options)
  if (raw?.simple === true) options.simple = true
  if (raw?.specs === true) options.specs = true
  if (raw?.project) options.project = { service: lines(raw.project.service) }
  return options
}

function normalizeStock(stock, options) {
  const sellable = new Set(sellableCombos(options).map(comboKey))
  const seen = new Set()
  return stock
    .map((item) => ({ combo: item?.combo, status: item?.status, updated: /^\d{4}-\d{2}-\d{2}$/.test(item?.updated) ? item.updated : '' }))
    .filter(({ combo, status }) => {
      const key = comboKey(combo)
      if (!['available', 'out'].includes(status) || !sellable.has(key) || seen.has(key)) return false
      seen.add(key)
      return true
    })
}

export const comboKey = (combo) => JSON.stringify(combo)

/** Registro de stock de una combinación, o undefined si nadie lo ha actualizado. */
export const findStock = (options, combo) => options.stock?.find((item) => comboKey(item.combo) === comboKey(combo))

function uniqueCombos(combos) {
  const seen = new Set()
  return combos.filter((combo) => {
    const key = JSON.stringify(combo)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** Con combinaciones restringidas, cada atributo espera a los anteriores; si todas se venden, se eligen en cualquier orden. */
export const waitsFor = (options, selection, index) =>
  options.combos === null ? undefined : options.attributes.slice(0, index).find((_, i) => !selection[i])

/** Lo que ve el cliente: sin los valores desactivados, sus combinaciones ni los atributos que se quedan vacíos. */
export function activeOptions(options) {
  const active = options.attributes.map(({ values, off = [] }) => values.filter((value) => !off.includes(value)))
  const kept = (row) => row.filter((_, i) => active[i].length > 0)
  const combos = options.combos && uniqueCombos(options.combos
    .filter((combo) => combo.every((value, i) => active[i].length === 0 || active[i].includes(value)))
    .map(kept))
  const attributes = combos?.length === 0 ? [] : kept(options.attributes.map(({ name, photos, custom }, i) => ({
    name, values: active[i], ...(photos && { photos }), ...(active[i].includes(custom) && { custom }),
  })))
  const result = { ...options, attributes, combos: attributes.length > 0 ? combos : null }
  if (options.stock && attributes.length === 0) delete result.stock
  return result
}

/** Todas las combinaciones posibles de los atributos, en el orden en que se eligen. */
export const allCombos = (attributes) =>
  attributes.reduce((combos, attribute) => combos.flatMap((combo) => attribute.values.map((value) => [...combo, value])), [[]])

export const sellableCombos = (options) => options.combos ?? allCombos(options.attributes)

/** Valores que se pueden elegir en el atributo "index" según lo ya elegido en los anteriores (los vacíos no filtran). */
export function availableValues(options, selection, index) {
  const combos = sellableCombos(options).filter((combo) => combo.slice(0, index).every((value, i) => !selection[i] || value === selection[i]))
  return options.attributes[index].values.filter((value) => combos.some((combo) => combo[index] === value))
}

/** Ajusta la selección para que nunca quede una combinación que no se vende. */
export function fixSelection(options, selection) {
  const fixed = []
  options.attributes.forEach((_, index) => {
    const values = availableValues(options, fixed, index)
    fixed.push(values.includes(selection[index]) ? selection[index] : values.length === 1 ? values[0] : '')
  })
  return fixed
}
