/** Acceso a las hojas por nombre de columna: mover columnas no rompe nada. */

function prop_(nombre, porDefecto) {
  var v = PropertiesService.getScriptProperties().getProperty(nombre);
  return v === null || v === '' ? porDefecto : v;
}

function abrir_(cual) {
  var id = prop_(PROP_BASE[cual]);
  if (!id) throw new Error('Falta la propiedad del ID de ' + cual);
  return SpreadsheetApp.openById(id);
}

function baseDe_(tabla) {
  return Object.keys(ESQUEMA).filter(function (b) { return ESQUEMA[b][tabla]; })[0];
}

var leidas_ = {}; // cada tabla se lee una sola vez por ejecución

/** Lee una tabla: { hoja, columnas, filas:[{campo:valor, _fila:n}] } */
function tabla_(libro, nombre) {
  return leidas_[nombre] || (leidas_[nombre] = leer_(libro, nombre));
}

function leer_(libro, nombre) {
  var hoja = libro.getSheetByName(nombre);
  if (!hoja) throw new Error('Falta la pestaña ' + nombre);
  var ancho = hoja.getLastColumn(), alto = hoja.getLastRow();
  var datos = ancho && alto ? hoja.getRange(1, 1, alto, ancho).getValues() : [[]];
  var columnas = datos[0].map(function (c) { return String(c).trim(); });
  Object.keys(ESQUEMA[baseDe_(nombre)][nombre]).forEach(function (c) {
    if (columnas.indexOf(c) < 0) throw new Error('Falta la columna ' + nombre + '.' + c);
  });
  var filas = [];
  for (var i = 1; i < datos.length; i++) {
    if (datos[i].join('') === '') continue;
    var o = { _fila: i + 1 };
    for (var j = 0; j < columnas.length; j++) o[columnas[j]] = datos[i][j];
    filas.push(o);
  }
  return { nombre: nombre, hoja: hoja, columnas: columnas, filas: filas };
}

function formato_(tipo) {
  if (tipo === 'entero' || tipo === 'dinero' || tipo === 'signo') return '0';
  if (tipo === 'fecha') return 'yyyy-mm-dd';
  if (tipo === 'fechahora') return 'yyyy-mm-dd hh:mm:ss';
  return '@';
}

function agregar_(t, objetos) {
  if (!objetos.length) return;
  var def = ESQUEMA[baseDe_(t.nombre)][t.nombre];
  var desde = t.hoja.getLastRow() + 1;
  var faltan = desde + objetos.length - 1 - t.hoja.getMaxRows();
  if (faltan > 0) t.hoja.insertRowsAfter(t.hoja.getMaxRows(), faltan);
  var rango = t.hoja.getRange(desde, 1, objetos.length, t.columnas.length);
  // El formato va antes del valor: así el celular y los códigos quedan como texto
  rango.setNumberFormats(objetos.map(function () { return t.columnas.map(function (c) { return formato_(def[c]); }); }));
  rango.setValues(objetos.map(function (o) { return t.columnas.map(function (c) { return o[c] === undefined || o[c] === null ? '' : o[c]; }); }));
  objetos.forEach(function (o, i) { o._fila = desde + i; t.filas.push(o); });
}

function poner_(t, fila, cambios) {
  Object.keys(cambios).forEach(function (c) {
    if (fila[c] === cambios[c]) return;
    t.hoja.getRange(fila._fila, t.columnas.indexOf(c) + 1).setValue(cambios[c]);
    fila[c] = cambios[c];
  });
}

function buscar_(t, campo, valor) {
  for (var i = 0; i < t.filas.length; i++) if (String(t.filas[i][campo]) === String(valor)) return t.filas[i];
  return null;
}
function filtrar_(t, campo, valor) {
  return t.filas.filter(function (f) { return String(f[campo]) === String(valor); });
}

function esSi_(v) { return v === true || /^(si|sí|s|true|1|x)$/i.test(String(v).trim()); }

/** Precio entero en COP, o '' si está vacío o no es válido */
function precio_(v) {
  if (v === '' || v === null || v === undefined) return '';
  var n = Number(v);
  return isFinite(n) && n > 0 && Math.floor(n) === n ? n : '';
}

function soloDigitos_(v) { return String(v).replace(/\D/g, ''); }

/** Celular colombiano escrito a mano sin indicativo -> con 57 */
function celular_(v) {
  var d = soloDigitos_(v);
  return d.length === 10 && d.charAt(0) === '3' ? '57' + d : d;
}

function conCandado_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  leidas_ = {};
  conCandado_.activo = true;
  try { return fn(); } finally { SpreadsheetApp.flush(); conCandado_.activo = false; lock.releaseLock(); }
}
