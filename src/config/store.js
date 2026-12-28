// =============================================================
//  CONFIGURACIÓN DE LA TIENDA · Cruzeta by M
//  Único archivo que necesitas editar para conectar datos.
// =============================================================

export const STORE_NAME = 'Cruzeta by M'

// 1) Google Sheets: Archivo > Compartir > Publicar en la web > (hoja) > CSV
//    Pega aquí la URL que termina en ...output=csv
//    Vacío = usa FALLBACK_PRODUCTS (abajo).
export const GOOGLE_SHEET_CSV_URL = import.meta.env?.VITE_SHEET_CSV_URL ?? ''

//    Registro de solicitudes: URL de la Web App de Apps Script (termina en /exec).
//    Vacío = el pedido solo va por WhatsApp. Ver sistema/GUIA-DESPLIEGUE.md
export const LEADS_URL = import.meta.env?.VITE_LEADS_URL ?? ''
//    Dirección /exec completa de Apps Script para avisos de suplantación (sin datos de clientes). Vacío = sin avisos.
export const ALERTAS_URL = import.meta.env?.VITE_ALERTAS_URL ?? ''
//    Clave pública del widget Turnstile (Cloudflare). Vacío = sin verificación. Va junto con LEADS_URL = '/api/solicitud'
export const TURNSTILE_SITE_KEY = import.meta.env?.VITE_TURNSTILE_SITE_KEY ?? ''
//    Fecha de la política de datos vigente: debe coincidir con public/politica-de-datos.html
export const POLICY_VERSION = '2026-12-28'

// 2) Contacto (tomado de www.cruzetabym.com)
//    WhatsApp en formato internacional, sin "+" ni espacios. Va sellado en config/oficial.js: cambiarlo solo aquí no tiene efecto y dispara una alerta.
export const WHATSAPP_NUMBER = '573006949627'
export const PHONE_DISPLAY = '+57 300 694 9627'
export const EMAIL = 'cruzetabym@gmail.com'
export const CITY = 'Valledupar, Colombia'

// 3) Redes
export const INSTAGRAM_URL = 'https://www.instagram.com/cruzetabym'
export const INSTAGRAM_HANDLE = '@cruzetabym'
//    Widget Elfsight: vacío lo oculta. El ID que se muestra está en public/instagram.html
export const ELFSIGHT_APP_ID = 'b3bb1931-f0e8-4758-b53a-50ff3842aff5'

// 4) Caché del catálogo en el navegador (ms)
export const CACHE_TTL_MS = 5 * 60 * 1000

// 5) Showroom 3D
export const SHOWROOM = {
  maxPieces: 40,         // piezas en el rollo de la sala de proyección
  envPreset: null,       // null = luces de estudio locales (sin descargas). O 'studio' | 'apartment' (HDR desde CDN)
}

// Filtros del navbar: cada grupo reúne categorías del catálogo
export const NAV_GROUPS = {
  Todos: null,
  Bolsos: ['Bolsos', 'Mochilas'],
  Accesorios: ['Accesorios', 'Collares', 'Pulseras'],
  Straps: ['Straps'],
  Casquettes: ['Casquettes'],
}
export const CATEGORIES = Object.keys(NAV_GROUPS)

export const TICKER_PHRASES = [
  'Diseños únicos, hechos a mano',
  'Cristal tipo murano y alta bisutería',
  'Personaliza tu pieza en tus colores',
  'Tejido a mano, sin prisa',
  'Envíos a toda Colombia y otros países',
]

// Marca (textos de www.cruzetabym.com/conocenos)
export const BRAND = {
  founder: 'Majo',
  intro: '¡Hola! Soy Majo, psicóloga de profesión y apasionada por la moda.',
  story: [
    'Como psicóloga, me fascina entender cómo pensamos y sentimos; como apasionada de la moda, me encanta celebrar la autoexpresión. Bienvenida a mi espacio, donde ambos mundos se encuentran.',
    'Creé este espacio con un propósito: ayudarte a proyectar tu mejor versión, a través de bolsos, mochilas y straps exclusivos, fusionados con pulseras y collares en cristal tipo murano y bisutería de alta calidad.',
  ],
  // Misión y visión: catálogo oficial (PDF)
  mission: 'Combinar el arte del trabajo manual con un diseño limpio, elegante y duradero, para que cada persona encuentre en nuestras creaciones algo más que un accesorio: un reflejo del esfuerzo y la dedicación detrás de cada detalle.',
  vision: 'Seguir creciendo paso a paso, construyendo una marca reconocida por la calidad, la coherencia y el amor con el que se trabaja. Que cada cliente nos recuerde por nuestro buen hacer, la confianza que transmitimos y el valor real de lo artesanal.',
  manifesto: 'La verdadera elegancia es el reflejo de tu seguridad interior.',
  // Bienvenida "Cruzeta muse" (catálogo PDF)
  welcome: [
    'Es un placer tenerte aquí y compartir contigo un poco de nuestro trabajo.',
    'Cada una de nuestras piezas está elaborada con dedicación, cuidando cada detalle para ofrecerte calidad, belleza y durabilidad.',
    'Gracias por tu visita y por valorar lo hecho a mano.',
    'Esperamos que disfrutes explorando nuestros productos tanto como nosotros disfrutamos crearlos para ti.',
  ],
}

// Compra, personalización, envíos y cambios (catálogo oficial PDF)
export const PURCHASE_STEPS = [
  { title: 'Elige tu diseño', text: 'Selecciona uno de nuestros diseños de referencia o envíanos tu propio diseño personalizado.' },
  { title: 'Confirma tu pedido', text: 'Abona el 50% para reservar tu bolso y empezar la elaboración.' },
  { title: 'Hecho a mano', text: 'Tejemos tu pieza a mano, cuenta por cuenta. La elaboración toma alrededor de 5 días hábiles, según la fecha y la disponibilidad: ese tiempo es lo que la hace única.' },
  { title: 'Envío', text: 'Envíos nacionales en 3 a 5 días hábiles según ciudad y transportadora. Te acompañamos en todo el proceso.' },
]

// Franja de confianza (debajo del catálogo)
export const TRUST = [
  { title: 'Asesoría personalizada', text: 'Te ayudamos a elegir o diseñar tu pieza por WhatsApp.' },
  { title: 'Envíos a toda Colombia y otros países', text: 'En Colombia llega en 3 a 5 días hábiles según ciudad y transportadora. A otros países lo cotizamos por WhatsApp.' },
]

// "Hecho a mano, en cifras": solo datos reales. La cifra grande se cuenta sola desde el catálogo.
export const HANDMADE_FACTS = [
  { value: '100 %', text: 'tejido a mano, cuenta por cuenta.' },
  { value: '5 días hábiles', text: 'de elaboración, aproximadamente, según fecha y disponibilidad.' },
  { value: '50 %', text: 'para reservar tu pieza y empezar a tejerla.' },
]

// Sellos "¿Por qué Cruzeta?"
export const SEALS = [
  { title: 'Hecha a mano', text: 'Cada pieza se teje una por una.' },
  { title: 'A tu gusto', text: 'Muchas piezas se personalizan en tus colores.' },
  { title: 'Pocas unidades', text: 'No hay dos exactamente iguales.' },
]

// Montones de fotos por colección (`name` = grupo de NAV_GROUPS).
// Fotos: ID de Drive o de public/products. Solo producto: sin personas ni manos.
const photo = (id) => `https://drive.google.com/file/d/${id}/view`
export const COLLECTION_STACKS = [
  { name: 'Bolsos', photos: ['1-zEUTDe1eCz8BNEoU-gqvvtAr8tu3nEn', 'pdf-p16-00', '12kyuyJM2iye79nMCKRIY4on87XucJrn-', 'pdf-p18-01', '15JYz-TdiR9OiJuZVWqFf_TtS7JYtb5hK', 'pdf-p12-00'].map(photo) },
  { name: 'Accesorios', photos: ['pdf-p27-01', 'pdf-p25-01', 'pdf-p26-02', '1x2yMokmKgiwXN36cKW7R1Wkzt7WJ5p3j', 'pdf-p25-03'].map(photo) },
  { name: 'Straps', photos: ['12nf88fQY7pi6d_Gfda2sZm-tRmOzmLIk', 'pdf-p23-01', 'pdf-p23-02', '1hcfAM6Zb6yQU3nfeDPrcYdlKOxefvzns'].map(photo) },
  { name: 'Casquettes', photos: ['pdf-p24-01', 'pdf-p24-02', 'pdf-p24-03'].map(photo) },
]

// Sin certificado de origen no se puede afirmar que el cristal viene de Murano, Italia
export const NOTA_MURANO = 'Cuentas de cristal tipo murano'
export const esMurano = (material) => /murano/i.test(material ?? '')

// Preguntas frecuentes (se suman a las políticas en la misma sección)
export const FAQ = [
  {
    title: '¿Cuánto tarda mi pieza?',
    body: [
      'La elaboración toma alrededor de 5 días hábiles, según la fecha del pedido y la disponibilidad del taller. Luego el envío nacional tarda de 3 a 5 días hábiles.',
    ],
  },
  {
    title: '¿Cómo hago mi pedido?',
    body: [
      'Agrega tus piezas al carrito y envía el pedido por WhatsApp, o escríbenos directamente. Reservas con el 50% y comenzamos la elaboración.',
    ],
  },
  {
    title: '¿Por qué cada pieza es un poco distinta?',
    body: [
      'Porque se teje a mano, cuenta por cuenta. Las ligeras variaciones hacen parte del proceso artesanal y hacen tu pieza única.',
    ],
  },
  {
    title: '¿Qué es el murano de nuestras piezas?',
    body: [
      'Así llamamos a las cuentas de cristal tipo murano con las que tejemos. El nombre describe el estilo del cristal: no certificamos que provenga de la isla de Murano, en Italia.',
    ],
  },
]

export const POLICIES = [
  {
    title: 'Personalización',
    body: [
      'Todos nuestros bolsos pueden personalizarse para reflejar tu estilo y esencia. Escríbenos por Instagram o WhatsApp.',
      'Definimos juntas color, tamaño, material y tipo de asa según tu preferencia y la disponibilidad. Al acordar los detalles se confirma el pedido y comenzamos la elaboración artesanal.',
      'Cada bolso personalizado es una creación única, pensada especialmente para ti.',
    ],
  },
  {
    title: 'Envíos',
    body: [
      'La elaboración toma alrededor de 5 días hábiles, según la fecha del pedido y la disponibilidad del taller. Cada pieza se teje a mano: su valor está en el tiempo que toma hacerla. Al terminarla, se realiza el envío.',
      'Los envíos nacionales tardan de 3 a 5 días hábiles, según la ciudad de destino y la transportadora.',
      'También enviamos a otros países. El costo y el tiempo dependen del destino: los cotizamos por WhatsApp antes de confirmar el pedido.',
      'Cruzeta no se hace responsable por retrasos de la transportadora, pero te acompañamos durante todo el envío.',
    ],
  },
  {
    title: 'Cambios y devoluciones',
    body: [
      'Aplican únicamente por fallas de elaboración, dentro de los 8 días posteriores a la entrega y con el producto en su estado original. No realizamos devolución de dinero.',
      'Si confirmamos una falla de elaboración, la reparación es gratuita. Los costos de envío del proceso corren por cuenta del cliente; recomendamos envíos con número de guía.',
      'Para iniciar: escríbenos por Instagram o WhatsApp con fotografías claras y una breve descripción del caso.',
      'Las ligeras variaciones hacen parte del proceso artesanal y de la identidad de la marca.',
    ],
  },
]

// Fotos: Drive de la marca y catálogo PDF (solo fotos de producto).
const img = (x) => (x.startsWith('pdf-') ? `products/${x}-1200.webp` : `https://drive.google.com/file/d/${x}/view`)
const many = (...xs) => xs.map(img).join(' | ')

// Columnas: id, nombre, categoria, precio, material, detalles, descripcion, imagen_url, imagenes, video, modelo_3d_url, destacado, stock, etiqueta, colores, personalizacion
// colores = colores disponibles separados por " | " (se muestran "sujetos a disponibilidad"); vacío = sin selector
// personalizacion = "letras" para que el carrito pida las letras a elaborar
// video = clips del producto (Instagram) en /public/videos, separados por " | "
// precio vacío = "Precio a consultar" · detalles = viñetas separadas por " · "
// imagenes = fotos adicionales separadas por " | "
export const FALLBACK_PRODUCTS = [
  { id: 'CBM-ART', nombre: 'Artemila', categoria: 'Bolsos', precio: 250000, material: 'Murano', detalles: 'Forro interno incluido',
    descripcion: 'Inspirado en el crochet y en el encanto de las piezas artesanales. Un diseño lleno de color, para quienes aman lo auténtico y diferente.',
    imagen_url: img('12kyuyJM2iye79nMCKRIY4on87XucJrn-'), imagenes: many('pdf-p21-00', 'pdf-p21-01', '11zApU6GheZGP2-UUIG3FMNCi5A0Tw-9r'), destacado: 'si', etiqueta: '' },
  { id: 'CBM-VIL', nombre: 'Vianne Luxe', categoria: 'Bolsos', precio: 170000, material: 'Murano', detalles: 'Incluye dos cadenas: artesanal y metálica · Cadenas adicionales a tu gusto · Forro interno incluido',
    descripcion: 'La versión más amplia de Vianne, pensada para llevar un poco más contigo sin perder elegancia. Elaborada en murano, conserva la esencia artesanal de la referencia y guarda más esenciales.',
    imagen_url: img('pdf-p12-00'), imagenes: many('pdf-p12-01'), destacado: 'si', etiqueta: '' },
  { id: 'CBM-VIP', nombre: 'Vianne Petite', categoria: 'Bolsos', precio: 130000, material: 'Murano', detalles: 'Incluye dos cadenas: artesanal y larga metálica · Cadenas adicionales a pedido · Forro interno adicional',
    descripcion: 'Mini bag elaborado en murano, ideal para quienes aman los accesorios sutiles pero con carácter. Tres colores, una misma esencia.',
    imagen_url: img('16SblkMKmxEKlX9HPwwq3YX0Re5PcRhmo'), imagenes: many('1phYPAEpV9pXr4fKw_CA9e_4ZYW1zPPS2', '1p1rERnes0saOteR75-xUumy4xEAnajJd', 'pdf-p11-01'), video: 'videos/CBM-VIP.mp4 | videos/CBM-VIP-2.mp4', destacado: 'si', etiqueta: 'Bestseller' },
  { id: 'CBM-ECL', nombre: 'Éclat', categoria: 'Bolsos', precio: 125000, material: 'Plastimetal y acrílico', detalles: 'Incluye cadena metálica · Forro interno adicional: $5.000',
    descripcion: 'Refleja una elegancia contemporánea que no pasa desapercibida.',
    imagen_url: img('pdf-p05-00'), imagenes: many('pdf-p05-01'), destacado: 'si', etiqueta: '' },
  { id: 'CBM-SIE', nombre: 'Sienna', categoria: 'Bolsos', precio: 155000, material: 'Murano', detalles: 'Incluye dos cadenas: artesanal y metálica · Forro interno incluido',
    descripcion: 'Un diseño artesanal que resalta por su elegancia y sutileza. Lleva con comodidad un celular pequeño y tus esenciales diarios (labial, llaves o tarjetas) con una apariencia delicada y equilibrada.',
    imagen_url: img('pdf-p14-00'), imagenes: many('pdf-p14-01'), destacado: 'si', etiqueta: '' },
  { id: 'CBM-CEL', nombre: 'Celine', categoria: 'Bolsos', precio: 100000, material: 'Acrílico', detalles: 'Incluye cadena metálica · Forro interno funcional · Personalizable en cualquier color o combinación',
    descripcion: 'Bolso elaborado en acrílico, diseñado para llevar el celular y otros esenciales con comodidad. Disponible en cualquier color o combinación.',
    imagen_url: img('pdf-p16-00'), imagenes: many('1SlIupbyyBm5c44_MT22BxsAZSF3AfGiw', 'pdf-p16-01', 'pdf-p16-02', 'pdf-v-celcafe', '1oqKv5cQSp5ZCkZ6vPHxIBmovqOSgB6kj'), video: 'videos/CBM-CEL.mp4', destacado: 'si', etiqueta: 'Personalizable' },
  { id: 'CBM-BIA', nombre: 'Bianca', categoria: 'Bolsos', precio: 132000, material: 'Acrílico', detalles: 'Personalizable en colores y material · Forro interno adicional: $5.000',
    descripcion: 'Bolso elaborado artesanalmente en acrílico, con un diseño luminoso y sofisticado que eleva cualquier look. Una pieza única que se adapta a tu estilo y esencia.',
    imagen_url: img('13GfqeFDOAxMMiRJ1LvF80rfi4gdknCip'), imagenes: many('1Iu9KBq5BqRxTANL-K9YI3r85-GdZogVt'), destacado: 'si', etiqueta: '' },
  { id: 'CBM-KIA', nombre: 'Kiara', categoria: 'Bolsos', precio: 145000, material: 'Perla mora', detalles: 'Incluye llavero decorativo · Forro interno incluido · Personalizable en colores o combinaciones',
    descripcion: 'Bolso elaborado en perla mora, con un diseño artesanal que destaca por la delicadeza de sus formas y la armonía de sus detalles.',
    imagen_url: img('15JYz-TdiR9OiJuZVWqFf_TtS7JYtb5hK'), imagenes: many('1X_Ei--ajnbz7lu2Y85bg-h38Jg4nACLh', '1QRC7Yvwa5_eH6xkd5HY_UWK3CYc0PqJE'), destacado: 'no', etiqueta: '' },
  { id: 'CBM-AMA', nombre: 'Amara', categoria: 'Bolsos', precio: 145000, material: 'Perlas', detalles: 'Forro interno incluido',
    descripcion: 'Bolso de perlas con un diseño estructurado y elegante, de brillo suave y sofisticado. Ideal para looks femeninos y ocasiones especiales.',
    imagen_url: img('pdf-p20-01'), imagenes: '', destacado: 'no', etiqueta: '' },
  { id: 'CBM-CLE', nombre: 'Clermont', categoria: 'Bolsos', precio: 120000, material: 'Perlas', detalles: 'Forro interno incluido',
    descripcion: 'Un diseño clásico y sofisticado que aporta un brillo suave y atemporal. Delicado y versátil, con un toque de elegancia y feminidad.',
    imagen_url: img('pdf-p19-00'), imagenes: many('pdf-p19-01'), destacado: 'no', etiqueta: '' },
  { id: 'CBM-MON', nombre: 'Montclair', categoria: 'Bolsos', precio: 115000, material: 'Murano', detalles: 'Forro interno incluido',
    descripcion: 'Diseño delicado y femenino, con detalles brillantes que envuelven una silueta suave. Para quienes aman los accesorios sutiles, románticos y llenos de encanto.',
    imagen_url: img('pdf-p18-00'), imagenes: many('pdf-p18-01'), destacado: 'no', etiqueta: '' },
  { id: 'CBM-AMB', nombre: 'Amber', categoria: 'Bolsos', precio: 95000, material: 'Acrílico', detalles: 'Personalizable en color o accesorios adicionales · Forro interno adicional: $5.000',
    descripcion: 'Amber nació para quienes aman la sutileza. Su tono camel evoca calma, calidez y elegancia natural: versátil, artesanal y eterno.',
    imagen_url: img('pdf-p06-01'), imagenes: '', video: 'videos/CBM-AMB.mp4', destacado: 'no', etiqueta: '' },
  { id: 'CBM-PET', nombre: 'Petit', categoria: 'Bolsos', precio: 85000, material: 'Acrílico', detalles: 'Incluye cadena metálica · Forro interno adicional: $5.000',
    descripcion: 'Mini bag de diseño delicado y minimalista. Su acabado sutil y su estética moderna lo hacen el complemento perfecto para looks elegantes y contemporáneos.',
    imagen_url: img('1-zEUTDe1eCz8BNEoU-gqvvtAr8tu3nEn'), imagenes: many('pdf-p13-01', '1VfzYo_XHMxWdmpGQx13WkCxPlXSUVi48', '1r0s579KoH0Q14imG4mKOODdbheoK9L2t'), destacado: 'no', etiqueta: '' },
  { id: 'CBM-PER', nombre: 'Bolso de Perlas', categoria: 'Bolsos', precio: '', material: 'Perlas', detalles: '',
    descripcion: 'Cada bolso es una obra de arte, hecho con paciencia, amor y dedicación.',
    imagen_url: img('1pn2877BpqnmdSI0SRBwA8J5JI6zAmMNJ'), imagenes: '', destacado: 'no', etiqueta: '' },
  { id: 'CBM-LUH', nombre: 'Lucero Hexagonal', categoria: 'Mochilas', precio: 180000, material: 'Murano', detalles: 'Forro interno incluido',
    descripcion: 'Nuestra clásica Lucero, reinventada en un diseño hexagonal con mayor espacio, sin perder su delicadeza y sofisticación.',
    imagen_url: img('pdf-p09-00'), imagenes: '', video: 'videos/CBM-LUH.mp4', destacado: 'si', etiqueta: 'Nuevo' },
  { id: 'CBM-LUC', nombre: 'Lucero', categoria: 'Mochilas', precio: 160000, material: 'Murano', detalles: 'Personalizable en 1, 2 o 3 colores · Forro interno incluido',
    descripcion: 'Combina elegancia artesanal y practicidad: una pieza llamativa y versátil. Crea combinaciones únicas que reflejen tu estilo.',
    imagen_url: img('1_oe0vqSYQeDOtTdqGRsyDSrVCKjr5taU'), imagenes: many('pdf-v-lucred', 'pdf-p08-00', 'pdf-p08-03', 'pdf-p08-04', 'pdf-p08-02', '1XVGdQUvdHKE1Q1VlyRyNdK9EETxCK3kv'), video: 'videos/CBM-LUC.mp4', destacado: 'si', etiqueta: 'Personalizable' },
  { id: 'CBM-GEM', nombre: 'Gemma', categoria: 'Mochilas', precio: 160000, material: 'Murano', detalles: 'Tejida a mano con cristales',
    descripcion: 'Una pieza artesanal tejida a mano con cristales que capturan la luz con elegancia. Sofisticada, atemporal y diseñada para hacer brillar cada ocasión.',
    imagen_url: img('1skovkPFNDeM6OsRmLFUBwUyAhMrWLN6U'), imagenes: many('1cRiLyV9x7_XRdTvfvTOKXEunzgyLWB1I', 'pdf-p10-00'), destacado: 'si', etiqueta: '' },
  { id: 'CBM-PHP', nombre: 'Phone Pouch', categoria: 'Accesorios', precio: 95000, material: 'Murano', detalles: 'Diseño inspirado en crochet',
    descripcion: 'Porta celular elaborado en murano, con un diseño inspirado en el crochet. Tu celular siempre contigo, con estilo.',
    imagen_url: img('pdf-p27-01'), imagenes: many('pdf-p27-02'), destacado: 'si', etiqueta: '' },
  { id: 'CBM-STR', nombre: 'Strap para celular', categoria: 'Straps', precio: 50000, material: 'Murano', detalles: 'Placa metálica / porta strap metálico',
    descripcion: 'Tu celular, siempre contigo, pero con estilo. Funcional, delicado y hecho para acompañarte todos los días.',
    imagen_url: img('12nf88fQY7pi6d_Gfda2sZm-tRmOzmLIk'), imagenes: many('pdf-p23-01', 'pdf-p23-02', 'pdf-p22-00', '1hcfAM6Zb6yQU3nfeDPrcYdlKOxefvzns'), video: 'videos/CBM-STR.mp4', destacado: 'si', etiqueta: '' },
  { id: 'CBM-CAM', nombre: 'Casquette Cruzeta Murano', categoria: 'Casquetes', precio: 47000, material: 'Murano', detalles: 'Disponible en rojo, dorado y plata', colores: 'Rojo | Dorado | Plata',
    descripcion: 'Para mujeres que no pasan desapercibidas, ni quieren hacerlo.',
    imagen_url: img('pdf-p24-01'), imagenes: many('1bzCdRCuOjgNYY5D6WgQuaEs9W3pRAvLa', '1iCmYh4eagZ82EzsG5QpCLBz5DXT5WC9U', '1GLXaZRRV7Co5tfCpHjOnQdGDGyqLlVB7'), destacado: 'si', etiqueta: '' },
  { id: 'CBM-CAP', nombre: 'Casquette Cruzeta Perlas', categoria: 'Casquetes', precio: 30000, material: 'Perlas / Plastimetal', detalles: '',
    descripcion: 'La Casquette Cruzeta en perlas o plastimetal: un accesorio sutil para coronar tu look.',
    imagen_url: img('pdf-p24-02'), imagenes: many('pdf-p24-03'), destacado: 'no', etiqueta: '' },
  { id: 'CBM-CAR', nombre: 'Cardie', categoria: 'Accesorios', precio: '', material: 'Perlas', detalles: 'Tarjetero con asa de perlas',
    descripcion: 'Un tarjetero hecho a mano, pensado para llevar tus esenciales con un toque de elegancia. Un pequeño detalle que hace la diferencia.',
    imagen_url: img('pdf-v-cardie'), imagenes: '', video: 'videos/CBM-CAR.mp4', destacado: 'si', etiqueta: 'Nuevo' },
  { id: 'CBM-ROS', nombre: 'Rosarios', categoria: 'Accesorios', precio: 27000, material: '', detalles: '',
    descripcion: 'Rosarios hechos a mano con cristales y cruz, para llevar tu fe con delicadeza.',
    imagen_url: img('pdf-p25-01'), imagenes: many('pdf-p25-00', 'pdf-p25-03'), destacado: 'no', etiqueta: '' },
  { id: 'CBM-LLL', nombre: 'Llaveros de letras', categoria: 'Accesorios', precio: 20000, material: '', detalles: 'Elige tu inicial', personalizacion: 'letras',
    descripcion: 'Tu inicial tejida a mano en cristal: un detalle personal para tus llaves o tu bolso.',
    imagen_url: img('pdf-p26-02'), imagenes: many('pdf-p26-01'), destacado: 'no', etiqueta: '' },
  { id: 'CBM-LLC', nombre: 'Llavero Corazón', categoria: 'Accesorios', precio: 15000, material: '', detalles: '',
    descripcion: 'Un corazón tejido a mano en cristal, perfecto para regalar o regalarte.',
    imagen_url: img('pdf-p26-03'), imagenes: '', destacado: 'no', etiqueta: '' },
  { id: 'CBM-TAL', nombre: 'Tália', categoria: 'Collares', precio: '', material: '', detalles: '',
    descripcion: 'Una pieza que transforma cualquier look sin esfuerzo. Tiene carácter, movimiento y una presencia que se siente desde el primer momento.',
    imagen_url: img('1x2yMokmKgiwXN36cKW7R1Wkzt7WJ5p3j'), imagenes: many('1kwXdqLAcnQSdKeDw2tLjR2TJKSXjUuEj'), destacado: 'no', etiqueta: '' },
  { id: 'CBM-GRA', nombre: 'Gratia', categoria: 'Pulseras', precio: '', material: '', detalles: '',
    descripcion: 'Fe que protege, gracia que acompaña. Pulsera de San Benito con cruz, hecha a mano como un recordatorio de que no caminas sola.',
    imagen_url: img('1sbMO_c-Xfrt-pCT6E4mFR7i9w6z-gEJa'), imagenes: many('1G7czSTns618LmfiOHcX3wHIUDFVEXBux', '14UCMl-JisNbZev1yCKfleDFAtF0azZ4B', '1qOgyVtNQemdZiWDdeNgRBYBUlbTxDi1R'), destacado: 'no', etiqueta: '' },
]
