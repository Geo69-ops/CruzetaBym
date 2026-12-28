// Ejecuta los .gs en Node con un Google Sheets simulado en memoria.
import fs from 'node:fs'
import vm from 'node:vm'
import crypto from 'node:crypto'

const encadenable = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => '' : () => encadenable()), apply: () => encadenable() })

class Hoja {
  constructor(n) { this.n = n; this.d = []; this.f = {}; this.max = 1000 }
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

export function montar({ modo = 'REAL', limite = '1000', acceso = 'PRIVATE' } = {}) {
  const libros = { pub: new Libro('Catalogo'), pri: new Libro('Hoja 1') }
  const props = { SI_PUBLICO_ID: 'pub', SI_PRIVADO_ID: 'pri', MODO: modo, LIMITE_MINUTO: limite, CORREO_CEO: 'ceo@prueba.test' }
  const correos = [], registro = [], cache = {}, disparadores = []
  const ctx = vm.createContext({
    console: { log: (m) => registro.push(m), error: (m) => registro.push('ERR ' + m) },
    SpreadsheetApp: { openById: (i) => libros[i], flush() {}, newDataValidation: encadenable },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { props[k] = v } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] ?? null, put: (k, v) => { cache[k] = v } }) },
    ContentService: { createTextOutput: (t) => ({ t, setMimeType() { return this } }), MimeType: { JSON: 'json' } },
    MailApp: { sendEmail: (...a) => correos.push(a) },
    Utilities: { getUuid: () => crypto.randomUUID() },
    DriveApp: { Access: { PRIVATE: 'PRIVATE' }, getFileById: () => ({ getSharingAccess: () => acceso }) },
    ScriptApp: { getProjectTriggers: () => disparadores, newTrigger: (f) => ({ timeBased: () => ({ everyMinutes: () => ({ create: () => disparadores.push({ getHandlerFunction: () => f }) }) }) }) },
  })
  const dir = new URL('../apps-script/', import.meta.url)
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.gs'))) vm.runInContext(fs.readFileSync(new URL(f, dir), 'utf8'), ctx, { filename: f })
  const enviar = (o) => JSON.parse(ctx.doPost({ postData: { contents: typeof o === 'string' ? o : JSON.stringify(o) } }).t)
  return { ...libros, ctx, props, correos, registro, disparadores, enviar }
}

export function solicitud(cambios = {}) {
  const id = cambios.id_solicitud || crypto.randomUUID()
  return {
    id_solicitud: id, codigo: 'SOL-' + id.replace(/-/g, '').slice(0, 6).toUpperCase(), nombre: 'DEMO Ana', celular: '573001234567',
    autoriza_datos: true, version_politica: '2026-12-28', items: [{ id_producto: 'CBM-ART', cantidad: 2 }, { id_producto: 'CBM-LLC', cantidad: 1 }], ...cambios,
  }
}
