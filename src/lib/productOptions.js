// Variantes de un producto: atributos que el cliente elige en orden (por ejemplo Medida → Espesor),
// las combinaciones que realmente se venden y campos libres como la longitud requerida.
//
// options = {
//   attributes: [{ name: 'Medida', values: ['1200 × 6000 mm', '1500 × 6000 mm'] }, ...],
//   combos: null | [['1200 × 6000 mm', '2.0 mm'], ...],   // null: todas las combinaciones se venden
//   fields: [{ label: 'Longitud requerida', unit: 'm' }],
// }
export const LIMITS = { attributes: 6, values: 40, combos: 500, fields: 6 }

const text = (value) => (typeof value === 'string' ? value.trim().slice(0, 120) : '')
const list = (value) => (Array.isArray(value) ? value : [])

export function normalizeOptions(raw) {
  const attributes = list(raw?.attributes)
    .map((attribute) => ({ name: text(attribute?.name), values: [...new Set(list(attribute?.values).map(text).filter(Boolean))].slice(0, LIMITS.values) }))
    .filter((attribute) => attribute.name && attribute.values.length > 0)
    .slice(0, LIMITS.attributes)
  const fields = list(raw?.fields)
    .map((field) => ({ label: text(field?.label), unit: text(field?.unit) }))
    .filter((field) => field.label)
    .slice(0, LIMITS.fields)
  // Una combinación solo vale si cada valor sigue existiendo en su atributo.
  const combos = Array.isArray(raw?.combos)
    ? uniqueCombos(raw.combos.filter((combo) =>
      Array.isArray(combo) && combo.length === attributes.length && combo.every((value, i) => attributes[i].values.includes(value))))
      .slice(0, LIMITS.combos)
    : null
  return { attributes, combos: attributes.length > 0 ? combos : null, fields }
}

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

export const hasOptions = (options) => options.attributes.length > 0 || options.fields.length > 0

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
