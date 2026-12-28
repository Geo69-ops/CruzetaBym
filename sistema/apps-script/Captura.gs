/**
 * Web App: recibe las solicitudes de la tienda.
 * Responde solo { ok:true } o { ok:false, error }. Nunca devuelve datos ni dice si un celular ya existe.
 */
var CAMPOS = ['id_solicitud', 'codigo', 'nombre', 'celular', 'autoriza_datos', 'version_politica', 'items', 'sitio_web'];
var LIMITES = { bytes: 8000, items: 30, cantidad: 50, nombre: 80 };

function doGet() { return responder_({ ok: true }); }

function doPost(e) {
  try {
    var texto = e && e.postData ? String(e.postData.contents || '') : '';
    var entrada = validar_(texto);
    if (entrada.trampa) return responder_({ ok: true }); // bot: se le dice que sí y no se guarda nada
    var nueva = conCandado_(function () {
      if (excedeLimite_()) throw fallo_('reintentar');
      return registrar_(entrada);
    });
    if (nueva) avisar_('Nueva solicitud ' + entrada.codigo, 'Hay un potencial cliente nuevo. Ábrelo en la app: ' + entrada.codigo + '.');
    return responder_({ ok: true });
  } catch (err) {
    // Sin datos personales en el registro
    if (!err.publico) console.error('captura: ' + (err && err.message));
    return responder_({ ok: false, error: err.publico || 'reintentar' });
  }
}

function responder_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function fallo_(codigo) { var e = new Error(codigo); e.publico = codigo; return e; }

/** Quita controles y los signos iniciales que una hoja leería como fórmula */
function limpiarTexto_(v) {
  return String(v).replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\uFEFF]/g, ' ').replace(/\s+/g, ' ').replace(/^[\s=+\-@'"]+/, '').trim();
}

function codigoDe_(id) { return 'SOL-' + id.replace(/-/g, '').slice(0, 6).toUpperCase(); }

function validar_(texto) {
  var mal = function () { return fallo_('solicitud_invalida'); };
  if (!texto || texto.length > LIMITES.bytes) throw mal();
  var d;
  try { d = JSON.parse(texto); } catch (x) { throw mal(); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw mal();
  Object.keys(d).forEach(function (k) { if (CAMPOS.indexOf(k) < 0) throw mal(); });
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
  // Hasta confirmar que SI_Privado es restringido, solo entran datos ficticios
  if (prop_('MODO', 'DEMO') !== 'REAL' && !/^DEMO\b/.test(nombre)) throw mal();

  if (!Array.isArray(d.items) || !d.items.length || d.items.length > LIMITES.items) throw mal();
  var suma = {}, orden = [];
  d.items.forEach(function (it) {
    if (!it || typeof it !== 'object') throw mal();
    Object.keys(it).forEach(function (k) { if (k !== 'id_producto' && k !== 'cantidad') throw mal(); });
    if (typeof it.id_producto !== 'string' || !/^[A-Za-z0-9-]{3,40}$/.test(it.id_producto)) throw mal();
    if (typeof it.cantidad !== 'number' || Math.floor(it.cantidad) !== it.cantidad || it.cantidad < 1) throw mal();
    if (!Object.prototype.hasOwnProperty.call(suma, it.id_producto)) { suma[it.id_producto] = 0; orden.push(it.id_producto); }
    suma[it.id_producto] += it.cantidad;
    if (suma[it.id_producto] > LIMITES.cantidad) throw mal();
  });
  return {
    id: d.id_solicitud, codigo: d.codigo, nombre: nombre, celular: d.celular, version: d.version_politica,
    items: orden.map(function (id) { return { id_producto: id, cantidad: suma[id] }; })
  };
}

/** Tope global por minuto (propiedad LIMITE_MINUTO, 20 por defecto) */
function excedeLimite_() {
  var cache = CacheService.getScriptCache();
  var k = 'min-' + Math.floor(Date.now() / 60000);
  var n = Number(cache.get(k) || 0) + 1;
  cache.put(k, String(n), 120);
  return n > Number(prop_('LIMITE_MINUTO', '20'));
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
      if (!p || !esSi_(p.activo)) throw fallo_('solicitud_invalida');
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

/** Correo al CEO (propiedad CORREO_CEO). Solo lleva el código: los datos se ven en la app. */
function avisar_(asunto, cuerpo) {
  var para = prop_('CORREO_CEO', '');
  if (!para) return;
  try { MailApp.sendEmail(para, 'Cruzeta by M · ' + asunto, cuerpo); } catch (err) { console.error('aviso: no se pudo enviar'); }
}
