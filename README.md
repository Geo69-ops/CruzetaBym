# Cruzeta by M — Tienda 3D (`cruzetabym.com`)

React 18 + Vite 8 + Tailwind 3 · Three.js (`@react-three/fiber` + `drei`) · Framer Motion · Zustand (carrito persistente) · Google Sheets (CSV) como CMS · Pedido por WhatsApp · Hosting estático. Costo: $0.

```bash
npm ci
npm run dev      # http://localhost:5173
npm run build    # genera /dist (lee la hoja si hay URL configurada)
npm test         # reglas del catálogo, función de Cloudflare y Apps Script
```

## 1. Configuración (`src/config/store.js`)

| Constante | Valor |
|---|---|
| `GOOGLE_SHEET_CSV_URL` | URL CSV publicada del Sheet (vacío = usa `FALLBACK_PRODUCTS`) |
| `WHATSAPP_NUMBER` | `57` + celular, sin `+` ni espacios. Ej: `573001234567` |
| `INSTAGRAM_URL` / `INSTAGRAM_HANDLE` | Perfil real |
| `ELFSIGHT_APP_ID` | ID del widget Elfsight (vacío = solo botón) |
| `SHOWROOM.maxPieces` | Piezas en el rollo de la sala de proyección |
| `SHOWROOM.envPreset` | `null` = luces de estudio locales · `'studio'`/`'apartment'` = HDR por CDN |

## 2. Conectar el Google Sheet

1. Crear un Sheet con estas columnas en la fila 1 (o importar `plantilla-productos.csv`):
   `id, nombre, categoria, precio, descripcion, imagen_url, modelo_3d_url, destacado, stock, etiqueta`
2. **Archivo → Compartir → Publicar en la web** → seleccionar la hoja → formato **CSV** → Publicar.
3. Copiar la URL (`.../pub?gid=0&single=true&output=csv`) en `GOOGLE_SHEET_CSV_URL`.
4. Cambios en el Sheet aparecen en la web en ~5 min (caché de Google + `CACHE_TTL_MS`).

Reglas de columnas:

| Columna | Formato |
|---|---|
| `categoria` | Bolsos · Mochilas · Collares · Pulseras · Straps (acepta singular/minúsculas) |
| `precio` | `280000`, `280.000` o `$280.000` |
| `imagen_url` | Enlace normal de Drive (`/file/d/ID/view`) → se convierte solo a `lh3.googleusercontent.com/d/ID`. Archivo compartido como "Cualquier persona con el enlace". |
| `modelo_3d_url` | `/models/archivo.glb` · URL `.glb` con CORS · `placeholder:bolso\|mochila\|collar\|pulsera\|strap` · vacío = marco 3D con la foto |
| `destacado` | `si` / `no` → aparece en el showroom 3D |
| `stock` | número · `0` = Agotado (bloquea compra) · vacío = sin control |
| `etiqueta` | Texto libre: `Edición limitada`, `Nuevo`… |

Fallback 3D en cascada: `.glb` → placeholder → marco con foto → geometría por categoría. Si un recurso falla (404/CORS) la escena no se rompe.

## 3. Modelos 3D (.glb)

- Guardar en `public/models/` y referenciar como `/models/nombre.glb`. **No usar Google Drive para .glb** (bloquea CORS).
- Comprimir con Draco: `npx gltf-pipeline -i in.glb -o out.glb --draco.compressionLevel 10` (objetivo < 2 MB).
- El tamaño se normaliza automáticamente (~1.1 u de alto, apoyado sobre el pedestal).

## 4. Desplegar

- **Hoy:** cada `git push` a `main` publica en GitHub Pages. El flujo instala con `npm ci`, revisa vulnerabilidades y corre las pruebas; si algo falla, no publica.
- **Siguiente:** Cloudflare Workers con archivos estáticos (`wrangler.jsonc`), que agrega cabeceras y la recepción segura de solicitudes. Pasos en [sistema/GUIA-DESPLIEGUE.md](sistema/GUIA-DESPLIEGUE.md).
- Los túneles de prueba sirven siempre la versión compilada (`npm run preview`), nunca `npm run dev`.

## 5. Estructura

```
src/
  config/store.js            ← configuración + productos de respaldo
  services/sheets.js         ← CSV → productos normalizados (+ caché localStorage)
  utils/drive.js             ← enlaces de Drive → lh3
  utils/whatsapp.js          ← mensaje del pedido
  store/cart.js              ← Zustand + persist
  store/ui.js                ← categoría, vista, foco, modales
  components/
    Navbar, Ticker, Catalog, ProductCard, ProductDetail,
    CartDrawer, Instagram, Footer, EditorialHero
    three/
      Showroom.jsx           ← Canvas, pausa fuera de pantalla
      Projection.jsx         ← rollo en espiral, haz de luz y pantalla
      pieces.jsx             ← GLB Draco / placeholders / marco con foto
      ModelViewer.jsx        ← visor 3D del modal
```

## 6. Rendimiento / accesibilidad

- 3D en chunk diferido (no bloquea la carga inicial del catálogo).
- `frameloop` se detiene cuando el showroom sale de pantalla; DPR adaptativo.
- Sombras de contacto horneadas (sin render extra).
- Sin WebGL → vista Catálogo automática. `prefers-reduced-motion` desactiva flotación, autogiro y transiciones.
- Teclado: Esc cierra las ventanas.

## Sala de proyección 3D

- **Idea**: la espiral es el rollo de película; el haz de luz proyecta una pieza a la vez, con su precio y botones. El catálogo va debajo, sobre fondo limpio.
- `src/components/Stage.jsx`: sección de una pantalla, ficha en HTML, reproducción automática (se detiene al elegir a mano), deslizamiento lateral y flechas.
- `src/components/three/Projection.jsx`: rollo, haz, pantalla (transición de enfoque en el shader), reflejo y polvo. Solo la primera pieza destacada con relieve sale de la pantalla en 3D.
- `src/utils/stageLayout.js`: medidas en píxeles. Desde 900 px la ficha va al lado (`wide` en `tailwind.config.js`).
- `src/components/three/photos.js`: miniaturas de 256×320 para el rollo y las últimas 6 fotos grandes en memoria.
- El lienzo se detiene fuera de pantalla o con la pestaña oculta.

## Fotos de producto

Las fotos del catálogo se sirven desde `public/products/` (copias WebP optimizadas del Drive de la marca)
porque Google limita (HTTP 429) las imágenes de Drive enlazadas desde sitios públicos.
`src/config/localPhotos.js` lista los IDs de Drive que tienen copia local; cualquier otra URL de Drive
(p. ej. una foto nueva en la hoja de Google) se sigue cargando desde Drive.

## Publicación (GitHub Pages)

Cada push a `main` ejecuta `.github/workflows/deploy.yml`. Activa una vez:
Settings → Pages → Source: **GitHub Actions**.

La compilación crea una página por pieza y por categoría (`scripts/paginas.js`), el sitemap y las redirecciones. Guía: [sistema/GUIA-SEO.md](sistema/GUIA-SEO.md).
Si agregas fotos, corre `python scripts/fotos-400.py` para crear las versiones de celular.

## Relieves 3D y videos

- `scripts/reliefs.py` genera los relieves 3D giratorios a partir de fotos sin fondo
  (recortes con `rembg`, modelo `birefnet-general-lite`): `public/products/3d/<ID>.webp`
  (color) y `<ID>-d.webp` (volumen), más el manifiesto `src/config/reliefs.js`.
- `public/videos/<ID>.mp4` son clips de producto tomados del Instagram de la marca
  (solo los que muestran la pieza). Se asignan en la columna `video` del catálogo.

## Embeber en Google Sites

En Google Sites: **Insertar → Incorporar → Por URL** y pega
`https://geo69-ops.github.io/CruzetaBym/` (elige "Página completa" si tu versión de
Sites lo ofrece; si no, estira el bloque al alto máximo).

Dentro del iframe la tienda detecta que está embebida: usa scroll nativo (para que la
rueda pase a la página de Sites), guarda el carrito aunque el navegador bloquee el
almacenamiento de terceros, y WhatsApp/Instagram abren en pestaña nueva.

## Fotos en el pedido por WhatsApp

WhatsApp no permite adjuntar imágenes ni esconder enlaces desde un enlace `wa.me` (solo texto). Por eso:

- **Un solo enlace de fotos:** al final del mensaje va `…/CruzetaBym/p?i=cam-lll`, una página con las fotos de todas las piezas del pedido (`dist/p.html`). Además existe una página por pieza en `…/f/<ref>` (p. ej. `/f/cam`). Al compilar, `scripts/share-pages.js` crea esas páginas con la foto y etiquetas Open Graph, así WhatsApp muestra la miniatura. La página tiene un botón que abre la pieza en la tienda (`?p=CBM-XXX`).
- **Hoja de pedido:** el botón "Enviar fotos del pedido" del carrito arma una imagen con todas las piezas (`src/utils/orderSheet.js`). En el celular abre el menú de compartir; en computador la copia y la descarga.

Si agregas un producto nuevo, regenera su miniatura JPEG:

```bash
bun scripts/share-map.mjs | python scripts/share-previews.py
```

## Sistema de pedidos

`sistema/` contiene el Apps Script (captura, inventario y pedidos), sus pruebas y las guías:
[despliegue](sistema/GUIA-DESPLIEGUE.md) y [AppSheet](sistema/GUIA-APPSHEET.md).
Los datos de clientes nunca van en este repositorio ni en `SI_Publico`.
En celular la sala 3D es un carrusel con una sola pieza protagonista (`three/Carousel.jsx`).
