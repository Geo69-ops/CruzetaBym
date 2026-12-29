// La tienda no le cuenta al público con qué está hecha ni cómo funciona por dentro.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const INTERNO = /app\s?sheet|cloudflare|apps\s?script|github|hojas? de c[aá]lculo|spreadsheet|google (sheets?|drive|sites)|turnstile|SI_(publico|privado|seguridad)/i
const textoVisible = (h) => h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '').replace(/<(?!!--)[^>]+>/g, '\n')

test('los archivos públicos no nombran las herramientas internas', () => {
  for (const f of fs.readdirSync('public', { recursive: true })) {
    if (!/\.(html|js|css|svg|txt|json)$/.test(f)) continue
    const t = fs.readFileSync(path.join('public', f), 'utf8')
    assert.doesNotMatch(f.endsWith('.html') ? textoVisible(t) : t, INTERNO, f)
  }
})

test('los textos de la tienda tampoco', async () => {
  const T = await import('../src/config/store.js')
  // Se dejan fuera las direcciones técnicas: el navegador las necesita para cargar fotos y catálogo
  const textos = JSON.stringify(Object.entries(T).filter(([k]) => !/URL/.test(k)).map(([, v]) => v)).replace(/https?:[^"\\\s]+/g, '')
  assert.doesNotMatch(textos, INTERNO)
})
