// Ejecuta los .gs en Node con un Google Sheets simulado en memoria.
import fs from 'node:fs'
import vm from 'node:vm'
import crypto from 'node:crypto'

const encadenable = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => '' : () => encadenable()), apply: () => encadenable() })

class Hoja {
  constructor(n) { this.n = n; this.d = []; this.f = {}; this.p = []; this.max = 1000 }
  getProtections() { return this.p } deleteRow(n) { this.d.splice(n - 1, 1) }
  getName() { return this.n } setName(n) { this.n = n }
  getLastRow() { return this.d.length } getLastColumn() { return Math.max(0, ...this.d.map((r) => r.length)) }
  getMaxRows() { return this.max } insertRowsAfter(_, n) { this.max += n } setFrozenRows() {}
  getRange(r, c, nr = 1, nc = 1) {
    const h = this
    if (typeof r === 'string') return {}
    if (r + nr - 1 > h.max) throw new Error('fuera de la hoja')
    const rango = {
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => h.d[r - 1 + i]?.[c - 1 + j] ?? '')),
      setValues: (v) => { v.forEach((fila, i) => fila.forEach((x, j) => {
        if (h.falla) throw new Error('corte simulado')
        const y = r - 1 + i, k = c - 1 + j
        while (h.d.length <= y) h.d.push([])
        while (h.d[y].length <= k) h.d[y].push('')
        // Como Sheets: "=..." es fórmula y un texto numérico se vuelve número salvo formato texto
        if (typeof x === 'string' && x[0] === '=') x = '#FORMULA'
        else if (typeof x === 'string' && /^\d+$/.test(x) && h.f[`${y},${k}`] !== '@') x = Number(x)
        h.d[y][k] = x
      })); return rango },
      setValue: (x) => rango.setValues([[x]]),
      setNumberFormats: (v) => { v.forEach((fila, i) => fila.forEach((x, j) => { h.f[`${r - 1 + i},${c - 1 + j}`] = x })); return rango },
      getFormulas: () => rango.getValues().map((f) => f.map((x) => (x === '#FORMULA' ? '=X' : ''))),
      protect: () => { const p = { desc: '', setDescription(d) { p.desc = d; return p }, getDescription: () => p.desc, getEditors: () => [], removeEditors() {}, canDomainEdit: () => false }; h.p.push(p); return p },
      setNumberFormat: () => rango, setFontWeight: () => rango, setBackground: () => rango, setDataValidation: () => rango,
    }
    return rango
  }
}
class Libro {
  constructor(primera) { this.h = [new Hoja(primera)] }
  getSheetByName(n) { return this.h.find((x) => x.n === n) || null }
  insertSheet(n) { const x = new Hoja(n); this.h.push(x); return x }
  setSpreadsheetLocale(v) { this.locale = v } setSpreadsheetTimeZone(v) { this.tz = v }
  filas(n) { const [c, ...r] = this.getSheetByName(n).d; return r.map((x) => Object.fromEntries(c.map((k, i) => [k, x[i] ?? '']))) }
  poner(n, clave, id, campo, valor) { const h = this.getSheetByName(n), c = h.d[0]; const f = h.d.find((x) => x[c.indexOf(clave)] === id); f[c.indexOf(campo)] = valor }
}

class Archivo {
  constructor(id, nombre, acceso) { Object.assign(this, { id, nombre, acceso, editores: [], papelera: false }) }
  getId() { return this.id } getName() { return this.nombre } getSharingAccess() { return this.acceso } setSharing(a, p) { if (this.falla || (p === 'NONE' && a !== 'ANYONE')) throw new Error('Argumento no válido'); this.acceso = a } // como Google
  getEditors() { return this.editores.map((e) => ({ getEmail: () => e })) } getViewers() { return [] } setTrashed(v) { this.papelera = v }
}
const iterar = (l) => { let i = 0; return { hasNext: () => i < l.length, next: () => l[i++] } }

export function montar({ modo = 'REAL', limite = '1000', acceso = 'PRIVATE', extra = {} } = {}) {
  const libros = { pub: new Libro('Catalogo'), pri: new Libro('Hoja 1') }
  const props = { SI_PUBLICO_ID: 'pub', SI_PRIVADO_ID: 'pri', MODO: modo, LIMITE_MINUTO: limite, CORREO_CEO: 'ceo@prueba.test', ...extra }
  const correos = [], registro = [], cache = {}, disparadores = [], telegramas = [], reloj = { extra: 0 }, ahora = () => Date.now() + reloj.extra
  const archivos = { pub: new Archivo('pub', 'SI_Publico', acceso), pri: new Archivo('pri', 'SI_Privado', acceso) }, copias = []
  const carpeta = { getId: () => 'copias', getSharingAccess: () => 'PRIVATE', getFiles: () => iterar(copias.filter((c) => !c.papelera)), getFilesByName: (n) => iterar(copias.filter((c) => !c.papelera && c.nombre === n)) }
  for (const a of Object.values(archivos)) a.makeCopy = (nombre) => {
    const id = 'copia' + copias.length, l = new Libro('x'); l.h = libros[a.id].h.map((h) => Object.assign(new Hoja(h.n), { d: h.d.map((r) => [...r]) })); libros[id] = l
    const c = new Archivo(id, nombre, 'PRIVATE'); copias.push(c); return c
  }
  // Carpetas junto a SI_Publico: { Catalogo_Images: { 'a.jpg': 'image/jpeg' } }
  const drive = {}, fotos = {}
  archivos.pub.getParents = () => iterar([{ getFoldersByName: (d) => iterar(drive[d] ? [{ getFiles: () => iterar(Object.keys(fotos).filter((k) => k.startsWith(d + '/')).map((k) => fotos[k])), getFilesByName: (n) => iterar(drive[d][n] ? [(fotos[`${d}/${n}`] ??= Object.assign(new Archivo('ID_' + n, n, 'PRIVATE'), { getMimeType: () => drive[d][n] }))] : []) }] : []) }])
  const W = 'https://geo69-ops.github.io/CruzetaBym/', web = { pedidas: [], paginas: { [W]: '<script src="/CruzetaBym/assets/index-0.js"></script>', [W + 'assets/index-0.js']: '"573006949627" "7b8hjjzv"' } }
  const ctx = vm.createContext({
    console: { log: (m) => registro.push(m), error: (m) => registro.push('ERR ' + m) },
    SpreadsheetApp: { openById: (i) => libros[i], flush() {}, ProtectionType: { RANGE: 'r' }, create: () => { libros.seg = new Libro('Hoja 1'); return { getId: () => 'seg' } }, newDataValidation: encadenable },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { props[k] = v }, deleteProperty: (k) => { delete props[k] } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => (cache[k] && cache[k][1] > ahora() ? cache[k][0] : null), put: (k, v, s) => { if (s > 21600 || k.length > 250 || typeof v !== 'string') throw new Error('caché'); cache[k] = [v, ahora() + s * 1000] } }) },
    ContentService: { createTextOutput: (t) => ({ t, setMimeType() { return this } }), MimeType: { JSON: 'json' } },
    MailApp: { sendEmail: (...a) => correos.push(a) },
    Utilities: {
      getUuid: () => crypto.randomUUID(), Charset: { UTF_8: 'u' },
      computeHmacSha256Signature: (t, k) => [...crypto.createHmac('sha256', k).update(t, 'utf8').digest()].map((b) => (b > 127 ? b - 256 : b)), // con signo, como Google
      formatDate: (d, _, f) => { const x = new Date(d.getTime() - 5 * 3600e3).toISOString(); return f === 'yyyy-MM-dd' ? x.slice(0, 10) : x.slice(0, 19).replace('T', ' ') },
    },
    UrlFetchApp: {
      fetch: (u, o) => { telegramas.push(JSON.parse(o.payload)) },
      fetchAll: (l) => l.map(({ url }) => { web.pedidas.push(url); const t = web.paginas[url]; return { getResponseCode: () => (t === undefined ? 404 : 200), getContentText: () => t ?? '' } }),
    },
    DriveApp: { Access: { PRIVATE: 'PRIVATE', ANYONE_WITH_LINK: 'ANYONE_WITH_LINK' }, Permission: { NONE: 'NONE', VIEW: 'VIEW' }, getFileById: (i) => archivos[i], createFolder: () => carpeta, getFolderById: () => carpeta },
    ScriptApp: { getProjectTriggers: () => disparadores, newTrigger: (f) => { const c = { create: () => disparadores.push({ getHandlerFunction: () => f }) }; for (const k of ['timeBased', 'everyMinutes', 'everyHours', 'everyDays', 'atHour', 'inTimezone']) c[k] = () => c; return c } },
    __ahora: ahora,
  })
  vm.runInContext('{ const R = Date; Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(__ahora()) } static now() { return __ahora() } } }', ctx)
  const dir = new URL('../apps-script/', import.meta.url)
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.gs'))) vm.runInContext(fs.readFileSync(new URL(f, dir), 'utf8'), ctx, { filename: f })
  const enviar = (o) => JSON.parse(ctx.doPost({ postData: { contents: typeof o === 'string' ? o : JSON.stringify(o) } }).t)
  const eventos = () => libros.seg.filas('Eventos')
  const firmar = (cuerpo, { secreto = props.FIRMA_SECRETO, ts = String(ahora()), nonce = crypto.randomBytes(16).toString('hex'), ip = '203.0.113.7', pais = 'CO' } = {}) => {
    const c = typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo)
    return { ts, nonce, ip, pais, cuerpo: c, firma: crypto.createHmac('sha256', secreto).update([ts, nonce, ip, pais, c].join('.')).digest('hex') }
  }
  const pedir = (parameter = {}) => JSON.parse(ctx.doGet({ parameter }).t)
  return { ...libros, drive, fotos, ctx, props, correos, registro, disparadores, enviar, telegramas, web, archivos, copias, reloj, eventos, firmar, pedir }
}

export function solicitud(cambios = {}) {
  const id = cambios.id_solicitud || crypto.randomUUID()
  return {
    id_solicitud: id, codigo: 'SOL-' + id.replace(/-/g, '').slice(0, 6).toUpperCase(), nombre: 'DEMO Ana', celular: '573001234567',
    autoriza_datos: true, version_politica: '2026-12-28', items: [{ id_producto: 'CBM-ART', cantidad: 2 }, { id_producto: 'CBM-LLC', cantidad: 1 }], ...cambios,
  }
}
