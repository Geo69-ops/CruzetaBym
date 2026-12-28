// Plugin de Vite: si esta compilación es una copia (GitHub Pages), cada página dice a Google cuál es la original del dominio.
import fs from 'node:fs'
import path from 'node:path'

export const apuntar = (html, home, canonico) => html.replaceAll(`<link rel="canonical" href="${home}`, `<link rel="canonical" href="${canonico}/`)

export default function copia({ site, canonico }) {
  let home, outDir
  return {
    name: 'cbm-copia',
    apply: 'build',
    configResolved(c) { home = site + c.base; outDir = path.resolve(c.root, c.build.outDir) },
    closeBundle: {
      order: 'post',
      sequential: true,
      handler() {
        if (!canonico) return
        for (const f of fs.readdirSync(outDir, { recursive: true })) {
          if (!f.endsWith('.html')) continue
          const r = path.join(outDir, f)
          fs.writeFileSync(r, apuntar(fs.readFileSync(r, 'utf8'), home, canonico))
        }
      },
    },
  }
}
