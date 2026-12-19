// Plugin de Vite: al compilar escribe dist/f/<slug>.html, una página corta por producto
// (foto + nombre) con etiquetas Open Graph para que WhatsApp muestre la miniatura.
import fs from 'node:fs'
import path from 'node:path'
import { FALLBACK_PRODUCTS } from '../src/config/store.js'
import { shareSlug } from '../src/utils/shareLink.js'

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const SITE = 'https://geo69-ops.github.io'

export default function sharePages() {
  let base = '/'
  let outDir = 'dist'
  return {
    name: 'cbm-share-pages',
    apply: 'build',
    configResolved(c) { base = c.base; outDir = path.resolve(c.root, c.build.outDir) },
    closeBundle() {
      const dir = path.join(outDir, 'f')
      fs.mkdirSync(dir, { recursive: true })
      for (const p of FALLBACK_PRODUCTS) {
        const img = `${base}f/img/${p.id}.jpg`
        if (!fs.existsSync(path.join(outDir, 'f', 'img', `${p.id}.jpg`))) continue
        const abs = `${SITE}${img}`
        const title = `${p.nombre} · Cruzeta by M`
        const desc = [p.categoria, p.material, `Ref ${p.id}`].filter(Boolean).join(' · ')
        const shop = `${base}?p=${encodeURIComponent(p.id)}`
        fs.writeFileSync(path.join(dir, `${shareSlug(p.id)}.html`), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta property="og:type" content="product"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${abs}">
<meta property="og:image:type" content="image/jpeg"><meta property="og:url" content="${SITE}${base}f/${shareSlug(p.id)}">
<meta name="robots" content="noindex">
<style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#FAF7F0;color:#1E1B16;font:15px/1.5 Georgia,serif;text-align:center}
main{padding:24px;max-width:520px}img{width:100%;border-radius:18px;box-shadow:0 30px 80px -40px rgba(90,68,24,.5)}
h1{font-weight:400;font-size:30px;margin:20px 0 4px}p{margin:0;color:#6b6457;font:12px/1.6 ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase}
a{display:inline-block;margin-top:22px;padding:12px 22px;border-radius:999px;background:#1E1B16;color:#FAF7F0;text-decoration:none;font:14px system-ui,sans-serif}</style>
</head><body><main><img src="${img}" alt="${esc(p.nombre)}"><h1>${esc(p.nombre)}</h1><p>${esc(desc)}</p>
<a href="${shop}">Ver en la tienda</a></main></body></html>
`)
      }
    },
  }
}
