/**
 * Web App: recibe las solicitudes de la tienda.
 * Responde solo { ok:true } o { ok:false, error }. Nunca devuelve datos ni dice si un celular ya existe.
 */
var CAMPOS = ['id_solicitud', 'codigo', 'nombre', 'celular', 'autoriza_datos', 'version_politica', 'items', 'sitio_web'];
var LIMITES = { bytes: 8000, items: 30, cantidad: 50, nombre: 80 };

/** Sin parámetros solo confirma que existe. `?estado=1` sirve para un monitor externo. Lo demás es un cebo. */
function doGet(e) {
  try {
    var p = (e && e.parameter) || {}, claves = Object.keys(p);
    if (!claves.length) return responder_({ ok: true });
    if (claves.length === 1 && claves[0] === 'estado') return responder_({ ok: vigilanciaAlDia_() });
    if (p.senal) return responder_({ ok: recibirSenal_(p) });
    if (claves.some(function (k) { return esClaveSenuelo_(p[k]); })) evento_('clave_senuelo', 'Web App', '', { accion: 'Rechazado' });
    else if (claves.some(function (k) { return CEBO_DATOS.test(k + '=' + String(p[k]).slice(0, 60)); })) evento_('busqueda_datos', 'Web App', '', { accion: 'Rechazado' });
  } catch (err) { console.error('doGet'); }
  return responder_({ ok: false, error: 'no_autorizado' });
}

/** Avisos de los cebos de Cloudflare. Solo firmados, y solo valores conocidos: nada de lo que escribe un atacante llega a la hoja. */
var RUTAS_CEBO = ['/admin', '/.env', '/wp-login.php', '/backup.zip', '/.git', '/api/admin'];
function recibirCebo_(sobre) {
  var a = JSON.parse(sobre.cuerpo), origen = sobre.origen;
  if (['exploracion', 'busqueda_datos', 'clave_senuelo'].indexOf(a.evento) < 0 || RUTAS_CEBO.indexOf(a.ruta) < 0) return false;
  conCandado_(function () { gastarNonce_(sobre.nonce); });
  var grave = TIPOS_EVENTO[a.evento][0] !== 'Bajo';
  if (grave) bloquear_(origen);
  origen.accion = grave ? 'Sin datos; no puede enviar solicitudes por una hora' : 'Se respondió sin datos reales';
  evento_(a.evento, 'Web', 'Dirección: ' + a.ruta + '.', origen);
  return true;
}

var CEBO_DATOS = /admin|export|dump|backup|clientes?\b|pedidos?\b|usuarios?\b|users?\b|tabla|sheet|sql|token|clave|key/i;
var CAMPOS_DINERO = /^(precio|precio_unitario|subtotal|total|descuento|price|amount|discount|costo_envio)$/i;

function esClaveSenuelo_(v) {
  var c = prop_('CLAVE_SENUELO', '');
  return !!c && typeof v === 'string' && iguales_(c, v);
}

function doPost(e) {
  var origen = {};
  try {
    if (prop_('PAUSA', '') === 'si') return responder_({ ok: false, error: 'reintentar' });
    var texto = e && e.postData ? String(e.postData.contents || '') : '';
    if (!texto || texto.length > LIMITES.bytes) throw fallo_('solicitud_invalida', 'peticion_invalida');
    var sobre = abrirSobre_(texto);
    origen = sobre.origen;
    // Antes del bloqueo: quien ya está suspendido también debe dejar rastro
    if (sobre.nonce && /^\{"evento":/.test(sobre.cuerpo)) return responder_({ ok: recibirCebo_(sobre) });
    if (bloqueado_(origen)) return responder_({ ok: false, error: 'reintentar' });
    var entrada = validar_(sobre.cuerpo);
    if (entrada.trampa) { // robot: se le dice que sí y no se guarda nada
      bloquear_(origen);
      origen.accion = 'Descartado';
      evento_('campo_trampa', 'Formulario', '', origen);
      return responder_({ ok: true });
    }
    if (entrada.formula) evento_('formula_en_texto', 'Formulario', '', origen);
    var nueva = conCandado_(function () {
      gastarNonce_(sobre.nonce);
      revisarLimites_(entrada, origen);
      return registrar_(entrada);
    });
    if (nueva && cupoCorreo_('SOLICITUDES', 40)) avisar_('Nueva solicitud ' + entrada.codigo, 'Hay un potencial cliente nuevo. Ábrelo en la app: ' + entrada.codigo + '.');
    return responder_({ ok: true });
  } catch (err) {
    // Sin datos personales en el registro
    if (!err.publico) console.error('captura: ' + (err && err.message));
    if (err.evento) {
      if (TIPOS_EVENTO[err.evento][0] !== 'Bajo' && err.publico === 'solicitud_invalida') bloquear_(origen);
      origen.accion = 'Rechazado';
      evento_(err.evento, 'Formulario', err.detalle, origen);
    }
    return responder_({ ok: false, error: err.publico || 'reintentar' });
  }
}

function responder_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** `codigo` es lo único que ve el visitante; `evento` y `detalle` quedan en la bitácora */
function fallo_(codigo, evento, detalle) {
  var e = new Error(codigo);
  e.publico = codigo; e.evento = evento || ''; e.detalle = detalle || '';
  return e;
}

/** Quita controles y los signos iniciales que una hoja leería como fórmula */
function limpiarTexto_(v) {
  return String(v).replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\uFEFF]/g, ' ').replace(/\s+/g, ' ').replace(/^[\s=+\-@'"]+/, '').trim();
}

function codigoDe_(id) { return 'SOL-' + id.replace(/-/g, '').slice(0, 6).toUpperCase(); }

function validar_(texto) {
  var mal = function () { return fallo_('solicitud_invalida', 'peticion_invalida'); };
  var d;
  try { d = JSON.parse(texto); } catch (x) { throw mal(); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw mal();
  var ajeno = function (k, v) {
    if (esClaveSenuelo_(v)) return fallo_('solicitud_invalida', 'clave_senuelo');
    if (CAMPOS_DINERO.test(k)) return fallo_('solicitud_invalida', 'precio_alterado');
    if (CEBO_DATOS.test(k)) return fallo_('solicitud_invalida', 'busqueda_datos');
    return mal();
  };
  Object.keys(d).forEach(function (k) { if (CAMPOS.indexOf(k) < 0) throw ajeno(k, d[k]); });
  if (d.sitio_web) return { trampa: true };

  if (d.autoriza_datos !== true) throw mal();
  if (typeof d.version_politica !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d.version_politica)) throw mal();
  if (typeof d.id_solicitud !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(d.id_solicitud)) throw mal();
  if (d.codigo !== codigoDe_(d.id_solicitud)) throw mal();
  if (typeof d.nombre !== 'string' || d.nombre.length > LIMITES.nombre) throw mal();
  var nombre = limpiarTexto_(d.nombre);
  if (nombre.length < 2) throw mal();
  if (typeof d.celular !== 'string' || !/^\d{8,15}$/.test(d.celular)) throw mal();
  if (d.celular.indexOf('57') === 0 && !/^573\d{9}$/.test(d.celular)) throw mal();
  var trampaCel = prop_('CELULAR_SENUELO', '');
  if (trampaCel && celular_(trampaCel) === d.celular) throw fallo_('solicitud_invalida', 'celular_senuelo');
  // Hasta confirmar que SI_Privado es restringido, solo entran datos ficticios
  if (prop_('MODO', 'DEMO') !== 'REAL' && !/^DEMO\b/.test(nombre)) throw fallo_('solicitud_invalida');

  if (!Array.isArray(d.items) || !d.items.length || d.items.length > LIMITES.items) throw mal();
  var suma = {}, orden = [];
  d.items.forEach(function (it) {
    if (!it || typeof it !== 'object') throw mal();
    Object.keys(it).forEach(function (k) { if (k !== 'id_producto' && k !== 'cantidad') throw ajeno(k, it[k]); });
    if (typeof it.id_producto !== 'string' || !/^[A-Za-z0-9-]{3,40}$/.test(it.id_producto)) throw mal();
    if (typeof it.cantidad !== 'number' || Math.floor(it.cantidad) !== it.cantidad || it.cantidad < 1) throw mal();
    if (!Object.prototype.hasOwnProperty.call(suma, it.id_producto)) { suma[it.id_producto] = 0; orden.push(it.id_producto); }
    suma[it.id_producto] += it.cantidad;
    if (suma[it.id_producto] > LIMITES.cantidad) throw mal();
  });
  return {
    id: d.id_solicitud, codigo: d.codigo, nombre: nombre, formula: /^[\s]*[=+\-@]/.test(d.nombre), celular: d.celular, version: d.version_politica,
    items: orden.map(function (id) { return { id_producto: id, cantidad: suma[id] }; })
  };
}

/** Guarda la solicitud. Si ya existe no la duplica; si quedó a medias, completa lo que falte. */
function registrar_(x) {
  var pub = abrir_('SI_Publico'), pri = abrir_('SI_Privado'), ahora = new Date();
  var oportunidades = tabla_(pri, 'Oportunidades');
  var op = buscar_(oportunidades, 'id_solicitud', x.id);
  var nueva = !op;

  // Precios del catálogo, nunca del navegador
  var lineas = null;
  var precios = function () {
    if (lineas) return lineas;
    var catalogo = tabla_(pub, 'Catalogo');
    lineas = x.items.map(function (it, i) {
      var p = buscar_(catalogo, 'id', it.id_producto);
      if (!p) throw fallo_('solicitud_invalida', 'producto_inexistente', 'ID: ' + it.id_producto + '.');
      if (String(p.activo).trim() !== '' && !esSi_(p.activo)) throw fallo_('solicitud_invalida');
      var precio = precio_(p.precio);
      return {
        id_detalle: x.id + '-' + (i + 1), id_solicitud: x.id, id_producto: it.id_producto, cantidad: it.cantidad,
        precio_unitario: precio, subtotal: precio === '' ? '' : precio * it.cantidad
      };
    });
    return lineas;
  };

  // 1) SI_Privado
  if (nueva) {
    precios();
    revisarCupo_(x);
    var cliente = cliente_(pri, x, ahora);
    op = {
      id_solicitud: x.id, codigo: x.codigo, fecha: ahora, id_cliente: cliente.id_cliente, nombre_ingresado: x.nombre,
      total: sumar_(lineas), estado: 'Potencial cliente'
    };
    agregar_(oportunidades, [op]);
  }
  var detalle = tabla_(pri, 'Oportunidad_Detalle');
  var guardado = filtrar_(detalle, 'id_solicitud', x.id);
  if (!guardado.length) {
    agregar_(detalle, precios().map(function (l) { return copiar_(l); }));
    guardado = filtrar_(detalle, 'id_solicitud', x.id);
  }

  // 2) SI_Publico, sin datos personales
  var solicitudes = tabla_(pub, 'Solicitudes');
  if (!buscar_(solicitudes, 'id_solicitud', x.id)) {
    agregar_(solicitudes, [{
      id_solicitud: x.id, codigo: op.codigo, fecha: op.fecha, total: op.total,
      num_items: guardado.reduce(function (n, l) { return n + Number(l.cantidad); }, 0), origen: 'Web'
    }]);
  }
  var detallePub = tabla_(pub, 'Solicitud_Detalle');
  if (!filtrar_(detallePub, 'id_solicitud', x.id).length) {
    agregar_(detallePub, guardado.map(function (l) {
      return { id_detalle: l.id_detalle, id_solicitud: x.id, id_producto: l.id_producto, cantidad: l.cantidad, precio_unitario: l.precio_unitario, subtotal: l.subtotal };
    }));
  }
  return nueva;
}

function copiar_(o) { var c = {}; Object.keys(o).forEach(function (k) { c[k] = o[k]; }); return c; }
/** Suma de lo que tiene precio; vacío si todo está por cotizar */
function sumar_(lineas) {
  var con = lineas.filter(function (l) { return l.subtotal !== ''; });
  return con.length ? con.reduce(function (s, l) { return s + Number(l.subtotal); }, 0) : '';
}

/** El celular identifica al cliente. Si ya existe no se cambian sus datos. */
function cliente_(pri, x, ahora) {
  var t = tabla_(pri, 'Clientes');
  for (var i = 0; i < t.filas.length; i++) {
    if (celular_(t.filas[i].celular) !== x.celular) continue;
    // Única excepción: si nunca había autorizado, se deja constancia de esta autorización
    if (t.filas[i].autoriza_datos === '') poner_(t, t.filas[i], { autoriza_datos: 'si', fecha_autorizacion: ahora, version_politica: x.version });
    return t.filas[i];
  }
  var c = {
    id_cliente: 'CLI-' + Utilities.getUuid().slice(0, 8).toUpperCase(), nombre: x.nombre, celular: x.celular, tipo: 'Potencial',
    autoriza_datos: 'si', fecha_autorizacion: ahora, version_politica: x.version, origen: 'Web', fecha_registro: ahora
  };
  agregar_(t, [c]);
  return c;
}

/** Correo al CEO. Solo lleva el código: los datos se ven en la app. */
function avisar_(asunto, cuerpo) { correo_(asunto, cuerpo); }
