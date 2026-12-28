// Plugin de Vite: páginas completas en HTML para Google (piezas, categorías, Nosotros, Envíos y cambios, Contacto, 404),
// sitemap, robots y redirecciones. El precio sale de la misma hoja que lee la tienda.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { build } from 'vite'
import { BRAND, CITY, EMAIL, esMurano, FAQ, INSTAGRAM_HANDLE, INSTAGRAM_URL, NOTA_MURANO, PHONE_DISPLAY, POLICIES, PURCHASE_STEPS, STORE_NAME, WHATSAPP_NUMBER } from '../src/config/store.js'
import { waUrl } from '../src/config/oficial.js'
import { cortar, ld, listados, migas, organizacion, preparar, productoLd, sitioWeb } from './seo.mjs'
import { CSP } from './seguridad-html.js'

export const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const huellaCatalogo = (productos) => createHash('sha256').update(JSON.stringify(productos)).digest('hex').slice(0, 16)
const FUENTES = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;1,9..144,400&family=Inter:wght@400;500&family=JetBrains+Mono:wght@500&display=swap'
export const VIEJAS = { '/home': '/', '/tienda': '/', '/cruzeta-by-m': '/', '/conocenos': '/nosotros' } // Google Sites

export function crearPaginas({ productos, site, base }) {
  const home = site + base
  const abs = (u) => (/^https:/.test(u) ? u : site + u)
  const ps = preparar(productos, base), ls = listados(ps)
  const portada = `${base}f/img/CBM-ART.jpg`
  const nav = ls.filter((l) => l.indexar && l.categoria)
  const temas = ls.filter((l) => l.indexar && !l.categoria) // murano, perlas, bisutería y regalos
  const paginas = []

  const img = (f, alt, sizes, extra = 'loading="lazy"') => `<img src="${esc(f.src)}"${f.srcset ? ` srcset="${esc(f.srcset)}" sizes="${sizes}" width="${f.w}" height="${f.h}"` : ''} alt="${esc(alt)}" ${extra} decoding="async">`
  const marco = ({ ruta, titulo, meta, cuerpo, pasos = [], nodos = [], imagen = portada, indexar = true, tipo = 'website' }) => {
    const url = home + ruta
    paginas.push({
      ruta, url, titulo, meta, indexar, imagen: imagen && abs(imagen),
      html: `<!doctype html>
<html lang="es-CO"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${esc(CSP)}">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)}</title>
<meta name="description" content="${esc(meta)}">${indexar ? `<link rel="canonical" href="${esc(url)}">` : '<meta name="robots" content="noindex,follow">'}
<meta property="og:site_name" content="${STORE_NAME}"><meta property="og:locale" content="es_CO"><meta property="og:type" content="${tipo}"><meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(meta)}"><meta property="og:url" content="${esc(url)}">${imagen ? `<meta property="og:image" content="${esc(abs(imagen))}">` : ''}<meta name="twitter:card" content="${imagen ? 'summary_large_image' : 'summary'}">
<meta name="theme-color" content="#FAF7F0"><meta name="whatsapp" content="${WHATSAPP_NUMBER}"><link rel="icon" type="image/svg+xml" href="${base}favicon.svg">
<link rel="stylesheet" href="${base}paginas.css"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link id="fuentes" rel="stylesheet" media="print" href="${esc(FUENTES)}"><noscript><link rel="stylesheet" href="${esc(FUENTES)}"></noscript>
${pasos.length || nodos.length ? ld(...nodos, pasos.length ? migas([['Inicio', home], ...pasos.map(([n, r]) => [n, home + r])]) : null) : ''}
</head><body>
<header class="top"><div class="w"><a class="marca" href="${base}">CRUZETA <em>by M</em></a><nav aria-label="Principal">${nav.map((l) => `<a href="${base}${l.ruta}">${esc(l.categoria)}</a>`).join('')}<a href="${base}#catalogo">Tienda</a></nav></div></header>
<main class="w">${pasos.length ? `<nav class="migas" aria-label="Ruta"><a href="${base}">Inicio</a>${pasos.map(([n, r], i) => ` / ${i === pasos.length - 1 ? `<span aria-current="page">${esc(n)}</span>` : `<a href="${base}${r}">${esc(n)}</a>`}`).join('')}</nav>` : ''}
${cuerpo}
</main>
<footer class="pie"><div class="w">${temas.map((l) => `<a href="${base}${l.ruta}">${esc(l.corto)}</a>`).join('')}<a href="${base}nosotros">Nosotros</a><a href="${base}envios-y-cambios">Envíos y cambios</a><a href="${base}contacto">Contacto</a><a href="${base}politica-de-datos">Política de datos</a><a href="${INSTAGRAM_URL}" rel="noopener">Instagram</a>
<p>Único WhatsApp de venta: <a href="${esc(waUrl())}" rel="noopener">${PHONE_DISPLAY}</a>. ${STORE_NAME}, ${CITY}.</p></div></footer>
<script src="${base}guardia.js" defer></script></body></html>
`,
    })
  }
  const tarjetas = (items, h = 'h3') => `<ul class="lista">${items.map((p, i) => `<li><a href="${base}${p.ruta}">${p.fotos[0] ? img(p.fotos[0], p.alt, '(min-width:760px) 260px, 45vw', h === 'h2' && i < 2 ? 'fetchpriority="high"' : 'loading="lazy"') : ''}<${h}>${esc(p.nombre)}</${h}><span class="p">${esc(p.etiquetaPrecio)}</span>${p.material ? `<span>${esc(p.material)}</span>` : ''}${p.agotado ? '<span>Agotado</span>' : ''}</a></li>`).join('')}</ul>`

  for (const p of ps) {
    const cat = ls.find((l) => l.categoria === p.categoria), url = home + p.ruta
    const otros = ps.filter((o) => o !== p && o.categoria === p.categoria).sort((a, b) => (b.mat === p.mat) - (a.mat === p.mat)).slice(0, 4)
    marco({
      ruta: p.ruta, titulo: p.titulo, meta: p.meta, imagen: p.fotos[0]?.grande ?? '', tipo: 'product', pasos: [[p.categoria, cat.ruta], [p.nombre, p.ruta]], nodos: [productoLd(p, url, abs)],
      cuerpo: `<article class="pieza"><div class="fotos">${p.fotos.slice(0, 5).map((f, i) => img(f, i ? `${p.alt}, vista ${i + 1}` : p.alt, i ? '(min-width:760px) 280px, 45vw' : '(min-width:760px) 560px, 100vw', i ? 'loading="lazy"' : 'fetchpriority="high"')).join('')}</div>
<div class="ficha"><h1>${esc(p.nombre)}</h1><p class="precio">${esc(p.etiquetaPrecio)}</p>${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ''}
<ul class="datos">${p.material ? `<li>Material: ${esc(p.material)}${esMurano(p.material) ? `. ${NOTA_MURANO}` : ''}</li>` : ''}${p.detalles.map((d) => `<li>${esc(d)}</li>`).join('')}${p.colores.length ? `<li>Colores, sujetos a disponibilidad: ${esc(p.colores.join(', '))}</li>` : ''}<li>Referencia: ${esc(p.id)}</li></ul>
<div class="acc">${p.agotado ? '<span class="btn">Agotado</span>' : `<a class="btn s" href="${base}?p=${encodeURIComponent(p.id)}">Pedir en la tienda</a>`}<a class="btn" href="${esc(waUrl(`Hola ${STORE_NAME} ✨ Me interesa ${p.nombre} (Ref ${p.id}).`))}" rel="noopener">Preguntar por WhatsApp</a></div>
<p class="nota">Se reserva con el 50%. La elaboración toma alrededor de 5 días hábiles y el envío nacional de 3 a 5. <a href="${base}envios-y-cambios">Envíos y cambios</a></p></div></article>
${otros.length ? `<h2>Más ${esc(p.categoria.toLowerCase())}</h2>${tarjetas(otros)}` : ''}`,
    })
  }
  for (const l of ls) {
    const enlaces = l.categoria === 'Bolsos' ? ls.filter((x) => x.padre === 'Bolsos') : []
    marco({
      ruta: l.ruta, titulo: l.titulo, meta: l.meta, indexar: l.indexar, imagen: l.items.find((p) => p.fotos[0])?.fotos[0].grande ?? portada,
      pasos: l.padre ? [[l.padre, 'bolsos/'], [l.h1, l.ruta]] : [[l.categoria ?? l.corto, l.ruta]],
      cuerpo: `<h1>${esc(l.h1)}</h1><p class="intro">${esc(l.intro)}</p>${enlaces.length ? `<div class="acc">${enlaces.map((x) => `<a class="btn" href="${base}${x.ruta}">${esc(x.h1)}</a>`).join('')}</div>` : ''}${tarjetas(l.items, 'h2')}${l.items.some((p) => esMurano(p.material)) ? `<p class="nota">Murano: ${NOTA_MURANO.toLowerCase()}. <a href="${base}envios-y-cambios">Más información</a></p>` : ''}`,
    })
  }
  const pol = (t) => POLICIES.find((x) => x.title === t)?.body.map((x) => `<p>${esc(x)}</p>`).join('') ?? ''
  marco({
    ruta: 'nosotros', titulo: `Nosotros: hecho a mano en Valledupar | ${STORE_NAME}`, meta: cortar(`${STORE_NAME} es la marca de ${BRAND.founder}, en ${CITY}: bolsos, mochilas y straps hechos a mano, cuenta por cuenta.`, 155), pasos: [['Nosotros', 'nosotros']],
    cuerpo: `<div class="texto"><h1>Hola, soy ${esc(BRAND.founder)}</h1>${[BRAND.intro, ...BRAND.story].map((x) => `<p>${esc(x)}</p>`).join('')}<h2>Misión</h2><p>${esc(BRAND.mission)}</p><h2>Visión</h2><p>${esc(BRAND.vision)}</p><div class="acc"><a class="btn s" href="${base}#catalogo">Ver las piezas</a></div></div>`,
  })
  marco({
    ruta: 'envios-y-cambios', titulo: `Envíos, cambios y cómo comprar | ${STORE_NAME}`, meta: 'Reserva con el 50%, elaboración de unos 5 días hábiles y envío nacional de 3 a 5. También enviamos a otros países. Conoce cuándo aplican los cambios.', pasos: [['Envíos y cambios', 'envios-y-cambios']],
    cuerpo: `<div class="texto"><h1>Envíos y cambios</h1><h2>Cómo comprar</h2><ol>${PURCHASE_STEPS.map((s) => `<li>${esc(s.title)}: ${esc(s.text)}</li>`).join('')}</ol><h2>Envíos</h2>${pol('Envíos')}<h2>Cambios y devoluciones</h2>${pol('Cambios y devoluciones')}<h2>Personalización</h2>${pol('Personalización')}${FAQ.slice(2).map((f) => `<h2>${esc(f.title)}</h2>${f.body.map((x) => `<p>${esc(x)}</p>`).join('')}`).join('')}</div>`,
  })
  marco({
    ruta: 'contacto', titulo: `Contacto en Valledupar y WhatsApp oficial | ${STORE_NAME}`, meta: `Escríbenos al ${PHONE_DISPLAY}, el único WhatsApp de venta de ${STORE_NAME}, o a ${EMAIL}. Estamos en ${CITY}.`, pasos: [['Contacto', 'contacto']], nodos: [organizacion(home, abs(portada))],
    cuerpo: `<div class="texto"><h1>Contacto</h1><p>Vendemos por un solo WhatsApp: <strong>${PHONE_DISPLAY}</strong>. Si alguien te escribe desde otro número en nombre de ${STORE_NAME}, no pagues y avísanos.</p><ul class="datos"><li>WhatsApp: <a href="${esc(waUrl())}" rel="noopener">${PHONE_DISPLAY}</a></li><li>Instagram: <a href="${INSTAGRAM_URL}" rel="noopener">${INSTAGRAM_HANDLE}</a></li><li>Correo: <a href="mailto:${EMAIL}">${EMAIL}</a></li><li>Ciudad: ${CITY}. Enviamos a toda Colombia y a otros países.</li></ul><div class="acc"><a class="btn s" href="${esc(waUrl())}" rel="noopener">Escribir por WhatsApp</a></div></div>`,
  })
  marco({
    ruta: '404', titulo: `Página no encontrada | ${STORE_NAME}`, meta: 'Esta página no existe o cambió de lugar.', indexar: false,
    cuerpo: `<h1>No encontramos esta página</h1><p class="intro">Puede que la pieza ya no esté disponible o que el enlace tenga un error.</p><div class="acc"><a class="btn s" href="${base}">Ir a la tienda</a><a class="btn" href="${base}bolsos/">Ver bolsos</a></div>`,
  })

  // Contenido de la portada mientras carga la tienda: el mismo catálogo, con enlaces reales. React lo reemplaza.
  const inicio = `<div class="ini"><div class="ini-p"><p class="ini-m">CRUZETA <em>by M</em></p><h1>Accesorios con alma, hechos a mano en Colombia</h1></div><p>${esc(BRAND.story[1])}</p>${ls.filter((l) => l.categoria).map((l) => `<h2><a href="${base}${l.ruta}">${esc(l.categoria)}</a></h2><ul>${l.items.map((p) => `<li><a href="${base}${p.ruta}">${esc(p.nombre)}</a>${p.material ? `, ${esc(p.material.toLowerCase())}` : ''}. ${esc(p.etiquetaPrecio)}</li>`).join('')}</ul>`).join('')}<p>${temas.map((l) => `<a href="${base}${l.ruta}">${esc(l.corto)}</a>`).join(' · ')}</p><p><a href="${base}nosotros">Nosotros</a> · <a href="${base}envios-y-cambios">Envíos y cambios</a> · <a href="${base}contacto">Contacto</a> · <a href="${base}politica-de-datos">Política de datos</a></p></div>`
  const cabeza = `<link rel="canonical" href="${home}"><style>.ini{padding:0 24px 80px;max-width:720px;margin:0 auto;font:16px/1.7 Inter,system-ui,sans-serif;color:#5F574B}.ini-p{min-height:100vh;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}.ini-m{font:400 clamp(40px,11vw,64px)/1.1 Fraunces,Georgia,serif;letter-spacing:.1em;color:#1E1B16;margin:0 0 14px}.ini-m em{color:#866619;letter-spacing:0}.ini h1{font:400 16px/1.5 Inter,system-ui,sans-serif;margin:0}.ini ul{padding:0;list-style:none}</style>${ld(organizacion(home, abs(portada)), sitioWeb(home))}`
  return { paginas, inicio, cabeza, ps, ls, home }
}

/** Direcciones que ya existieron: { id: [actual, anteriores...] }. Se lee de la web publicada para no perder ninguna. */
export function redirecciones(antes, ps, ls) {
  const rutas = {}, saltos = {}
  const vivas = new Set(ps.map((p) => p.ruta)), cats = new Set(ls.map((l) => l.ruta))
  for (const p of ps) rutas[p.id] = [p.ruta]
  for (const [id, viejas] of Object.entries(antes ?? {})) {
    if (!/^[A-Za-z0-9-]{3,40}$/.test(id) || !Array.isArray(viejas)) continue
    const buenas = viejas.filter((r) => typeof r === 'string' && /^[a-z0-9-]{1,60}\/[a-z0-9-]{1,80}$/.test(r)).slice(0, 10)
    const actual = rutas[id]?.[0]
    rutas[id] = [...new Set([...(rutas[id] ?? []), ...buenas])]
    for (const r of buenas) if (!vivas.has(r)) { const c = `${r.split('/')[0]}/`; saltos[r] = actual ?? (cats.has(c) ? c : '') }
  }
  return { rutas, saltos }
}

export default function paginasPlugin({ productos, site, alertas = '', leerAntes = false }) {
  let base = '/', outDir = 'dist', todo
  const armar = () => (todo ??= crearPaginas({ productos, site, base }))
  return {
    name: 'cbm-paginas',
    apply: 'build',
    configResolved(c) { base = c.base; outDir = path.resolve(c.root, c.build.outDir) },
    transformIndexHtml: { order: 'post', handler: (html) => html.replace('<div id="root"></div>', () => `<div id="root">${armar().inicio}</div>`).replace('</head>', () => `${armar().cabeza}</head>`).replaceAll('__PORTADA__', () => `${site}${base}f/img/CBM-ART.jpg`).replaceAll('__INICIO__', () => armar().home) },
    async closeBundle() {
      const { paginas, ps, ls, home } = armar()
      const escribir = (r, t) => { const f = path.join(outDir, r); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t) }
      for (const p of paginas) escribir(p.ruta.endsWith('/') ? `${p.ruta}index.html` : `${p.ruta}.html`, p.html)

      let antes = {}
      if (leerAntes) try { const r = await fetch(`${home}rutas.json`, { signal: AbortSignal.timeout(8000) }); if (r.ok) antes = (await r.json()).rutas; else if (r.status !== 404) throw new Error(`HTTP ${r.status}`) } catch (e) { throw new Error(`No pude leer las direcciones ya publicadas (${e.message}): se detiene para no perder redirecciones`) }
      const { rutas, saltos } = redirecciones(antes, ps, ls)
      escribir('rutas.json', JSON.stringify({ catalogo: huellaCatalogo(productos), rutas }))
      for (const [de, a] of Object.entries(saltos)) escribir(`${de}.html`, `<!doctype html><html lang="es-CO"><head><meta charset="utf-8"><title>Cambió de lugar | ${STORE_NAME}</title><link rel="canonical" href="${home}${a}"><meta http-equiv="refresh" content="0;url=${base}${a}"></head><body><a href="${base}${a}">Continuar</a></body></html>\n`)
      if (base === '/') escribir('_redirects', [...Object.entries(VIEJAS), ...Object.entries(saltos).map(([d, a]) => [`/${d}`, `/${a}`])].map(([d, a]) => `${d} ${a} 301`).join('\n') + '\n')

      const urls = [{ url: home, imagen: `${site}${base}f/img/CBM-ART.jpg` }, ...paginas.filter((p) => p.indexar), { url: `${home}politica-de-datos` }]
      escribir('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.map((u) => `<url><loc>${esc(u.url)}</loc>${u.imagen ? `<image:image><image:loc>${esc(u.imagen)}</image:loc></image:image>` : ''}</url>`).join('\n')}\n</urlset>\n`)
      escribir('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${home}sitemap.xml\n`)
      const pd = path.join(outDir, 'politica-de-datos.html')
      if (fs.existsSync(pd)) fs.writeFileSync(pd, fs.readFileSync(pd, 'utf8').replace('</head>', `<link rel="canonical" href="${home}politica-de-datos">\n</head>`))

      // La misma guardia antisuplantación de la tienda, para las páginas sueltas
      await build({ configFile: false, envFile: false, logLevel: 'error', publicDir: false, define: { 'import.meta.env.VITE_ALERTAS_URL': JSON.stringify(alertas) }, build: { outDir, emptyOutDir: false, target: 'es2020', rolldownOptions: { input: 'src/guardia-paginas.js', output: { entryFileNames: 'guardia.js', format: 'iife' } } } })
    },
  }
}
