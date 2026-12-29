// Arma el catálogo en PDF (A4) en el navegador, con los productos publicados en ese momento.
// Cada página se dibuja como imagen para conservar la tipografía, los colores y los dibujos de la web.
import { jsPDF } from 'jspdf'
import { CONTACT } from './contact'

const WIDTH = 1654 // A4 a 200 puntos por pulgada
const HEIGHT = 2339
const MARGIN = 100
const COLUMNS = 3
const GAP = 34
const CARD = (WIDTH - MARGIN * 2 - GAP * (COLUMNS - 1)) / COLUMNS
const PHOTO = CARD * 0.75
const ROW = PHOTO + 140
const TITLE = 100
const BOTTOM = HEIGHT - 170
const FONT = '"Outfit Variable", Arial, sans-serif'
const SITE = 'www.kenamsa.com'
const C = { green: '#2bb24c', bright: '#4fdc63', forest: '#04261a', ink: '#252b29', muted: '#68736d', line: '#dde2df', gray: '#f2f4f3' }

const font = (ctx, weight, size) => { ctx.font = `${weight} ${size}px ${FONT}` }

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`No se pudo cargar ${src}`))
    image.src = src
  })
}

// Los dibujos toman sus colores del CSS, así que se copian dentro del SVG antes de convertirlo en imagen.
async function loadDrawing(id) {
  const svg = document.querySelector(`[data-product="${CSS.escape(id)}"] svg`)
  const copy = svg.cloneNode(true)
  const parts = svg.querySelectorAll('polygon, path')
  copy.querySelectorAll('polygon, path').forEach((node, index) => {
    const style = getComputedStyle(parts[index])
    for (const name of ['fill', 'stroke', 'stroke-width', 'stroke-linejoin', 'stroke-linecap']) node.setAttribute(name, style.getPropertyValue(name))
  })
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.setAttribute('width', CARD - 80)
  copy.setAttribute('height', PHOTO - 80)
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`)
}

function wrap(ctx, text, width, maxLines) {
  const lines = []
  for (const word of text.split(/\s+/)) {
    const next = lines.length ? `${lines.at(-1)} ${word}` : word
    if (lines.length && ctx.measureText(next).width <= width) lines[lines.length - 1] = next
    else lines.push(word)
  }
  if (lines.length <= maxLines) return lines
  return [...lines.slice(0, maxLines - 1), `${lines[maxLines - 1]}…`]
}

// Reparte categorías y filas en páginas; ningún título queda solo al final de una.
function paginate(groups) {
  const pages = [[]]
  let y = 600 // la primera página lleva la portada
  const newPage = () => { pages.push([]); y = 230 }
  for (const group of groups) {
    for (let start = 0; start < group.items.length; start += COLUMNS) {
      const needed = start === 0 ? TITLE + ROW : ROW
      const breaks = y + needed > BOTTOM
      if (breaks) newPage()
      if (start === 0 || breaks) {
        pages.at(-1).push({ y, title: start === 0 ? group.name : `${group.name} (continuación)` })
        y += TITLE
      }
      pages.at(-1).push({ y, items: group.items.slice(start, start + COLUMNS) })
      y += ROW + GAP
    }
    y += 16
  }
  return pages
}

function drawHeader(ctx, logo, first) {
  const logoHeight = first ? 190 : 110
  ctx.drawImage(logo, MARGIN, first ? 55 : 50, logoHeight * (logo.width / logo.height), logoHeight)
  ctx.textAlign = 'right'
  ctx.fillStyle = C.muted
  font(ctx, 500, 30)
  if (first) {
    ctx.fillText(`WhatsApp ${CONTACT.phone}`, WIDTH - MARGIN, 125)
    ctx.fillText(SITE, WIDTH - MARGIN, 175)
    ctx.textAlign = 'left'
    ctx.fillStyle = C.forest
    ctx.fillRect(0, 290, WIDTH, 260)
    ctx.fillStyle = C.bright
    ctx.fillRect(MARGIN, 355, 70, 6)
    ctx.fillStyle = '#fff'
    font(ctx, 700, 84)
    ctx.fillText('Catálogo de productos', MARGIN, 455)
    ctx.fillStyle = '#e7efea'
    font(ctx, 400, 34)
    ctx.fillText('Productos metalmecánicos y soluciones industriales.', MARGIN, 510)
  } else {
    ctx.fillText('Catálogo de productos', WIDTH - MARGIN, 118)
    ctx.textAlign = 'left'
    ctx.fillStyle = C.green
    ctx.fillRect(MARGIN, 180, WIDTH - MARGIN * 2, 4)
  }
}

function drawFooter(ctx, number, total) {
  ctx.fillStyle = C.forest
  ctx.fillRect(0, HEIGHT - 120, WIDTH, 120)
  ctx.fillStyle = '#fff'
  font(ctx, 500, 26)
  ctx.textAlign = 'left'
  ctx.fillText(`WhatsApp ${CONTACT.phone}  ·  ${CONTACT.email}  ·  ${SITE}`, MARGIN, HEIGHT - 50)
  ctx.textAlign = 'right'
  ctx.fillText(`${number} / ${total}`, WIDTH - MARGIN, HEIGHT - 50)
  ctx.textAlign = 'left'
}

function drawCard(ctx, product, image, x, y) {
  ctx.fillStyle = product.images[0] ? C.gray : '#fff'
  ctx.fillRect(x, y, CARD, ROW)
  ctx.fillStyle = C.gray
  ctx.fillRect(x, y, CARD, PHOTO)
  if (product.images[0]) {
    // Recorte centrado, igual que en la web.
    const scale = Math.max(CARD / image.width, PHOTO / image.height)
    const width = CARD / scale
    const height = PHOTO / scale
    ctx.drawImage(image, (image.width - width) / 2, (image.height - height) / 2, width, height, x, y, CARD, PHOTO)
  } else {
    ctx.drawImage(image, x + 40, y + 40, CARD - 80, PHOTO - 80)
  }
  ctx.fillStyle = '#fff'
  ctx.fillRect(x, y + PHOTO, CARD, ROW - PHOTO)
  ctx.strokeStyle = C.line
  ctx.lineWidth = 2
  ctx.strokeRect(x, y, CARD, ROW)
  ctx.fillStyle = C.ink
  font(ctx, 600, 29)
  wrap(ctx, product.name, CARD - 40, 3).forEach((line, index) => ctx.fillText(line, x + 20, y + PHOTO + 46 + index * 36))
}

export async function downloadCatalogPdf(groups) {
  await Promise.all([400, 500, 600, 700].map((weight) => document.fonts.load(`${weight} 30px "Outfit Variable"`)))
  const logo = await loadImage('/images/logo-kenamsa.png')
  const products = groups.flatMap((group) => group.items)
  const images = new Map(await Promise.all(products.map(async (product) => [
    product.id,
    await (product.images[0] ? loadImage(product.images[0]) : loadDrawing(product.id)),
  ])))

  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  const mm = 210 / WIDTH
  const pages = paginate(groups)

  pages.forEach((blocks, page) => {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    drawHeader(ctx, logo, page === 0)
    for (const block of blocks) {
      if (block.title) {
        ctx.fillStyle = C.green
        ctx.fillRect(MARGIN, block.y + 22, 9, 48)
        ctx.fillStyle = C.ink
        font(ctx, 700, 44)
        ctx.fillText(block.title, MARGIN + 30, block.y + 62)
      } else {
        block.items.forEach((product, column) => drawCard(ctx, product, images.get(product.id), MARGIN + column * (CARD + GAP), block.y))
      }
    }
    drawFooter(ctx, page + 1, pages.length)
    if (page > 0) pdf.addPage()
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.88), 'JPEG', 0, 0, 210, 297)
    // Zona pulsable sobre los datos de contacto del pie.
    pdf.link(MARGIN * mm, (HEIGHT - 95) * mm, 1100 * mm, 70 * mm, { url: CONTACT.whatsappUrl })
  })

  pdf.save('Catalogo-KENAMSA.pdf')
}
