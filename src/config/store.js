// =============================================================
//  CONFIGURACIÓN DE LA TIENDA — Cruzeta by M
//  Único archivo que necesitas editar para conectar datos.
// =============================================================

export const STORE_NAME = 'Cruzeta by M'

// 1) Google Sheets: Archivo > Compartir > Publicar en la web > (hoja) > CSV
//    Pega aquí la URL que termina en ...output=csv
//    Vacío = usa FALLBACK_PRODUCTS.
export const GOOGLE_SHEET_CSV_URL = ''

// 2) WhatsApp en formato internacional, sin "+" ni espacios.
export const WHATSAPP_NUMBER = '573000000000'

// 3) Redes
export const INSTAGRAM_URL = 'https://www.instagram.com/cruzetabym'
export const INSTAGRAM_HANDLE = '@cruzetabym'
//    ID del widget Elfsight (vacío = solo botón a Instagram)
export const ELFSIGHT_APP_ID = 'b3bb1931-f0e8-4758-b53a-50ff3842aff5'

// 4) Caché del catálogo en el navegador (ms)
export const CACHE_TTL_MS = 5 * 60 * 1000

// 5) Showroom 3D
export const SHOWROOM = {
  maxPieces: 18,         // piezas en la hélice y la rotonda giratoria (destacados primero)
  autoRotate: true,      // giro lento de la rotonda cuando está en reposo
  stageScreens: 6,       // largo del recorrido 3D en pantallas de scroll
  envPreset: null,       // null = luces de estudio locales (sin descargas). O 'studio' | 'apartment' (HDR desde CDN)
}

export const CATEGORIES = ['Todos', 'Bolsos', 'Mochilas', 'Collares', 'Pulseras', 'Straps']

export const TICKER_PHRASES = [
  'Diseños únicos, hechos a mano',
  'Piezas en edición limitada',
  'Envíos a todo el país',
]

// Columnas: id, nombre, categoria, precio, descripcion, imagen_url, modelo_3d_url, destacado, stock, etiqueta
// modelo_3d_url acepta: URL .glb | /models/archivo.glb | placeholder:bolso|mochila|collar|pulsera|strap | vacío (marco con foto)
export const FALLBACK_PRODUCTS = [
  {
    id: 'CBM-001', nombre: 'Bolso Aurora', categoria: 'Bolsos', precio: '280000',
    descripcion: 'Bolso estructurado en cuero curtido al vegetal, herrajes dorados y costura a mano. Interior forrado en lino.',
    imagen_url: 'https://drive.google.com/file/d/16SblkMKmxEKlX9HPwwq3YX0Re5PcRhmo/view',
    modelo_3d_url: 'placeholder:bolso', destacado: 'si', stock: '3', etiqueta: 'Edición limitada',
  },
  {
    id: 'CBM-002', nombre: 'Mochila Sierra', categoria: 'Mochilas', precio: '320000',
    descripcion: 'Mochila de uso diario tejida a mano, correas ajustables y bolsillo frontal con cierre.',
    imagen_url: 'https://lh3.googleusercontent.com/d/1X_Ei--ajnbz7lu2Y85bg-h38Jg4nACLh',
    modelo_3d_url: '', destacado: 'si', stock: '5', etiqueta: '',
  },
  {
    id: 'CBM-003', nombre: 'Collar Luna de Bronce', categoria: 'Collares', precio: '145000',
    descripcion: 'Cadena fina con dije martillado a mano. Baño en oro de 18k, hipoalergénico.',
    imagen_url: 'https://lh3.googleusercontent.com/d/1x2yMokmKgiwXN36cKW7R1Wkzt7WJ5p3j',
    modelo_3d_url: 'placeholder:collar', destacado: 'si', stock: '8', etiqueta: 'Nuevo',
  },
  {
    id: 'CBM-004', nombre: 'Pulsera Trenza Dorada', categoria: 'Pulseras', precio: '85000',
    descripcion: 'Pulsera trenzada en hilo encerado con aro dorado. Ajustable.',
    imagen_url: 'https://lh3.googleusercontent.com/d/1qOgyVtNQemdZiWDdeNgRBYBUlbTxDi1R',
    modelo_3d_url: 'placeholder:pulsera', destacado: 'si', stock: '12', etiqueta: '',
  },
  {
    id: 'CBM-005', nombre: 'Strap Cruzeta Signature', categoria: 'Straps', precio: '120000',
    descripcion: 'Correa intercambiable tejida a mano con mosquetones dorados. Compatible con la mayoría de bolsos.',
    imagen_url: 'https://lh3.googleusercontent.com/d/1hcfAM6Zb6yQU3nfeDPrcYdlKOxefvzns',
    modelo_3d_url: '', destacado: 'si', stock: '6', etiqueta: 'Edición limitada',
  },
  {
    id: 'CBM-006', nombre: 'Bolso Mini Cruzeta', categoria: 'Bolsos', precio: '240000',
    descripcion: 'Versión mini del clásico Cruzeta, ideal para noche. Cadena dorada desmontable.',
    imagen_url: 'https://lh3.googleusercontent.com/d/13_1728RNFHYSfJiKlSz0x6gXnIUD2ePD',
    modelo_3d_url: '', destacado: 'no', stock: '0', etiqueta: '',
  },
]
