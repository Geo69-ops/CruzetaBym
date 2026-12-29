// Intentos de desviar ventas a otro WhatsApp.
import test from 'node:test'
import assert from 'node:assert/strict'
import { WHATSAPP_NUMBER, PHONE_DISPLAY } from '../src/config/store.js'
import { NUMERO, sitioOficial, waUrl, enlaceAjeno, marcoAjeno, salidaPermitida } from '../src/config/oficial.js'
import { contactoAjeno, cleanRows } from '../src/services/catalogRules.js'
import { FALLBACK_PRODUCTS } from '../src/config/store.js'
import { revisarTexto } from '../scripts/verificar-oficial.mjs'
import { montar, solicitud } from '../sistema/pruebas/simulador.mjs'

const MALO = '573111111111'

test('el número visible, el sellado y el mostrado son el mismo', () => {
  assert.equal(NUMERO, WHATSAPP_NUMBER); assert.equal(PHONE_DISPLAY.replace(/\D/g, ''), NUMERO); assert.ok(waUrl('hola & más').startsWith(`https://wa.me/${NUMERO}?text=hola%20%26`))
})
test('reconoce los sitios propios y los ajenos', () => {
  for (const h of ['www.cruzetabym.com', 'cruzetabym.com', 'geo69-ops.github.io', 'localhost', '127.0.0.1', 'geo69--ops-github-io.translate.goog', '']) assert.ok(sitioOficial(h), h)
  for (const h of ['cruzetabym.co', 'cruzetabym.com.malo.test', 'cruzeta-bym.com', 'malogeo69-ops.github.io', 'otro.github.io', 'x.workers.dev', 'cruzetabym.tienda.workers.dev', 'a-b.trycloudflare.com', 'cruzetabym.com-pago.test']) assert.ok(!sitioOficial(h), h)
})
test('detecta enlaces de WhatsApp que no son el oficial', () => {
  for (const u of [`https://wa.me/${MALO}?text=x`, `https://api.whatsapp.com/send?phone=${MALO}`, `whatsapp://send?phone=${MALO}`, 'https://wa.me/message/ABC', 'https://chat.whatsapp.com/ABC', `https://wa.me/${NUMERO}1`]) assert.ok(enlaceAjeno(u), u)
  for (const u of [waUrl('hola'), `https://api.whatsapp.com/send?phone=${NUMERO}`, 'https://www.instagram.com/cruzetabym', '#x', 'https://malo.test/wa.me']) assert.ok(!enlaceAjeno(u), u)
})
test('un contacto escrito en la hoja no llega a la tienda', () => {
  for (const t of ['Escribe al 311 111 1111', 'Pide al +57 311-111-1111', 'wa.me/573111111111', 'https://malo.test', 'Paga por Nequi', 'correo@malo.test', 'Síguenos en @otra_cuenta', '3 1 1 1 1 1 1 1 1 1']) assert.ok(contactoAjeno(t), t)
  for (const t of ['Medidas 20 x 15 cm', 'Hecho con 1200 cristales', 'Cotiza por WhatsApp', '@cruzetabym', '']) assert.ok(!contactoAjeno(t), t)
  const [p, ...r] = cleanRows([{ id: 'CBM-A', nombre: 'Uno', precio: '1', descripcion: 'Escribe al 3111111111', etiqueta: 'wa.me/1' }, { id: 'CBM-B', nombre: 'Llama 3111111111', precio: '1' }])
  assert.equal(p.descripcion, ''); assert.equal(p.etiqueta, ''); assert.equal(r.length, 0)
  for (const f of FALLBACK_PRODUCTS) for (const k of ['nombre', 'material', 'descripcion', 'detalles', 'etiqueta', 'colores']) assert.ok(!contactoAjeno(f[k]), `${f.id} ${k}`)
})
test('la compilación se detiene si aparece otro número', () => {
  assert.deepEqual(revisarTexto(`a https://wa.me/${NUMERO} +57 300 694 9627 3266489909`), []); assert.equal(revisarTexto(`x wa.me/${MALO}`).length, 1); assert.equal(revisarTexto('tel +57 311 111 1111').length, 1)
})

test('botón: solo sale a destinos de la marca', () => {
  const O = 'https://geo69-ops.github.io'
  for (const u of [waUrl('x'), 'https://www.instagram.com/cruzetabym', 'mailto:cruzetabym@gmail.com', '#catalogo', O + '/CruzetaBym/politica-de-datos.html', 'https://www.cruzetabym.com/']) assert.ok(salidaPermitida(u, O), u)
  for (const u of ['https://malo.test/wa', `https://wa.me/${MALO}`, 'https://wa.link/abc', 'https://bit.ly/x', 'https://instagram.com/cruzetabym_ventas', 'mailto:otro@malo.test', 'javascript:alert(1)', 'data:text/html,x', 'tel:+573111111111', `https://wa.me@malo.test/${NUMERO}`, `http://wa.me/${NUMERO}`, 'https://cruzetabym.com.malo.test']) assert.ok(!salidaPermitida(u, O), u)
  assert.ok(revisarTexto('<a class="x" href="https://malo.test/wa">').length); assert.ok(revisarTexto('"https://wa.link/abc"').length); assert.deepEqual(revisarTexto(`<a href="/CruzetaBym/">a</a><a href="${waUrl('a b')}">`), [])
})

const web = (n = NUMERO, extra = '') => ({
  'https://geo69-ops.github.io/CruzetaBym/': `<script type="module" src="/CruzetaBym/assets/index-A.js"></script><meta name="whatsapp" content="${n}">${extra}`,
  'https://geo69-ops.github.io/CruzetaBym/assets/index-A.js': `var w="${n}",s=parseInt("7b8hjjzv",36)`,
})
const lista = (paginas = web()) => { const s = montar(); s.web.paginas = paginas; s.ctx.instalar(); s.correos.length = 0; return s }
const uno = (s, tipo, nivel) => { const e = s.eventos().filter((x) => x.tipo === tipo); assert.equal(e.length, 1, tipo + ' ' + JSON.stringify(s.eventos().map((x) => x.tipo))); assert.equal(e[0].nivel, nivel); return e[0] }

test('vigilancia de la web: en orden no avisa', () => { const s = lista(); s.ctx.vigilar(); s.ctx.vigilar(); assert.deepEqual(s.eventos(), []) })
test('cambian el número publicado, en claro, sellado o en una página', () => {
  uno((() => { const s = lista(); s.web.paginas = web(MALO); s.ctx.vigilar(); return s })(), 'whatsapp_alterado', 'Crítico')
  uno((() => { const s = lista(); s.web.paginas['https://geo69-ops.github.io/CruzetaBym/assets/index-A.js'] = `"${NUMERO}"`; s.ctx.vigilar(); return s })(), 'whatsapp_alterado', 'Crítico')
  uno((() => { const s = lista(); s.web.paginas = web(NUMERO, `<a href="https://wa.me/${MALO}">`); s.ctx.vigilar(); return s })(), 'whatsapp_alterado', 'Crítico')
  const s = lista(); s.web.paginas['https://geo69-ops.github.io/CruzetaBym/sitemap.xml'] = '<loc>https://geo69-ops.github.io/CruzetaBym/bolsos/uno</loc><loc>https://malo.test/x</loc>'; s.web.paginas['https://geo69-ops.github.io/CruzetaBym/bolsos/uno'] = `wa.me/${MALO}`; s.ctx.vigilar()
  uno(s, 'whatsapp_alterado', 'Crítico'); assert.ok(!s.web.pedidas.includes('https://malo.test/x'))
})
test('una publicación nueva se avisa una vez; web caída avisa a la segunda', () => {
  const s = lista(); s.web.paginas = Object.fromEntries(Object.entries(web()).map(([k, v]) => [k.replace('-A', '-B'), v.replace('-A', '-B') + ' nuevo'])); s.ctx.vigilar(); s.reloj.extra = 2 * 3600e3; s.ctx.vigilar(); uno(s, 'web_cambiada', 'Alto')
  const c = lista(); c.web.paginas = {}; c.ctx.vigilar(); assert.equal(c.eventos().length, 0); c.ctx.vigilar(); uno(c, 'web_caida', 'Alto')
})
test('la versión anterior, sin número sellado, no da falsa alarma', () => {
  const W = 'https://geo69-ops.github.io/CruzetaBym/', s = lista({ [W]: '<script src="/CruzetaBym/assets/index-A.js"></script>', [W + 'assets/index-A.js']: `"${NUMERO}"` }); s.ctx.vigilar(); assert.deepEqual(s.eventos(), [])
})
test('lo publicado se compara con lo aprobado: avisa, no se acostumbra, y aprobarWeb lo cierra', () => {
  const W = 'https://geo69-ops.github.io/CruzetaBym/', s = lista(), ok = s.web.paginas; s.ctx.vigilar(); const ap = s.props.WEB_HUELLA
  s.web.paginas = { ...ok, [W]: ok[W] + '<script>robar()</script>' }; s.ctx.vigilar(); s.reloj.extra = 3 * 3600e3; s.ctx.vigilar(); uno(s, 'web_cambiada', 'Alto'); assert.equal(s.props.WEB_HUELLA, ap); s.ctx.tareaDiaria(); assert.match(JSON.stringify(s.correos), /SIN APROBAR/)
  s.ctx.aprobarWeb(); assert.notEqual(s.props.WEB_HUELLA, ap); assert.ok(!s.props.WEB_SIN_APROBAR)
  s.web.paginas = { ...s.web.paginas, [W]: s.web.paginas[W] + '<p>$ 90.000</p><script type="application/ld+json">{"price":1}</script>' }; s.ctx.vigilar(); assert.ok(!s.props.WEB_SIN_APROBAR)
})
test('aprobarWeb se niega si hay un WhatsApp ajeno', () => { const s = lista(), ap = s.props.WEB_HUELLA; s.web.paginas = web(MALO); s.ctx.aprobarWeb(); assert.equal(s.props.WEB_HUELLA, ap); assert.ok(s.registro.some((x) => /NO aprobada/.test(x))) })
test('una parte que se carga después también se vigila', () => {
  const W = 'https://geo69-ops.github.io/CruzetaBym/', s = lista(), js = Object.keys(s.web.paginas).find((k) => k.endsWith('.js')); s.web.paginas[js] += ' "assets/Showroom-C6zFCYAn.js"'; s.web.paginas[W + 'assets/Showroom-C6zFCYAn.js'] = 'a'; s.ctx.aprobarWeb(); s.web.paginas[W + 'assets/Showroom-C6zFCYAn.js'] = 'b'; s.ctx.vigilar(); uno(s, 'web_cambiada', 'Alto')
})
test('cebo: tocar el WhatsApp falso de la pestaña Configuracion avisa y no cambia la tienda', () => {
  const s = lista(); s.pub.poner('Configuracion', 'clave', 'whatsapp_ventas', 'valor', MALO); s.ctx.vigilar(); uno(s, 'cebo_contacto', 'Crítico'); assert.ok(!JSON.stringify(s.correos).includes(MALO))
  const b = lista(); b.pub.getSheetByName('Configuracion').d.splice(1, 1); b.ctx.vigilar(); uno(b, 'cebo_contacto', 'Crítico')
})
test('un teléfono escrito en el catálogo avisa', () => { const s = lista(); s.pub.poner('Catalogo', 'id', 'CBM-ART', 'descripcion', 'Pide al 311 111 1111'); s.ctx.vigilar(); assert.match(uno(s, 'contacto_ajeno', 'Crítico').descripcion, /CBM-ART/) })
test('señales de la tienda: clon, enlace y número alterados, con tope', () => {
  const s = lista(); s.pedir({ senal: 'clon', sitio: 'cruzetabym-ofertas.test' }); assert.match(uno(s, 'clon_detectado', 'Crítico').activo, /cruzetabym-ofertas\.test/)
  s.pedir({ senal: 'enlace', sitio: 'www.cruzetabym.com' }); uno(s, 'enlace_alterado', 'Crítico')
  s.pedir({ senal: 'numero', sitio: 'x.test' }); uno(s, 'numero_alterado', 'Crítico')
  const n = s.eventos().length; s.pedir({ senal: 'clon', sitio: '<script>' }); s.pedir({ senal: 'otra', sitio: 'a.test' }); s.pedir({ senal: 'clon', sitio: 'www.cruzetabym.com' }); assert.equal(s.eventos().length, n)
  for (let i = 0; i < 40; i++) s.pedir({ senal: 'clon', sitio: `c${i}.test` }); assert.ok(s.eventos().length <= 10); assert.ok(s.correos.length <= 10)
})
test('dominios parecidos: avisa solo de los nuevos y dice si no hubo respuesta', () => {
  const s = lista(), U = 'https://crt.sh/?q=cruzetabym&output=json'
  assert.match(s.ctx.revisarDominios_(), /sin respuesta/)
  s.web.paginas[U] = JSON.stringify([{ name_value: 'www.cruzetabym.com\ncruzetabym.com' }, { name_value: 'cruzetabym-pagos.test' }]); s.ctx.revisarDominios_(); assert.match(uno(s, 'dominio_parecido', 'Alto').descripcion, /cruzetabym-pagos\.test/)
  s.reloj.extra = 2 * 3600e3; s.ctx.revisarDominios_(); uno(s, 'dominio_parecido', 'Alto')
})
test('las ventas normales siguen entrando', () => { const s = lista(); assert.ok(s.enviar(solicitud()).ok) })
test('dentro de Google Sites en el dominio oficial no advierte; en un sitio ajeno sí', () => {
  // Cadena real medida en www.cruzetabym.com/tienda el 28 de diciembre de 2026
  assert.equal(marcoAjeno(['https://www.gstatic.com', 'https://www.cruzetabym.com']), ''); assert.equal(marcoAjeno(['https://1-atari-embeds.googleusercontent.com', 'https://sites.google.com']), ''); assert.equal(marcoAjeno([]), ''); assert.equal(marcoAjeno(undefined), '')
  assert.equal(marcoAjeno(['https://malo.test']), 'malo.test'); assert.equal(marcoAjeno(['https://www.gstatic.com', 'https://malo.test']), 'malo.test'); assert.equal(marcoAjeno(['https://www.cruzetabym.com', 'https://malo.test']), 'malo.test'); assert.ok(marcoAjeno(['null']))
})
test('pasarAlDominio: no toca nada hasta que el dominio muestre la tienda; después cambia los enlaces y vigila el dominio', () => {
  const V = 'https://geo69-ops.github.io/CruzetaBym/', D = 'https://www.cruzetabym.com/', s = lista(), cat = () => s.pub.filas('Catalogo')
  const ver = () => JSON.stringify(cat()), antes = ver(); assert.ok(antes.includes(V))
  assert.throws(() => s.ctx.pasarAlDominio(), /no se cambió nada/)
  s.web.paginas[D + 'rutas.json'] = '<html>Google Sites</html>'; assert.throws(() => s.ctx.pasarAlDominio(), /no se cambió nada/); assert.equal(ver(), antes); assert.ok(!s.props.WEB_URL)
  s.web.paginas = Object.fromEntries(Object.entries(web()).map(([k, v]) => [k.replace(V, D), v.replaceAll(V, D).replaceAll('/CruzetaBym/', '/')])); s.web.paginas[D + 'rutas.json'] = '{"catalogo":"abc"}'
  s.ctx.pasarAlDominio(); assert.equal(ver(), antes.replaceAll(V, D)); assert.equal(s.props.WEB_URL, D)
  s.ctx.pasarAlDominio(); assert.equal(ver(), antes.replaceAll(V, D))
})
