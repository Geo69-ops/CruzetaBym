// Plugin de Vite: al compilar escribe dist/f/<slug>.html, una página corta por producto
// (foto + nombre) con etiquetas Open Graph para que WhatsApp muestre la miniatura.
import fs from 'node:fs'
import path from 'node:path'
import { shareSlug } from '../src/utils/shareLink.js'
import { normalizeCategory } from '../src/services/catalogRules.js'
import { fotoDe } from './catalogo.mjs'

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const abs = (site, u) => (/^https:/.test(u) ? u : site + u)
const tipo = (u) => (/\.webp$/.test(u) ? 'image/webp' : 'image/jpeg')

export default function sharePages({ productos, site }) {
  let base = '/'
  let outDir = 'dist'
  return {
    name: 'cbm-share-pages',
    apply: 'build',
    configResolved(c) { base = c.base; outDir = path.resolve(c.root, c.build.outDir) },
    closeBundle() {
      const dir = path.join(outDir, 'f')
      fs.mkdirSync(dir, { recursive: true })
      for (const p of productos) {
        const img = fotoDe(p, base)
        if (!img) continue
        const title = `${p.nombre} · Cruzeta by M`
        const desc = [normalizeCategory(p.categoria), p.material, `Ref ${p.id}`].filter(Boolean).join(' · ')
        const shop = `${base}?p=${encodeURIComponent(p.id)}`
        fs.writeFileSync(path.join(dir, `${shareSlug(p.id)}.html`), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta property="og:type" content="product"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${esc(abs(site, img))}">
<meta property="og:image:type" content="${tipo(img)}"><meta property="og:url" content="${site}${base}f/${shareSlug(p.id)}">
<meta name="robots" content="noindex">
<style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#FAF7F0;color:#1E1B16;font:15px/1.5 Georgia,serif;text-align:center}
main{padding:24px;max-width:520px}img{width:100%;border-radius:18px;box-shadow:0 30px 80px -40px rgba(90,68,24,.5)}
h1{font-weight:400;font-size:30px;margin:20px 0 4px}p{margin:0;color:#6b6457;font:12px/1.6 ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase}
a{display:inline-block;margin-top:22px;padding:12px 22px;border-radius:999px;background:#1E1B16;color:#FAF7F0;text-decoration:none;font:14px system-ui,sans-serif}</style>
</head><body><main><img src="${esc(img)}" alt="${esc(p.nombre)}"><h1>${esc(p.nombre)}</h1><p>${esc(desc)}</p>
<a href="${shop}">Ver en la tienda</a></main></body></html>
`)
      }
      writeOrderPage(outDir, base, productos, site)
    },
  }
}

// dist/p.html → /p?i=cam-lll : una sola página con las fotos de todas las piezas del pedido
function writeOrderPage(outDir, base, productos, site) {
  const catalog = {}
  for (const p of productos) {
    const img = fotoDe(p, base)
    if (img) catalog[shareSlug(p.id)] = { n: p.nombre, c: normalizeCategory(p.categoria), r: p.id, img }
  }
  const cover = Object.values(catalog)[0]?.img || ''
  fs.writeFileSync(path.join(outDir, 'p.html'), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fotos de referencia · Cruzeta by M</title>
<meta property="og:type" content="website"><meta property="og:title" content="Fotos de referencia del pedido · Cruzeta by M">
<meta property="og:description" content="Piezas hechas a mano en Colombia"><meta property="og:image" content="${esc(abs(site, cover))}">
<meta property="og:image:type" content="image/jpeg"><meta name="robots" content="noindex">
<style>*{box-sizing:border-box}body{margin:0;background:#FAF7F0;color:#1E1B16;font:15px/1.5 Georgia,serif}
header{padding:32px 20px 8px;text-align:center}h1{font-weight:400;font-size:30px;margin:0}h1 em{color:#A8842C}
small{display:block;margin-top:6px;color:#6b6457;font:11px/1.6 ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:18px;padding:24px 20px 40px;max-width:980px;margin:0 auto}
figure{margin:0}img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:16px;box-shadow:0 24px 60px -36px rgba(90,68,24,.55);background:#EFE8DA}
figcaption{margin-top:10px;font-size:18px;line-height:1.2}figcaption span{display:block;margin-top:4px;color:#6b6457;font:11px ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase}
footer{text-align:center;padding:0 20px 48px}a{display:inline-block;padding:12px 22px;border-radius:999px;background:#1E1B16;color:#FAF7F0;text-decoration:none;font:14px system-ui,sans-serif}
p.empty{grid-column:1/-1;text-align:center;color:#6b6457}</style>
</head><body><header><h1>Fotos de <em>referencia</em></h1><small>Cruzeta by M · hecho a mano</small></header>
<main id="m"></main><footer><a href="${base}">Ver la tienda</a></footer>
<script type="application/json" id="c">${JSON.stringify(catalog).replace(/</g, '\\u003c')}</script>
<script src="${base}f/pedido.js"></script></body></html>
`)
  // Aparte y no en línea, para que la política CSP pueda bloquear cualquier script incrustado
  fs.writeFileSync(path.join(outDir, 'f', 'pedido.js'), `var C=JSON.parse(document.getElementById('c').textContent);
var ids=(new URLSearchParams(location.search).get('i')||'').toLowerCase().split('-').filter(function(s){return Object.prototype.hasOwnProperty.call(C,s)});
var m=document.getElementById('m');
if(!ids.length){m.innerHTML='<p class="empty">No encontramos las piezas de este pedido.</p>'}
ids.forEach(function(s){var p=C[s],f=document.createElement('figure');
var i=document.createElement('img');i.src=p.img;i.alt=p.n;i.loading='lazy';
var c=document.createElement('figcaption');c.textContent=p.n;var sp=document.createElement('span');sp.textContent=p.c+' · '+p.r;c.appendChild(sp);
f.appendChild(i);f.appendChild(c);m.appendChild(f)});
`)
}
