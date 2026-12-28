/**
 * Vigilancia cada hora, copia y resumen diarios, y cliente ficticio (cebo).
 */
var DIAS_RETENCION = 30;

function vigilar() {
  conCandado_(function () {
    var real = prop_('MODO', 'DEMO') === 'REAL';
    ['SI_Publico', 'SI_Privado'].forEach(function (base) {
      revisarAcceso_(base, real);
      if (revisarHojas_(base)) revisarConteos_(base);
    });
    revisarPrecios_();
    revisarSenuelo_();
    revisarContactos_();
    revisarWeb_();
    PropertiesService.getScriptProperties().setProperty('LATIDO_VIGILANCIA', String(Date.now()));
  });
}

function vigilanciaAlDia_() {
  var t = Number(prop_('LATIDO_VIGILANCIA', '0'));
  return t > 0 && Date.now() - t < 3 * 3600 * 1000;
}

/* ---------- Accesos ---------- */
/** Quita el acceso por enlace y comprueba que quedó cerrado. Google rechaza PRIVATE con Permission.NONE. */
function cerrarArchivo_(archivo) {
  archivo.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.VIEW);
  if (archivo.getSharingAccess() !== DriveApp.Access.PRIVATE) throw new Error('sigue abierto');
}

function revisarAcceso_(base, real) {
  var archivo = DriveApp.getFileById(prop_(PROP_BASE[base]));
  // SI_Publico puede estar abierta mientras se prueba (modo DEMO); SI_Privado nunca
  if (archivo.getSharingAccess() !== DriveApp.Access.PRIVATE && (real || base === 'SI_Privado')) {
    var accion = 'Registrado';
    if (base === 'SI_Privado' && prop_('AUTO_CERRAR', 'no') === 'si') {
      try { cerrarArchivo_(archivo); accion = 'Se cerró el acceso por enlace'; }
      catch (err) { accion = 'No se pudo cerrar: ciérrala tú ahora'; }
    }
    evento_('hoja_abierta', base, '', { accion: accion });
  }
  var lista = prop_('CUENTAS_AUTORIZADAS', '');
  if (!lista) return;
  var ok = lista.toLowerCase().split(/[\s,;]+/);
  var ajenas = archivo.getEditors().concat(archivo.getViewers()).map(function (u) { return u.getEmail().toLowerCase(); })
    .filter(function (c) { return c && ok.indexOf(c) < 0; });
  if (ajenas.length) evento_('cuenta_no_autorizada', base, 'Cuentas: ' + ajenas.length + '.');
}

/* ---------- Estructura y fórmulas ---------- */
function revisarHojas_(base) {
  var libro = abrir_(base), bien = true;
  Object.keys(ESQUEMA[base]).forEach(function (nombre) {
    var hoja = libro.getSheetByName(nombre);
    var columnas = hoja && hoja.getLastRow() ? hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0].map(function (c) { return String(c).trim(); }) : [];
    var faltan = Object.keys(ESQUEMA[base][nombre]).filter(function (c) { return columnas.indexOf(c) < 0; });
    if (faltan.length) { bien = false; evento_('estructura_cambiada', base, nombre + (hoja ? ': falta ' + faltan.join(', ') : ': no existe') + '.'); return; }
    if (hoja.getLastRow() < 2) return;
    var con = 0;
    hoja.getRange(2, 1, hoja.getLastRow() - 1, hoja.getLastColumn()).getFormulas().forEach(function (f) { f.forEach(function (x) { if (x) con++; }); });
    if (con) evento_('formula_en_hoja', base, nombre + ': ' + con + '.');
  });
  return bien;
}

/* ---------- Borrado masivo ---------- */
function revisarConteos_(base) {
  var t = tabla_(abrir_('SI_Seguridad'), 'Conteos'), libro = abrir_(base);
  Object.keys(ESQUEMA[base]).forEach(function (nombre) {
    var n = tabla_(libro, nombre).filas.length, antes = buscar_(t, 'tabla', nombre);
    if (!antes) return agregar_(t, [{ tabla: nombre, filas: n }]);
    var menos = Number(antes.filas) - n;
    if (menos >= 5 && menos > Number(antes.filas) * 0.2) evento_('borrado_masivo', base, nombre + ': pasó de ' + antes.filas + ' a ' + n + ' filas.');
    poner_(t, antes, { filas: n });
  });
}

/* ---------- Precios ---------- */
function revisarPrecios_() {
  var libro = abrir_('SI_Publico');
  if (!libro.getSheetByName('Catalogo')) return;
  var cat;
  try { cat = tabla_(libro, 'Catalogo'); } catch (err) { return; } // ya se avisó por estructura
  var t = tabla_(abrir_('SI_Seguridad'), 'Precios_Validos'), raros = [], nuevos = [];
  cat.filas.forEach(function (p) {
    var ahora = precio_(p.precio), v = buscar_(t, 'id', p.id);
    if (!v) { nuevos.push({ id: p.id, precio: ahora }); return; }
    var antes = precio_(v.precio);
    if (antes !== '' && (ahora === '' || Math.abs(ahora - antes) / antes > 0.3)) raros.push(p.id + ' de ' + antes + ' a ' + (ahora === '' ? 'vacío' : ahora));
    if (antes !== ahora) poner_(t, v, { precio: ahora });
  });
  agregar_(t, nuevos);
  if (raros.length) evento_('precio_brusco', 'Catalogo', raros.slice(0, 10).join('; ') + '.');
}

/* ---------- Cliente ficticio ---------- */
/**
 * Un registro falso que nadie debe tocar. No descuenta stock ni cuenta como venta.
 * CORREO_SENUELO: un alias tuyo que no uses en ningún otro lado. Si le llega un mensaje, la base se filtró.
 * CELULAR_SENUELO: opcional y solo si el número es tuyo; nunca uno inventado, podría ser de alguien.
 */
function crearSenuelo_() {
  if (prop_('SENUELO_ID', '')) return;
  var correo = prop_('CORREO_SENUELO', '');
  if (!correo) return;
  var c = {
    id_cliente: 'CLI-' + Utilities.getUuid().slice(0, 8).toUpperCase(), nombre: 'Marcela Rivas Ocampo', celular: prop_('CELULAR_SENUELO', ''),
    tipo: 'Cliente', ciudad: 'Bucaramanga', direccion: correo, origen: 'Instagram', fecha_registro: new Date()
  };
  agregar_(tabla_(abrir_('SI_Privado'), 'Clientes'), [c]);
  var p = PropertiesService.getScriptProperties();
  p.setProperty('SENUELO_ID', c.id_cliente);
  p.setProperty('SENUELO_HUELLA', huellaSenuelo_(c));
}

function huellaSenuelo_(c) { return huella_([c.id_cliente, c.nombre, c.celular, c.tipo, c.ciudad, c.direccion, c.instagram || ''].join('|')); }

function revisarSenuelo_() {
  var id = prop_('SENUELO_ID', '');
  if (!id) return;
  var pri = abrir_('SI_Privado');
  try {
    var c = buscar_(tabla_(pri, 'Clientes'), 'id_cliente', id);
    if (!c) evento_('senuelo_tocado', 'SI_Privado', 'Fue borrado.');
    else if (huellaSenuelo_(c) !== prop_('SENUELO_HUELLA', '')) evento_('senuelo_tocado', 'SI_Privado', 'Fue modificado.');
    if (buscar_(tabla_(pri, 'Oportunidades'), 'id_cliente', id) || buscar_(tabla_(pri, 'Pedidos'), 'id_cliente', id)) evento_('senuelo_tocado', 'SI_Privado', 'Tiene una venta asociada.');
  } catch (err) { /* ya se avisó por estructura */ }
}

/* ---------- Copias diarias ---------- */
function carpetaCopias_() {
  var id = prop_('CARPETA_COPIAS_ID', '');
  if (id) return DriveApp.getFolderById(id);
  var c = DriveApp.createFolder('Cruzeta - Copias de seguridad (no compartir)');
  PropertiesService.getScriptProperties().setProperty('CARPETA_COPIAS_ID', c.getId());
  return c;
}

function copiaDiaria() {
  try {
    var dir = carpetaCopias_(), hoy = dia_(new Date());
    if (dir.getSharingAccess() !== DriveApp.Access.PRIVATE) evento_('hoja_abierta', 'Carpeta de copias', '');
    ['SI_Publico', 'SI_Privado'].forEach(function (base) {
      var nombre = 'COPIA ' + base + ' ' + hoy;
      if (dir.getFilesByName(nombre).hasNext()) return;
      DriveApp.getFileById(prop_(PROP_BASE[base])).makeCopy(nombre, dir);
    });
    // Solo manda a la papelera las copias creadas por este script y vencidas
    var archivos = dir.getFiles(), limite = dia_(new Date(Date.now() - DIAS_RETENCION * 86400000));
    while (archivos.hasNext()) {
      var f = archivos.next(), m = /^COPIA SI_(?:Publico|Privado) (\d{4}-\d{2}-\d{2})$/.exec(f.getName());
      if (m && m[1] < limite) f.setTrashed(true);
    }
    return true;
  } catch (err) {
    evento_('copia_fallida', 'Drive', '');
    return false;
  }
}

/** Abre la última copia y compara cada tabla con la hoja actual. No modifica nada. */
function probarRestauracion() {
  var inicio = Date.now(), dir = carpetaCopias_(), res = [];
  ['SI_Publico', 'SI_Privado'].forEach(function (base) {
    var ultima = null, it = dir.getFiles();
    while (it.hasNext()) { var f = it.next(); if (f.getName().indexOf('COPIA ' + base + ' ') === 0 && (!ultima || f.getName() > ultima.getName())) ultima = f; }
    if (!ultima) { res.push(base + ': sin copias'); return; }
    var copia = SpreadsheetApp.openById(ultima.getId()), actual = abrir_(base);
    Object.keys(ESQUEMA[base]).forEach(function (n) { res.push(base + '.' + n + ': copia ' + leer_(copia, n).filas.length + ', actual ' + leer_(actual, n).filas.length); });
  });
  res.push('Tiempo: ' + Math.round((Date.now() - inicio) / 1000) + ' s');
  console.log(res.join('\n'));
  return res;
}

/* ---------- Resumen y limpieza diarios ---------- */
function tareaDiaria() {
  var copia = copiaDiaria(), dominios = revisarDominios_();
  conCandado_(function () {
    var t = tabla_(abrir_('SI_Seguridad'), 'Eventos'), ayer = Date.now() - 86400000, cuenta = {};
    t.filas.forEach(function (e) { if (new Date(e.ultima_vez).getTime() >= ayer) cuenta[e.nivel + ' · ' + e.tipo] = (cuenta[e.nivel + ' · ' + e.tipo] || 0) + Number(e.veces); });
    var lineas = Object.keys(cuenta).sort().map(function (k) { return '- ' + k.replace(/_/g, ' ') + ': ' + cuenta[k]; });
    // Llega todos los días, aunque no haya novedades: si un día no llega, el monitoreo se detuvo
    correo_('Resumen diario de seguridad', [
      'Fecha (Bogotá): ' + ahora_(), 'Copia diaria: ' + (copia ? 'correcta' : 'FALLÓ'), 'Vigilancia: ' + (vigilanciaAlDia_() ? 'activa' : 'DETENIDA'), 'Web publicada: ' + (prop_('WEB_SIN_APROBAR', '') ? 'SIN APROBAR (si la publicaste tú, ejecuta aprobarWeb)' : 'es la aprobada'), 'Fotos de AppSheet: ' + (Number(prop_('FOTOS_PENDIENTES', '0')) ? prop_('FOTOS_PENDIENTES', '0') + ' sin encontrar (ejecuta publicarFotos)' : 'al día') + (Number(prop_('FOTOS_SIN_CERRAR', '0')) ? '. Retiradas: ' + prop_('FOTOS_SIN_CERRAR', '0') + ' sin cerrar (elimínalas en Catalogo_Images)' : ''), 'Dominios parecidos: ' + dominios,
      'Recepción de solicitudes: ' + (prop_('PAUSA', '') === 'si' ? 'EN PAUSA' : 'activa'), '', lineas.length ? 'Eventos de las últimas 24 horas:\n' + lineas.join('\n') : 'Sin eventos en las últimas 24 horas.',
      '', 'Si un día no recibes este correo, el monitoreo se detuvo: ejecuta instalar().'
    ].join('\n'));
    var limite = Date.now() - DIAS_RETENCION * 86400000;
    t.filas.filter(function (e) { return new Date(e.fecha).getTime() < limite; }).sort(function (a, b) { return b._fila - a._fila; }).forEach(function (e) { t.hoja.deleteRow(e._fila); });
  });
}
