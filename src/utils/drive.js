// Convierte enlaces de Google Drive al formato rápido lh3.googleusercontent.com/d/ID
const PATTERNS = [
  /drive\.google\.com\/file\/d\/([\w-]{10,})/i,      // /file/d/ID/view
  /drive\.google\.com\/(?:open|uc|thumbnail)\?(?:.*&)?id=([\w-]{10,})/i, // open?id=ID | uc?id=ID
  /docs\.google\.com\/uc\?(?:.*&)?id=([\w-]{10,})/i,
  /lh3\.googleusercontent\.com\/d\/([\w-]{10,})/i,   // ya normalizado
]

export function extractDriveId(url = '') {
  for (const re of PATTERNS) {
    const m = String(url).match(re)
    if (m) return m[1]
  }
  return null
}

export function toDirectImageUrl(url = '', width) {
  const clean = String(url || '').trim()
  if (!clean) return ''
  const id = extractDriveId(clean)
  if (!id) return clean
  return `https://lh3.googleusercontent.com/d/${id}${width ? `=w${width}` : ''}`
}
