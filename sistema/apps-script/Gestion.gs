/**
 * Reglas del negocio. El CEO solo cambia el estado en AppSheet; esto hace el resto.
 * Se ejecuta cada 10 minutos (disparador) y, con plan AppSheet Core, al instante desde un bot.
 * Cada paso revisa si ya se hizo: repetirlo no duplica pedidos ni movimientos.
 */
function procesarTodo() {
  return conCandado_(function () {
    var pri = abrir_('SI_Privado');
    var ops = tabla_(pri, 'Oportunidades');
    ops.filas.forEach(function (op) { oportunidad_(pri, ops, op); });
    pedidos_(pri);
    return stock_(pri);
  });
}

/** Para el bot de AppSheet: devuelve el mensaje que ve el CEO */
function procesarOportunidad(id_solicitud) {
  return conCandado_(function () {
    var pri = abrir_('SI_Privado');
    var ops = tabla_(pri, 'Oportunidades');
    var op = buscar_(ops, 'id_solicitud', id_solicitud);
    if (!op) return 'No se encontró la solicitud';
    var msg = oportunidad_(pri, ops, op);
    stock_(pri);
    return msg;
  });
}

/** Para el bot de AppSheet al cancelar un pedido o registrar un movimiento */
function sincronizarStock() { return procesarTodo(); }

function oportunidad_(pri, ops, op) {
  // Un pedido ya creado no se deshace cambiando la oportunidad: se cancela el pedido
  if (op.id_pedido !== '') {
    if (op.estado !== 'Aceptado') poner_(ops, op, { estado: 'Aceptado' });
    return 'Ya tiene el pedido ' + op.id_pedido;
  }
  if (op.estado === 'Aceptado') return aceptar_(pri, ops, op);
  if (op.estado === 'Declinado') {
    if (op.motivo_declinacion === '') {
      poner_(ops, op, { estado: 'En negociación' });
      return 'Para declinar elige un motivo';
    }
    if (op.fecha_cierre === '') poner_(ops, op, { fecha_cierre: new Date() });
    return 'Declinada';
  }
  // Abierta: el total sigue a lo que se negocia en el detalle
  recalcular_(pri, ops, op);
  return 'Abierta';
}

function recalcular_(pri, ops, op) {
  var det = tabla_(pri, 'Oportunidad_Detalle');
  var lineas = filtrar_(det, 'id_solicitud', op.id_solicitud);
  lineas.forEach(function (l) {
    var sub = l.precio_unitario === '' || l.cantidad === '' ? '' : Number(l.precio_unitario) * Number(l.cantidad);
    poner_(det, l, { subtotal: sub });
  });
  if (lineas.length) poner_(ops, op, { total: sumar_(lineas) });
  return lineas;
}

function aceptar_(pri, ops, op) {
  var devolver = function (motivo) {
    poner_(ops, op, { estado: 'En negociación', notas_negociacion: (op.notas_negociacion ? op.notas_negociacion + '\n' : '') + '[Sistema] No se aceptó: ' + motivo });
    avisar_('No se pudo aceptar ' + op.codigo, motivo);
    return 'No se aceptó: ' + motivo;
  };
  var pedidos = tabla_(pri, 'Pedidos');
  var movs = tabla_(pri, 'Mov_Inventario');
  var pedido = buscar_(pedidos, 'id_solicitud', op.id_solicitud);
  var lineas = recalcular_(pri, ops, op);

  if (!pedido) {
    if (!lineas.length) return devolver('no tiene productos.');
    for (var i = 0; i < lineas.length; i++) {
      var c = Number(lineas[i].cantidad);
      if (!(c >= 1) || Math.floor(c) !== c) return devolver('revisa la cantidad de ' + lineas[i].id_producto + '.');
      if (precio_(lineas[i].precio_unitario) === '') return devolver('falta el precio de ' + lineas[i].id_producto + '.');
    }
    var hay = saldos_(movs), pide = porProducto_(lineas);
    var cortos = Object.keys(pide).filter(function (id) { return hay[id] !== undefined && hay[id] < pide[id]; });
    if (cortos.length) return devolver('stock insuficiente de ' + cortos.map(function (id) { return id + ' (hay ' + hay[id] + ', se piden ' + pide[id] + ')'; }).join(', ') + '.');
    pedido = {
      id_pedido: siguientePedido_(pedidos), fecha: new Date(), id_cliente: op.id_cliente, id_solicitud: op.id_solicitud,
      canal: 'Web', estado: 'Confirmado', total: sumar_(lineas)
    };
    agregar_(pedidos, [pedido]);
  }

  // Desde aquí cada paso se puede repetir sin duplicar
  var idp = pedido.id_pedido;
  var detalle = tabla_(pri, 'Pedido_Detalle');
  if (!filtrar_(detalle, 'id_pedido', idp).length) {
    agregar_(detalle, lineas.map(function (l, i) {
      return { id_detalle: idp + '-' + (i + 1), id_pedido: idp, id_producto: l.id_producto, cantidad: Number(l.cantidad), precio_unitario: Number(l.precio_unitario), subtotal: Number(l.subtotal) };
    }));
  }
  // Solo descuenta los productos con inventario; los que se tejen por encargo no llevan stock
  var saldos = saldos_(movs), total = porProducto_(filtrar_(detalle, 'id_pedido', idp));
  agregar_(movs, Object.keys(total).filter(function (id) {
    return saldos[id] !== undefined && !buscar_(movs, 'id_mov', idp + '-S-' + id);
  }).map(function (id) {
    return { id_mov: idp + '-S-' + id, fecha: new Date(), id_producto: id, tipo: 'Salida', cantidad: total[id], id_pedido: idp, motivo: 'Venta ' + op.codigo, usuario: 'sistema' };
  }));
  var clientes = tabla_(pri, 'Clientes');
  var cli = buscar_(clientes, 'id_cliente', op.id_cliente);
  if (cli) poner_(clientes, cli, { tipo: 'Cliente' });
  // El id del pedido se escribe al final: es la marca de "terminado"
  poner_(ops, op, { fecha_cierre: new Date(), id_pedido: idp });
  return 'Pedido ' + idp + ' creado';
}

/** Totales de pedidos y devolución del stock, una sola vez, de los cancelados */
function pedidos_(pri) {
  var pedidos = tabla_(pri, 'Pedidos'), detalle = tabla_(pri, 'Pedido_Detalle'), movs = tabla_(pri, 'Mov_Inventario');
  pedidos.filas.forEach(function (p) {
    var lineas = filtrar_(detalle, 'id_pedido', p.id_pedido);
    if (lineas.length) {
      lineas.forEach(function (l) { poner_(detalle, l, { subtotal: Number(l.cantidad) * Number(l.precio_unitario) }); });
      poner_(pedidos, p, { total: sumar_(lineas) - (Number(p.descuento) || 0) + (Number(p.costo_envio) || 0) });
    }
    if (p.estado !== 'Cancelado') return;
    agregar_(movs, filtrar_(movs, 'id_pedido', p.id_pedido).filter(function (m) {
      return m.tipo === 'Salida' && !buscar_(movs, 'id_mov', m.id_mov + '-DEV');
    }).map(function (m) {
      return { id_mov: m.id_mov + '-DEV', fecha: new Date(), id_producto: m.id_producto, tipo: 'Entrada', cantidad: m.cantidad, id_pedido: p.id_pedido, motivo: 'Pedido cancelado', usuario: 'sistema' };
    }));
  });
}

/** Saldo por producto. Sin movimientos = sin control de stock (se teje por encargo). */
function saldos_(movs) {
  var s = {};
  movs.filas.forEach(function (m) {
    var n = Number(m.cantidad) || 0;
    var delta = m.tipo === 'Entrada' ? Math.abs(n) : m.tipo === 'Salida' ? -Math.abs(n) : n;
    s[m.id_producto] = (s[m.id_producto] || 0) + delta;
  });
  return s;
}

function porProducto_(lineas) {
  var s = {};
  lineas.forEach(function (l) { s[l.id_producto] = (s[l.id_producto] || 0) + Number(l.cantidad); });
  return s;
}

function siguientePedido_(pedidos) {
  var max = pedidos.filas.reduce(function (m, p) {
    var x = /^PED-(\d+)$/.exec(String(p.id_pedido));
    return x ? Math.max(m, Number(x[1])) : m;
  }, 0);
  return 'PED-' + ('0000' + (max + 1)).slice(-Math.max(4, String(max + 1).length));
}

/** Escribe únicamente la columna `stock` de Catalogo, y solo donde cambió */
function stock_(pri) {
  var saldos = saldos_(tabla_(pri, 'Mov_Inventario'));
  var cat = tabla_(abrir_('SI_Publico'), 'Catalogo'), n = 0;
  cat.filas.forEach(function (p) {
    var nuevo = saldos[p.id] === undefined ? '' : Math.max(0, saldos[p.id]);
    if (String(p.stock) !== String(nuevo)) { poner_(cat, p, { stock: nuevo }); n++; }
  });
  return 'Stock actualizado en ' + n + ' productos';
}

/**
 * Fotos subidas o cambiadas en AppSheet. La celda guarda una ruta (Catalogo_Images/archivo.jpg), no una dirección web.
 * Busca el archivo, lo deja visible para cualquiera con el enlace y escribe la dirección pública.
 * Solo publica imágenes de la carpeta de fotos del catálogo: nunca un comprobante ni otro archivo del Drive.
 */
var COLUMNAS_FOTO = ['imagen_url', 'foto_2', 'foto_3', 'foto_4'];
function publicarFotos() {
  var res = conCandado_(function () {
    var cat = tabla_(abrir_('SI_Publico'), 'Catalogo'), n = 0, faltan = [];
    cat.filas.forEach(function (p) {
      var cambios = {};
      COLUMNAS_FOTO.forEach(function (c) {
        var ruta = String(p[c] || '').trim();
        if (!ruta || /^https?:/i.test(ruta) || /^\/?products\//.test(ruta)) return;
        try {
          var f = buscarFoto_(ruta);
          if (!f) throw new Error('no encontrada');
          f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
          cambios[c] = 'https://lh3.googleusercontent.com/d/' + f.getId();
          n++;
        } catch (err) { faltan.push(p.nombre + ' (' + c + ')'); } // se reintenta en 10 minutos
      });
      poner_(cat, p, cambios);
    });
    PropertiesService.getScriptProperties().setProperty('FOTOS_PENDIENTES', String(faltan.length));
    return { n: n, faltan: faltan };
  });
  var c = cerrarFotosSinUso_();
  var texto = res.n + ' fotos publicadas' + (c.cerradas ? '. ' + c.cerradas + ' cerradas' : '') + (c.fallidas ? '. ' + c.fallidas + ' sin cerrar' : '') +
    (res.faltan.length ? '. Sin encontrar: ' + res.faltan.join(', ') : '');
  if (res.n || res.faltan.length || c.cerradas || c.fallidas) console.log(texto);
  return texto;
}

/** Todo lo que el catálogo usa como foto, en un solo texto. Vacío si no hay productos. */
function fotosEnUso_() {
  return conCandado_(function () {
    return tabla_(abrir_('SI_Publico'), 'Catalogo').filas.map(function (p) {
      return COLUMNAS_FOTO.concat('imagenes').map(function (c) { return String(p[c] || ''); }).join('\n');
    }).join('\n').trim();
  });
}

/**
 * Cierra las fotos de Catalogo_Images que ya no usa ninguna pieza (se cambiaron o se quitaron). No borra nada.
 * Recorre la carpeta solo si el catálogo cambió, o una vez al día: Google limita el tiempo de los disparadores.
 */
function cerrarFotosSinUso_() {
  var P = PropertiesService.getScriptProperties(), enUso = fotosEnUso_(), sobran = [], r = { cerradas: 0, fallidas: 0 };
  if (!enUso) return r; // catálogo vacío o a medio cargar: no se toca nada
  var marca = huella_(ahora_().slice(0, 10) + enUso);
  if (prop_('FOTOS_REVISADAS', '') === marca) return r;
  var usa = function (texto, f) { return texto.indexOf(f.getId()) >= 0 || texto.indexOf(f.getName()) >= 0; };
  try {
    var padres = DriveApp.getFileById(prop_(PROP_BASE.SI_Publico)).getParents();
    while (padres.hasNext()) {
      var dirs = padres.next().getFoldersByName('Catalogo_Images');
      while (dirs.hasNext()) {
        var a = dirs.next().getFiles();
        while (a.hasNext()) { var f = a.next(); if (!usa(enUso, f) && f.getSharingAccess() !== DriveApp.Access.PRIVATE) sobran.push(f); }
      }
    }
    // Se vuelve a leer la hoja: otra ejecución pudo publicar una foto mientras tanto
    if (sobran.length) enUso = fotosEnUso_();
    if (enUso) sobran.forEach(function (f) {
      if (usa(enUso, f)) return;
      try { cerrarArchivo_(f); r.cerradas++; } catch (err) { r.fallidas++; }
    });
  } catch (err) { r.fallidas++; }
  P.setProperty('FOTOS_SIN_CERRAR', String(r.fallidas));
  if (!r.fallidas) P.setProperty('FOTOS_REVISADAS', marca); // si algo falló, se reintenta en 10 minutos
  return r;
}

/** AppSheet guarda las fotos en Catalogo_Images, junto a SI_Publico. CARPETA_FOTOS_ID (opcional) agrega otra carpeta. */
function buscarFoto_(ruta) {
  var partes = ruta.replace(/^\.?\//, '').split('/'), nombre = partes.pop(), dirs = [], extra = prop_('CARPETA_FOTOS_ID', '');
  if (partes.length === 1 && /^Catalogo(_|$)/i.test(partes[0])) {
    var padres = DriveApp.getFileById(prop_(PROP_BASE.SI_Publico)).getParents();
    while (padres.hasNext()) { var d = padres.next().getFoldersByName(partes[0]); while (d.hasNext()) dirs.push(d.next()); }
  }
  if (extra) dirs.push(DriveApp.getFolderById(extra));
  for (var i = 0; i < dirs.length; i++) {
    var a = dirs[i].getFilesByName(nombre);
    while (a.hasNext()) { var f = a.next(); if (/^image\/(jpeg|png|webp|heic|heif)$/.test(f.getMimeType())) return f; }
  }
  return null;
}

/** Disparador periódico de respaldo */
function tareaPeriodica() {
  // Vigilancia cruzada, y primero: debe avisar aunque lo demás falle
  if (prop_('LATIDO_VIGILANCIA', '') && !vigilanciaAlDia_()) evento_('vigilancia_detenida', 'Apps Script', '');
  // Las fotos primero y aparte: un problema en los pedidos no debe frenarlas
  try { publicarFotos(); } catch (err) { console.error('Fotos: ' + err.message); }
  procesarTodo();
}
