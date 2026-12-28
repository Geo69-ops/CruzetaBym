/**
 * Seguridad: firma de peticiones, límites, pausa y registro de eventos.
 * Defensa pasiva: detecta, rechaza, registra y avisa. Nunca contraataca.
 */
var TIPOS_EVENTO = {
  // tipo: [nivel, qué ocurrió, qué hacer]
  exploracion: ['Bajo', 'Alguien buscó entradas típicas de administración o respaldos.', 'Nada: no existen. Es ruido normal de internet.'],
  campo_trampa: ['Bajo', 'Un robot llenó el campo oculto del formulario.', 'Nada. Si se repite mucho, activa Turnstile.'],
  peticion_invalida: ['Bajo', 'Llegó una petición mal formada.', 'Nada, salvo que aumente de golpe.'],
  formula_en_texto: ['Bajo', 'Un nombre venía con signos de fórmula y se limpió.', 'Nada.'],
  limite_minuto: ['Alto', 'Se superó el tope de solicitudes por minuto.', 'Revisa Solicitudes. Si es un ataque, ejecuta pausar().'],
  limite_dia: ['Alto', 'Se superó el tope de solicitudes por día.', 'Revisa si son ventas reales y sube LIMITE_DIA; si no, ejecuta pausar().'],
  precio_alterado: ['Alto', 'Una petición intentó enviar precios, totales o descuentos.', 'Nada urgente: no se guardó. Vigila si se repite.'],
  producto_inexistente: ['Alto', 'Una petición pidió un producto que no existe.', 'Confirma que no borraste un producto; ocúltalo con activo = no.'],
  busqueda_datos: ['Alto', 'Alguien pidió exportar datos o entrar como administrador.', 'No hubo respuesta con datos. Revisa los accesos de las hojas.'],
  firma_invalida: ['Alto', 'Llegó una petición sin firma válida o vencida.', 'Si coincide con un cambio en Cloudflare, revisa el secreto. Si no, no hagas nada.'],
  firma_repetida: ['Alto', 'Se repitió una petición ya usada.', 'No se guardó. Vigila si se repite.'],
  clave_senuelo: ['Crítico', 'Usaron la clave señuelo: alguien revisó un archivo que no debía.', 'Rota las claves y revisa accesos de GitHub y Cloudflare.'],
  celular_senuelo: ['Crítico', 'Usaron el celular del cliente ficticio: pudo filtrarse SI_Privado.', 'Ejecuta pausar(), revisa con quién está compartido SI_Privado y conserva la evidencia.'],
  senuelo_tocado: ['Crítico', 'Cambiaron, borraron o usaron el cliente ficticio de SI_Privado.', 'Revisa el historial de versiones de la hoja y quién tiene acceso.'],
  hoja_abierta: ['Crítico', 'Una hoja quedó abierta a quien tenga el enlace.', 'Compartir → Acceso general → Restringido, ahora mismo.'],
  cuenta_no_autorizada: ['Crítico', 'Una cuenta que no está en la lista tiene acceso a una hoja.', 'Quítala en Compartir o agrégala a CUENTAS_AUTORIZADAS.'],
  estructura_cambiada: ['Alto', 'Cambiaron pestañas o encabezados.', 'Restaura los nombres desde el historial de versiones.'],
  formula_en_hoja: ['Alto', 'Apareció una fórmula donde solo van datos.', 'Bórrala: podría copiar datos hacia afuera.'],
  borrado_masivo: ['Alto', 'Desaparecieron muchas filas de una tabla.', 'Revisa el historial de versiones o la última copia.'],
  precio_brusco: ['Alto', 'Un precio cambió más de 30 % o quedó vacío.', 'Confirma que lo hiciste tú.'],
  copia_fallida: ['Alto', 'Falló la copia diaria.', 'Ejecuta copiaDiaria() y revisa el espacio de Drive.'],
  whatsapp_alterado: ['Crítico', 'La web publicada tiene un WhatsApp distinto al oficial.', 'No vendas por la web. Vuelve a publicar la última versión buena en GitHub y cambia contraseñas y sesiones.'],
  numero_alterado: ['Crítico', 'Cambiaron el número en el código de una copia o de la tienda. La tienda siguió usando el oficial.', 'Revisa los últimos cambios del repositorio. Si el sitio no es tuyo, denúncialo.'],
  enlace_alterado: ['Crítico', 'Un enlace de WhatsApp de la tienda apuntaba a otro número y se corrigió.', 'Revisa la última publicación. Puede ser también una extensión en el navegador de esa persona.'],
  clon_detectado: ['Crítico', 'Hay una copia de la tienda en otro sitio.', 'Compruébalo sin escribir datos y denúncialo con la guía de suplantación.'],
  cebo_contacto: ['Crítico', 'Alguien intentó cambiar el WhatsApp de ventas en la pestaña Configuracion.', 'La tienda no usa esa pestaña: no se desvió nada. Mira en el historial de versiones quién fue y quítale el acceso.'],
  contacto_ajeno: ['Crítico', 'Escribieron un teléfono, enlace o medio de pago en un producto.', 'La tienda lo oculta. Bórralo y mira en el historial de versiones quién fue.'],
  web_cambiada: ['Alto', 'La web publicada no coincide con la última que aprobaste.', 'Si fuiste tú, ejecuta aprobarWeb(). Si no, revisa GitHub de inmediato.'],
  web_caida: ['Alto', 'La web no respondió en dos revisiones seguidas.', 'Ábrela en tu celular y revisa GitHub o Cloudflare.'],
  dominio_parecido: ['Alto', 'Apareció un dominio nuevo con tu nombre.', 'Mira si imita tu tienda. Si es así, denúncialo con la guía de suplantación.'],
  vigilancia_detenida: ['Alto', 'La vigilancia lleva más de 3 horas sin correr.', 'Ejecuta instalar() de nuevo y revisa los activadores.']
};

/* ---------- Firma (Cloudflare → Apps Script) ----------
 * Con la propiedad FIRMA_SECRETO, solo entran sobres { ts, nonce, ip, pais, cuerpo, firma }.
 * firma = HMAC-SHA256 en hexadecimal de: ts.nonce.ip.pais.cuerpo
 * Sin la propiedad, la web envía directo (etapa anterior a Cloudflare).
 */
var VENTANA_FIRMA_MS = 5 * 60 * 1000;

function abrirSobre_(texto) {
  var secreto = prop_('FIRMA_SECRETO', '');
  if (!secreto) return { cuerpo: texto, origen: {} };
  var s;
  try { s = JSON.parse(texto); } catch (x) { throw fallo_('solicitud_invalida', 'firma_invalida'); }
  var ok = s && typeof s.cuerpo === 'string' && typeof s.firma === 'string' && /^\d{13}$/.test(String(s.ts)) && /^[0-9a-f]{32}$/.test(String(s.nonce)) &&
    /^[0-9a-fA-F:.]{0,45}$/.test(String(s.ip || '')) && /^[A-Z0-9]{0,2}$/.test(String(s.pais || ''));
  if (!ok) throw fallo_('solicitud_invalida', 'firma_invalida');
  var base = [s.ts, s.nonce, s.ip || '', s.pais || '', s.cuerpo].join('.');
  // Durante una rotación también vale el secreto anterior
  var anterior = prop_('FIRMA_SECRETO_ANTERIOR', '');
  var valida = iguales_(hmac_(base, secreto), s.firma) || (!!anterior && iguales_(hmac_(base, anterior), s.firma));
  if (!valida || Math.abs(Date.now() - Number(s.ts)) > VENTANA_FIRMA_MS) throw fallo_('solicitud_invalida', 'firma_invalida');
  return { cuerpo: s.cuerpo, nonce: String(s.nonce), origen: { ip: s.ip || '', pais: s.pais || '' } };
}

/** Cada nonce sirve una vez. Se llama con el candado puesto. */
function gastarNonce_(nonce) {
  if (!nonce) return;
  var c = CacheService.getScriptCache(), k = 'nonce-' + nonce;
  if (c.get(k)) throw fallo_('solicitud_invalida', 'firma_repetida');
  c.put(k, '1', 2 * VENTANA_FIRMA_MS / 1000 + 60);
}

function hmac_(texto, secreto) {
  return Utilities.computeHmacSha256Signature(texto, secreto, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}

/** Compara sin revelar en qué carácter difieren */
function iguales_(a, b) {
  a = String(a); b = String(b);
  var dif = a.length ^ b.length;
  for (var i = 0; i < a.length; i++) dif |= a.charCodeAt(i) ^ (b.charCodeAt(i % (b.length || 1)) || 0);
  return dif === 0;
}

/* ---------- Límites y bloqueos temporales ---------- */
function contar_(clave, segundos) {
  var c = CacheService.getScriptCache(), n = Number(c.get(clave) || 0) + 1;
  c.put(clave, String(n), segundos);
  return n;
}

function huella_(v) { return hmac_(String(v), prop_('SAL', 'sal')).slice(0, 24); }

/** Se llama con el candado puesto */
function revisarLimites_(x, origen) {
  if (contar_('min-' + Math.floor(Date.now() / 60000), 120) > Number(prop_('LIMITE_MINUTO', '20'))) throw fallo_('reintentar', 'limite_minuto');
  if (origen.ip && contar_('ip-' + huella_(origen.ip), 3600) > 30) throw fallo_('reintentar', 'limite_minuto');
}

/** Solo para solicitudes nuevas: el reintento de una ya guardada no gasta cupo */
function revisarCupo_(x) {
  if (contar_('cel-' + huella_(x.celular), 21600) > 6) throw fallo_('reintentar', 'limite_minuto');
  var p = PropertiesService.getScriptProperties(), hoy = dia_(new Date());
  var partes = prop_('CUPO_DIA', '').split(':');
  var n = (partes[0] === hoy ? Number(partes[1]) : 0) + 1;
  if (n > Number(prop_('LIMITE_DIA', '200'))) throw fallo_('reintentar', 'limite_dia');
  p.setProperty('CUPO_DIA', hoy + ':' + n);
}

function bloqueado_(origen) { return !!origen.ip && !!CacheService.getScriptCache().get('bloq-' + huella_(origen.ip)); }
/** Una hora. Solo hay IP cuando la petición llega firmada por Cloudflare. */
function bloquear_(origen) { if (origen.ip) CacheService.getScriptCache().put('bloq-' + huella_(origen.ip), '1', 3600); }

/* ---------- Pausa de emergencia ---------- */
/** La web sigue vendiendo por WhatsApp; las solicitudes quedan en cada navegador y se reintentan hasta 7 días. */
function pausar() { PropertiesService.getScriptProperties().setProperty('PAUSA', 'si'); console.log('Recepción en pausa'); }
function reanudar() { PropertiesService.getScriptProperties().deleteProperty('PAUSA'); console.log('Recepción activa'); }

/* ---------- Eventos y alertas ---------- */
function ahora_(d) { return Utilities.formatDate(d || new Date(), 'America/Bogota', 'yyyy-MM-dd HH:mm:ss'); }
function dia_(d) { return Utilities.formatDate(d, 'America/Bogota', 'yyyy-MM-dd'); }

/**
 * Registra y avisa. Agrupa por tipo y activo durante una hora para que un ataque no llene la hoja ni el correo.
 * `detalle` nunca lleva nombre ni celular.
 */
function evento_(tipo, activo, detalle, origen) {
  var def = TIPOS_EVENTO[tipo];
  if (!def) return;
  origen = origen || {};
  var cache = CacheService.getScriptCache(), k = 'ev-' + tipo + '-' + activo;
  var previo = cache.get(k), veces = contar_(k + '-n', 3600);
  try {
    if (previo) {
      if (veces <= 5 || veces % 25 === 0) enSeguridad_(function (t) {
        var f = buscar_(t, 'id_evento', previo);
        if (f) poner_(t, f, { veces: veces, ultima_vez: new Date() });
      });
      return;
    }
    cache.put(k + '-n', '1', 3600);
    var id = 'EV-' + Utilities.getUuid().slice(0, 8);
    cache.put(k, id, 3600);
    enSeguridad_(function (t) {
      agregar_(t, [{
        id_evento: id, fecha: new Date(), nivel: def[0], tipo: tipo, activo: activo, descripcion: def[1] + (detalle ? ' ' + detalle : ''),
        ip: origen.ip || '', pais: origen.pais || '', accion: origen.accion || 'Registrado', que_hacer: def[2], veces: 1, ultima_vez: new Date()
      }]);
    });
  } catch (err) { console.error('evento sin registrar: ' + tipo); }
  if (def[0] === 'Bajo') return;
  notificar_(def[0], tipo, [
    'Nivel: ' + def[0], 'Fecha (Bogotá): ' + ahora_(), 'Activo: ' + activo, 'Qué ocurrió: ' + def[1] + (detalle ? ' ' + detalle : ''),
    'Origen: ' + (origen.ip ? origen.ip + ' (' + (origen.pais || 'país desconocido') + ')' : 'no disponible'),
    'Acción automática: ' + (origen.accion || 'Registrado'), 'Qué debes hacer: ' + def[2],
    'Si se repite en la próxima hora no recibirás otro aviso; el conteo queda en la hoja SI_Seguridad.'
  ].join('\n'));
}

function enSeguridad_(fn) {
  if (conCandado_.activo) return fn(leer_(abrir_('SI_Seguridad'), 'Eventos'));
  return conCandado_(function () { return fn(leer_(abrir_('SI_Seguridad'), 'Eventos')); });
}

function notificar_(nivel, asunto, texto) {
  // Tope diario para que un ataque no agote la cuota de correo de Google. Lo crítico siempre sale.
  if (nivel === 'Crítico' || cupoCorreo_('ALERTAS', 30)) correo_('[' + nivel + '] ' + asunto.replace(/_/g, ' '), texto);
  if (nivel === 'Crítico') telegram_(texto);
}

function cupoCorreo_(cual, tope) {
  var hoy = dia_(new Date()), partes = prop_('CORREOS_' + cual, '').split(':');
  var n = (partes[0] === hoy ? Number(partes[1]) : 0) + 1;
  if (n > tope) return false;
  PropertiesService.getScriptProperties().setProperty('CORREOS_' + cual, hoy + ':' + n);
  return true;
}

function correo_(asunto, cuerpo) {
  var para = prop_('CORREO_CEO', '');
  if (!para) return;
  try { MailApp.sendEmail(para, 'Cruzeta by M · ' + asunto, cuerpo); } catch (err) { console.error('correo no enviado'); }
}

function telegram_(texto) {
  var token = prop_('TELEGRAM_TOKEN', ''), chat = prop_('TELEGRAM_CHAT', '');
  if (!token || !chat) return;
  try {
    UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true, payload: JSON.stringify({ chat_id: chat, text: texto })
    });
  } catch (err) { console.error('telegram no enviado'); } // el error de Google incluye la dirección con la clave: no se registra
}

/** Envía un aviso de prueba de cada nivel */
function probarAlertas() {
  notificar_('Crítico', 'prueba', 'PRUEBA: así se ve una alerta crítica (correo y Telegram).');
  notificar_('Alto', 'prueba', 'PRUEBA: así se ve una alerta alta (correo).');
}
