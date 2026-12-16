// Ilustraciones técnicas que se muestran mientras un producto o categoría no tiene fotografía.
// "section" es el corte frontal de la pieza; Drawing.jsx lo extruye en la dirección "depth".
function trapezoidal(ribs) {
  const pitch = 96 / ribs
  const top = [[0, 12]]
  for (let i = 0; i < ribs; i += 1) {
    const x = i * pitch
    top.push([x + pitch * 0.3, 12], [x + pitch * 0.42, 0], [x + pitch * 0.68, 0], [x + pitch * 0.8, 12])
  }
  top.push([96, 12])
  return [...top, ...top.map(([x, y]) => [x, y + 2.5]).reverse()]
}

const DEEP = [40, -24]
const FLAT = [34, -38]

export const DRAWINGS = {
  'perfil-c': { label: 'Perfil C', depth: DEEP, sections: [[[0, 0], [28, 0], [28, 11], [24, 11], [24, 4], [4, 4], [4, 46], [24, 46], [24, 39], [28, 39], [28, 50], [0, 50]]] },
  'perfil-u': { label: 'Perfil U', depth: DEEP, sections: [[[0, 0], [4, 0], [4, 34], [38, 34], [38, 0], [42, 0], [42, 38], [0, 38]]] },
  'perfil-z': { label: 'Perfil Z', depth: DEEP, sections: [[[0, 0], [24, 0], [24, 42], [44, 42], [44, 46], [20, 46], [20, 4], [0, 4]]] },
  'viga-h': { label: 'Viga H', depth: DEEP, sections: [[[0, 0], [40, 0], [40, 5], [22.5, 5], [22.5, 45], [40, 45], [40, 50], [0, 50], [0, 45], [17.5, 45], [17.5, 5], [0, 5]]] },
  plancha: { label: 'Plancha', depth: FLAT, sections: [20, 10, 0].map((y) => [[0, y], [72, y], [72, y + 3], [0, y + 3]]) },
  'cobertura-3': { label: 'Cobertura TR3', depth: FLAT, sections: [trapezoidal(3)] },
  'cobertura-4': { label: 'Cobertura TR4', depth: FLAT, sections: [trapezoidal(4)] },
  'cobertura-5': { label: 'Cobertura TR5', depth: FLAT, sections: [trapezoidal(5)] },
  estructura: { label: 'Estructura', viewBox: '0 0 120 80', path: 'M12 76V34L60 8l48 26v42M12 42h96M12 34l0 8M36 21v21M60 8v34M84 21v21M12 42l24-21 24 21 24-21 24 21M6 76h12M102 76h12' },
  rack: { label: 'Estantería', viewBox: '0 0 120 80', path: 'M14 76V14M78 76V14M14 70h64M14 48h64M14 26h64M34 66V4M98 66V4M14 26l20-10h64l-20 10M14 48l20-10h64l-20 10M14 70l20-10h64l-20 10M14 14l20-10M78 14l20-10M22 48V34h18v14M50 48V36h18v12M28 70V56h22v14' },
  pieza: { label: 'Pieza a medida', viewBox: '0 0 120 80', path: 'M24 14h50l22 20v30H24zM74 14v20h22M40 49a8 8 0 1 0 16 0a8 8 0 1 0-16 0M36 49h24M48 37v24M76 49a5 5 0 1 0 10 0a5 5 0 1 0-10 0M24 72h72M24 69v6M96 69v6M14 14v50M11 14h6M11 64h6' },
}

export const DEFAULT_DRAWING = 'pieza'
