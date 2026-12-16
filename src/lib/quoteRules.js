// Reglas compartidas por el formulario (navegador) y la función que envía el correo (api/quote.js).
export const FILE_EXTENSIONS = ['.pdf', '.xlsx', '.xls', '.jpg', '.jpeg', '.png', '.dwg']
// Vercel rechaza solicitudes de más de 4.5 MB en total; se deja margen para el resto de los campos.
export const MAX_TOTAL_MB = 4
export const MAX_TOTAL_BYTES = MAX_TOTAL_MB * 1024 * 1024

export const isAllowedFile = (name) => FILE_EXTENSIONS.some((extension) => name.toLowerCase().endsWith(extension))
export const totalSize = (files) => files.reduce((sum, file) => sum + file.size, 0)
export const QUOTE_STATUSES = ['nueva', 'en proceso', 'cotizada', 'cerrada']
