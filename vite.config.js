import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import seguridadHtml from './scripts/seguridad-html.js'
import paginas from './scripts/paginas.js'
import sharePages from './scripts/share-pages.js'
import { fotoDe, leerCatalogo } from './scripts/catalogo.mjs'
import { GOOGLE_SHEET_CSV_URL } from './src/config/store.js'

export default defineConfig(async ({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const productos = await leerCatalogo(command === 'build' ? env.VITE_SHEET_CSV_URL || GOOGLE_SHEET_CSV_URL : '', { exigir: !!process.env.EXIGIR_HOJA })
  const site = (env.VITE_SITE_URL || 'https://geo69-ops.github.io').replace(/\/$/, '')
  return {
    plugins: [react(), seguridadHtml(), sharePages({ productos, site }), paginas({ productos, site, alertas: env.VITE_ALERTAS_URL, leerAntes: !!process.env.CI })],
    define: { __PAGINAS__: JSON.stringify(productos.filter((p) => fotoDe(p)).map((p) => p.id)) },
    build: { target: 'es2020', chunkSizeWarningLimit: 1200 },
  }
})
