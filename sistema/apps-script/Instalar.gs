/**
 * Ejecuta `instalar` una vez desde el editor. Crea lo que falte y no toca datos existentes:
 * se puede repetir sin riesgo.
 */
function instalar() {
  leidas_ = {};
  var P = PropertiesService.getScriptProperties();
  if (!prop_('SI_SEGURIDAD_ID', '')) P.setProperty('SI_SEGURIDAD_ID', SpreadsheetApp.create('SI_Seguridad').getId()); // privado por defecto
  if (!prop_('WHATSAPP_OFICIAL', '')) P.setProperty('WHATSAPP_OFICIAL', '573006949627');
  if (!prop_('SAL', '')) P.setProperty('SAL', aleatorio_());
  if (!prop_('CLAVE_SENUELO', '')) P.setProperty('CLAVE_SENUELO', 'cbm_live_' + aleatorio_().slice(0, 40));
  [['SI_Publico', 'Catalogo'], ['SI_Privado', 'Clientes'], ['SI_Seguridad', 'Eventos']].forEach(function (par) {
    var libro = abrir_(par[0]);
    libro.setSpreadsheetLocale('es_CO');
    libro.setSpreadsheetTimeZone('America/Bogota');
    var hoja1 = libro.getSheetByName('Hoja 1');
    if (hoja1 && hoja1.getLastRow() === 0 && !libro.getSheetByName(par[1])) hoja1.setName(par[1]);
    Object.keys(ESQUEMA[par[0]]).forEach(function (nombre) { prepararHoja_(libro, nombre, ESQUEMA[par[0]][nombre]); });
  });

  var pub = abrir_('SI_Publico'), pri = abrir_('SI_Privado');
  sembrar_(pub, 'Catalogo', CATALOGO_INICIAL);
  sembrar_(pub, 'Categorias', CATALOGO_INICIAL.reduce(function (lista, p) {
    if (!lista.some(function (c) { return c.categoria === p.categoria; })) lista.push({ categoria: p.categoria, orden: lista.length + 1, activo: 'si' });
    return lista;
  }, []));
  sembrar_(pub, 'Configuracion', ceboContacto_());
  var listas = [];
  Object.keys(LISTAS).forEach(function (l) { LISTAS[l].forEach(function (v, i) { listas.push({ lista: l, valor: v, orden: i + 1 }); }); });
  sembrar_(pri, 'Listas', listas);

  // La categoría se elige de la tabla Categorias
  var cat = pub.getSheetByName('Catalogo'), col = Object.keys(ESQUEMA.SI_Publico.Catalogo).indexOf('categoria') + 1;
  cat.getRange(2, col, cat.getMaxRows() - 1, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInRange(pub.getSheetByName('Categorias').getRange('A2:A100'), true).setAllowInvalid(false).build());

  crearSenuelo_();
  protegerColumnas_();
  var hay = ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); });
  // Google da 90 minutos diarios de activadores a una cuenta gratuita: cada 10 minutos deja margen
  if (hay.indexOf('tareaPeriodica') < 0) ScriptApp.newTrigger('tareaPeriodica').timeBased().everyMinutes(10).create();
  if (hay.indexOf('publicarFotos') < 0) ScriptApp.newTrigger('publicarFotos').timeBased().everyMinutes(5).create();
  if (hay.indexOf('vigilar') < 0) ScriptApp.newTrigger('vigilar').timeBased().everyHours(1).create();
  if (hay.indexOf('tareaDiaria') < 0) ScriptApp.newTrigger('tareaDiaria').timeBased().everyDays(1).atHour(6).inTimezone('America/Bogota').create();
  vigilar();
  console.log('Listo. Productos en Catalogo: ' + tabla_(pub, 'Catalogo').filas.length + ' de ' + CATALOGO_INICIAL.length + '. ' + verificarAcceso());
}

function prepararHoja_(libro, nombre, def) {
  var hoja = libro.getSheetByName(nombre) || libro.insertSheet(nombre);
  var campos = Object.keys(def);
  if (hoja.getLastRow() === 0) hoja.getRange(1, 1, 1, campos.length).setValues([campos]);
  var actuales = hoja.getRange(1, 1, 1, Math.max(hoja.getLastColumn(), campos.length)).getValues()[0].map(String);
  campos.forEach(function (c) {
    if (actuales.indexOf(c) < 0) { hoja.getRange(1, hoja.getLastColumn() + 1).setValue(c); actuales.push(c); }
  });
  hoja.setFrozenRows(1);
  hoja.getRange(1, 1, 1, hoja.getLastColumn()).setFontWeight('bold').setBackground('#F3E7C6');
  var filas = hoja.getMaxRows() - 1;
  campos.forEach(function (c) {
    var i = actuales.indexOf(c) + 1, tipo = def[c], rango = hoja.getRange(2, i, filas, 1);
    rango.setNumberFormat(formato_(tipo));
    var v = SpreadsheetApp.newDataValidation(), letra = letra_(i);
    if (tipo.indexOf('lista:') === 0) v.requireValueInList(LISTAS[tipo.slice(6)], true);
    else if (tipo === 'entero' || tipo === 'dinero') v.requireNumberGreaterThanOrEqualTo(0);
    else if (tipo === 'fecha' || tipo === 'fechahora') v.requireDate();
    // Clave sin repetir. Sin separadores para que sirva en cualquier configuración regional
    else if (tipo === 'id') v.requireFormulaSatisfied('=SUMPRODUCT(--(' + letra + '$2:' + letra + '=' + letra + '2))=1');
    else return;
    rango.setDataValidation(v.setAllowInvalid(false).build());
  });
}

function aleatorio_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); }

/** Solo la cuenta dueña (con la que también trabajan el script y AppSheet) edita claves, precios, stock y totales */
function protegerColumnas_() {
  [['SI_Publico', 'Catalogo', ['id', 'precio', 'stock']], ['SI_Publico', 'Solicitudes', ['id_solicitud', 'codigo', 'total']],
   ['SI_Privado', 'Clientes', ['id_cliente']], ['SI_Privado', 'Oportunidades', ['id_solicitud', 'codigo', 'total', 'id_pedido']],
   ['SI_Privado', 'Pedidos', ['id_pedido', 'id_solicitud', 'total']], ['SI_Privado', 'Mov_Inventario', ['id_mov']]
  ].forEach(function (x) {
    var hoja = abrir_(x[0]).getSheetByName(x[1]);
    var ya = hoja.getProtections(SpreadsheetApp.ProtectionType.RANGE).map(function (p) { return p.getDescription(); });
    var columnas = hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0].map(String);
    var proteger = function (rango, nombre) {
      if (ya.indexOf(nombre) >= 0) return;
      var p = rango.protect().setDescription(nombre);
      p.removeEditors(p.getEditors());
      if (p.canDomainEdit()) p.setDomainEdit(false);
    };
    proteger(hoja.getRange(1, 1, 1, hoja.getLastColumn()), 'SI encabezados');
    x[2].forEach(function (c) { proteger(hoja.getRange(2, columnas.indexOf(c) + 1, hoja.getMaxRows() - 1, 1), 'SI ' + c); });
  });
}

function letra_(n) { var s = ''; while (n > 0) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); } return s; }

function sembrar_(libro, nombre, filas) {
  var t = tabla_(libro, nombre);
  if (!t.filas.length) agregar_(t, filas.map(copiar_));
}

/** Dice si alguna de las hojas se puede abrir con el enlace */
function verificarAcceso() {
  var abiertas = ['SI_PRIVADO_ID', 'SI_PUBLICO_ID'].filter(function (p) {
    return DriveApp.getFileById(prop_(p)).getSharingAccess() !== DriveApp.Access.PRIVATE;
  });
  var msg = abiertas.length ? 'ATENCIÓN: abiertas a quien tenga el enlace: ' + abiertas.join(', ') : 'Acceso correcto: ambas hojas son restringidas.';
  console.log(msg);
  return msg;
}

/** Pasa de datos DEMO a reales. Se niega mientras alguna hoja esté abierta. */
function activarModoReal() {
  if (verificarAcceso().indexOf('ATENCIÓN') === 0) throw new Error('Primero restringe el acceso de las dos hojas.');
  if (!prop_('CORREO_CEO', '')) throw new Error('Falta CORREO_CEO: sin él no recibes alertas.');
  PropertiesService.getScriptProperties().setProperty('MODO', 'REAL');
  console.log('Modo REAL activo');
}
