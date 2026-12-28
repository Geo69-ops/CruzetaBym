import fs from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import seguridadHtml from './scripts/seguridad-html.js'
import paginas from './scripts/paginas.js'
import copia from './scripts/copia.js'
import sharePages from './scripts/share-pages.js'
import { fotoDe, leerCatalogo } from './scripts/catalogo.mjs'
import { GOOGLE_SHEET_CSV_URL } from './src/config/store.js'
import { LOCAL_PHOTOS } from './src/config/localPhotos.js'
import { fotosDe } from './src/services/catalogRules.js'
import { extractDriveId } from './src/utils/drive.js'

export default defineConfig(async ({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const productos = await leerCatalogo(command === 'build' ? env.VITE_SHEET_CSV_URL || GOOGLE_SHEET_CSV_URL : '', { exigir: !!process.env.EXIGIR_HOJA })
  const site = (env.VITE_SITE_URL || 'https://geo69-ops.github.io').replace(/\/$/, '')
  // Lo que cambia con la hoja va como dato en index.html, no en el código (ver src/utils/datosPagina.js)
  const datos = {
    paginas: productos.filter((p) => fotoDe(p)).map((p) => p.id),
    fotos: [...new Set(productos.flatMap(fotosDe).map(extractDriveId))].filter((id) => id && !LOCAL_PHOTOS.has(id) && fs.existsSync(`public/products/${id}-1200.webp`)),
  }
  const canonico = (env.VITE_CANONICO || '').replace(/\/$/, '')
  return {
    plugins: [react(), seguridadHtml(), { name: 'cbm-datos', apply: 'build', transformIndexHtml: (html) => html.replace('</head>', () => `<script type="application/json" id="cbm-datos">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script></head>`) }, sharePages({ productos, site }), paginas({ productos, site, alertas: env.VITE_ALERTAS_URL, leerAntes: !!process.env.CI }), copia({ site, canonico })],
    build: { target: 'es2020', chunkSizeWarningLimit: 1200 },
  }
})
