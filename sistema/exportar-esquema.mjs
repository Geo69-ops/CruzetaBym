// Imprime en JSON las tablas ya instaladas y su esquema: lo usa respaldo.py
import { montar } from './pruebas/simulador.mjs'
const s = montar(); s.ctx.instalar()
const hojas = (l) => l.h.map((h) => ({ nombre: h.n, filas: h.d }))
process.stdout.write(JSON.stringify({ publico: hojas(s.pub), privado: hojas(s.pri), esquema: { ...s.ctx.ESQUEMA.SI_Publico, ...s.ctx.ESQUEMA.SI_Privado }, listas: s.ctx.LISTAS }))
