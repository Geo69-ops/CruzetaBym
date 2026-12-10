// =============================================================
//  CONFIGURACIÓN DE LA TIENDA · Cruzeta by M
//  Único archivo que necesitas editar para conectar datos.
// =============================================================

export const STORE_NAME = 'Cruzeta by M'

// 1) Google Sheets: Archivo > Compartir > Publicar en la web > (hoja) > CSV
//    Pega aquí la URL que termina en ...output=csv
//    Vacío = usa FALLBACK_PRODUCTS (abajo).
export const GOOGLE_SHEET_CSV_URL = ''

// 2) Contacto (tomado de www.cruzetabym.com)
//    WhatsApp en formato internacional, sin "+" ni espacios.
export const WHATSAPP_NUMBER = '573006949627'
export const PHONE_DISPLAY = '+57 300 694 9627'
export const EMAIL = 'cruzetabym@gmail.com'
export const CITY = 'Valledupar, Colombia'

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
  stageScreens: 7,       // largo del recorrido 3D en pantallas de scroll
  envPreset: null,       // null = luces de estudio locales (sin descargas). O 'studio' | 'apartment' (HDR desde CDN)
}

export const CATEGORIES = ['Todos', 'Bolsos', 'Mochilas', 'Collares', 'Pulseras', 'Straps', 'Casquetes']

export const TICKER_PHRASES = [
  'Diseños únicos, hechos a mano',
  'Cristal de Murano y alta bisutería',
  'Personaliza tu pieza en tus colores',
  'Hecho en Valledupar',
]

// Marca (textos de www.cruzetabym.com/conocenos)
export const BRAND = {
  founder: 'Majo',
  intro: '¡Hola! Soy Majo, psicóloga de profesión y apasionada por la moda.',
  story: [
    'Como psicóloga, me fascina entender cómo pensamos y sentimos; como apasionada de la moda, me encanta celebrar la autoexpresión. Bienvenida a mi espacio, donde ambos mundos se encuentran.',
    'Creé este espacio con un propósito: ayudarte a proyectar tu mejor versión, a través de bolsos, mochilas y straps exclusivos, fusionados con pulseras y collares en cristal de Murano y bisutería de alta calidad.',
  ],
  mission: 'Dotarte de estilo para que proyectes siempre tu mejor versión.',
  vision: 'Ser reconocidos como la marca referente en lujo y estilo con propósito.',
  manifesto: 'La verdadera elegancia es el reflejo de tu seguridad interior.',
  // Bienvenida "Cruzeta muse" (catálogo PDF)
  welcome: [
    'Es un placer tenerte aquí y compartir contigo un poco de nuestro trabajo.',
    'Cada una de nuestras piezas está elaborada con dedicación, cuidando cada detalle para ofrecerte calidad, belleza y durabilidad.',
    'Gracias por tu visita y por valorar lo hecho a mano.',
    'Esperamos que disfrutes explorando nuestros productos tanto como nosotros disfrutamos crearlos para ti.',
  ],
}

// Fotos: Drive público de la marca (solo fotos de producto).
const d = (id) => `https://drive.google.com/file/d/${id}/view`
const many = (...ids) => ids.map(d).join(' | ')

// Columnas: id, nombre, categoria, precio, descripcion, imagen_url, imagenes, modelo_3d_url, destacado, stock, etiqueta
// precio vacío = "Precio a consultar" (se confirma por WhatsApp)
// imagenes = fotos adicionales separadas por " | "
// modelo_3d_url acepta: URL .glb | /models/archivo.glb | placeholder:bolso|mochila|collar|pulsera|strap | vacío (foto)
export const FALLBACK_PRODUCTS = [
  {
    id: 'CBM-VIA', nombre: 'Vianne Petit', categoria: 'Bolsos', precio: '',
    descripcion: 'Tres piezas, tres colores, una misma esencia. Elaborados cuidadosamente en Murano, perfectos para darle brillo a cualquier look.',
    imagen_url: d('16SblkMKmxEKlX9HPwwq3YX0Re5PcRhmo'),
    imagenes: many('1phYPAEpV9pXr4fKw_CA9e_4ZYW1zPPS2', '1p1rERnes0saOteR75-xUumy4xEAnajJd'),
    destacado: 'si', etiqueta: 'Murano',
  },
  {
    id: 'CBM-BIA', nombre: 'Bianca', categoria: 'Bolsos', precio: '',
    descripcion: 'Delicada y perfecta para elevar cualquier look. Una pieza hecha a mano que siempre roba miradas.',
    imagen_url: d('13GfqeFDOAxMMiRJ1LvF80rfi4gdknCip'),
    imagenes: many('1Iu9KBq5BqRxTANL-K9YI3r85-GdZogVt'),
    destacado: 'si', etiqueta: '',
  },
  {
    id: 'CBM-CEL', nombre: 'Celine', categoria: 'Bolsos', precio: '',
    descripcion: 'Ligera, brillante y atemporal. Elaborada en acrílico tipo murano, un material más liviano pero igual de hermoso, con cadena metálica dorada.',
    imagen_url: d('1SlIupbyyBm5c44_MT22BxsAZSF3AfGiw'),
    imagenes: '',
    destacado: 'si', etiqueta: '',
  },
  {
    id: 'CBM-CEB', nombre: 'Celine Blanco', categoria: 'Bolsos', precio: '',
    descripcion: 'Una versión personalizada de la Ref. Celine: doble cadena tejida en blanco. Un diseño que comenzó con dudas y terminó siendo un acierto absoluto.',
    imagen_url: d('1oqKv5cQSp5ZCkZ6vPHxIBmovqOSgB6kj'),
    imagenes: many('1wpZQjLp7TJq4mWO5SOL3m-PSdIw9GQtz', '1HUvO1fvT-s8-wZCqrOF3-1CmL8btDQxP'),
    destacado: 'no', etiqueta: 'Personalizado',
  },
  {
    id: 'CBM-PET', nombre: 'Petit', categoria: 'Bolsos', precio: '',
    descripcion: 'Un accesorio súper tierno y delicado, ideal para cualquier ocasión. Puede realizarse en acrílico, murano o en el material y color que prefieras.',
    imagen_url: d('1-zEUTDe1eCz8BNEoU-gqvvtAr8tu3nEn'),
    imagenes: many('1VfzYo_XHMxWdmpGQx13WkCxPlXSUVi48', '1r0s579KoH0Q14imG4mKOODdbheoK9L2t'),
    destacado: 'no', etiqueta: '',
  },
  {
    id: 'CBM-ART', nombre: 'Artemila', categoria: 'Bolsos', precio: '',
    descripcion: 'Inspirado en el crochet y en el encanto de las piezas artesanales. Un diseño lleno de color para quienes aman lo auténtico y diferente.',
    imagen_url: d('12kyuyJM2iye79nMCKRIY4on87XucJrn-'),
    imagenes: many('11zApU6GheZGP2-UUIG3FMNCi5A0Tw-9r'),
    destacado: 'si', etiqueta: 'Nuevo',
  },
  {
    id: 'CBM-PER', nombre: 'Bolso de Perlas', categoria: 'Bolsos', precio: '',
    descripcion: 'Cada bolso es una obra de arte, hecho con paciencia, amor y dedicación.',
    imagen_url: d('1pn2877BpqnmdSI0SRBwA8J5JI6zAmMNJ'),
    imagenes: '',
    destacado: 'no', etiqueta: '',
  },
  {
    id: 'CBM-LUC', nombre: 'Lucero', categoria: 'Mochilas', precio: '',
    descripcion: 'Mochila elaborada a mano en Murano, inspirada en la tradición que nos identifica. Este diseño combina tres colores, pero puedes ordenarla en los tuyos.',
    imagen_url: d('1_oe0vqSYQeDOtTdqGRsyDSrVCKjr5taU'),
    imagenes: many('1ey8BIoQm-2KWLBBAstJ4L7xGZ4lmP8Gg', '1nOXQUvyvvubiFGUoxROELg_QUr_40iRs'),
    destacado: 'si', etiqueta: 'Personalizable',
  },
  {
    id: 'CBM-LUN', nombre: 'Lucero Negra', categoria: 'Mochilas', precio: '',
    descripcion: 'Nuestra Lucero ahora brilla en negro: una pieza elegante, versátil y hecha a mano con amor.',
    imagen_url: d('1d7u6uptQ0tSHcBTYMWu97Bld6F5dkMRJ'),
    imagenes: many('15TdVEvmvlQeCbeZWSeEfQUUjnSGH4Khn'),
    destacado: 'no', etiqueta: '',
  },
  {
    id: 'CBM-LUT', nombre: 'Lucero Nuevos Tonos', categoria: 'Mochilas', precio: '',
    descripcion: 'La Mochila Lucero en nuevos tonos y con un toque extra de autenticidad: un sello que refleja la marca.',
    imagen_url: d('1XVGdQUvdHKE1Q1VlyRyNdK9EETxCK3kv'),
    imagenes: many('1DrsMTNhaHhiq8gcXxioPRbyGqcRWuXSI'),
    destacado: 'no', etiqueta: '',
  },
  {
    id: 'CBM-GEM', nombre: 'Gemma', categoria: 'Mochilas', precio: '',
    descripcion: 'Una sola esencia, diferentes formas de llevarla. Gemma es nuestra pieza joya, elaborada completamente a mano.',
    imagen_url: d('1skovkPFNDeM6OsRmLFUBwUyAhMrWLN6U'),
    imagenes: many('1cRiLyV9x7_XRdTvfvTOKXEunzgyLWB1I'),
    destacado: 'si', etiqueta: '',
  },
  {
    id: 'CBM-KIA', nombre: 'Kiara', categoria: 'Mochilas', precio: '',
    descripcion: 'Hecha en perla mora con cuentas ábaco moradas, un diseño completamente personalizado. Su dueña quiso algo único para ella, con un llavero a juego.',
    imagen_url: d('15JYz-TdiR9OiJuZVWqFf_TtS7JYtb5hK'),
    imagenes: many('1X_Ei--ajnbz7lu2Y85bg-h38Jg4nACLh', '1QRC7Yvwa5_eH6xkd5HY_UWK3CYc0PqJE'),
    destacado: 'no', etiqueta: 'Personalizado',
  },
  {
    id: 'CBM-TAL', nombre: 'Tália', categoria: 'Collares', precio: '',
    descripcion: 'Una pieza que transforma cualquier look sin esfuerzo. Tiene carácter, movimiento y una presencia que se siente desde el primer momento.',
    imagen_url: d('1x2yMokmKgiwXN36cKW7R1Wkzt7WJ5p3j'),
    imagenes: many('1kwXdqLAcnQSdKeDw2tLjR2TJKSXjUuEj'),
    destacado: 'si', etiqueta: '',
  },
  {
    id: 'CBM-GRA', nombre: 'Gratia', categoria: 'Pulseras', precio: '',
    descripcion: 'Fe que protege, gracia que acompaña. Pulsera de San Benito con cruz, hecha a mano como un recordatorio de que no caminas sola.',
    imagen_url: d('1sbMO_c-Xfrt-pCT6E4mFR7i9w6z-gEJa'),
    imagenes: many('1G7czSTns618LmfiOHcX3wHIUDFVEXBux', '14UCMl-JisNbZev1yCKfleDFAtF0azZ4B', '1qOgyVtNQemdZiWDdeNgRBYBUlbTxDi1R'),
    destacado: 'si', etiqueta: '',
  },
  {
    id: 'CBM-STR', nombre: 'Strap Cruzeta', categoria: 'Straps', precio: '',
    descripcion: 'Tu celular, siempre contigo, pero con estilo. Funcional, delicado y hecho para acompañarte todos los días.',
    imagen_url: d('12nf88fQY7pi6d_Gfda2sZm-tRmOzmLIk'),
    imagenes: many('1hcfAM6Zb6yQU3nfeDPrcYdlKOxefvzns', '1eQ08bsc4Ua8aeQ9_eg7JXIusmmL6DtwZ'),
    destacado: 'si', etiqueta: '',
  },
  {
    id: 'CBM-CAS', nombre: 'Casquette Cruzeta', categoria: 'Casquetes', precio: '',
    descripcion: 'Para mujeres que no pasan desapercibidas, ni quieren hacerlo. Disponible en plata, dorado y rojo.',
    imagen_url: d('1GLXaZRRV7Co5tfCpHjOnQdGDGyqLlVB7'),
    imagenes: many('1iCmYh4eagZ82EzsG5QpCLBz5DXT5WC9U', '1bzCdRCuOjgNYY5D6WgQuaEs9W3pRAvLa'),
    destacado: 'no', etiqueta: '',
  },
]
