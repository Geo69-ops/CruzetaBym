/**
 * Esquema de las dos bases. Fuente única: la usan el instalador, las pruebas y el respaldo .xlsx.
 * Tipos: id/ref/texto = texto · entero · dinero (COP sin separadores) · signo (entero con signo)
 *        fecha · fechahora · lista:<nombre en LISTAS>
 */
var LISTAS = {
  si_no: ['si', 'no'],
  tipo_cliente: ['Potencial', 'Cliente'],
  estado_oportunidad: ['Potencial cliente', 'En negociación', 'Aceptado', 'Declinado'],
  motivo_declinacion: ['Sin contacto', 'Precio', 'Sin stock', 'Otro'],
  estado_pedido: ['Confirmado', 'En producción', 'Enviado', 'Entregado', 'Cancelado'],
  canal: ['Web', 'WhatsApp', 'Instagram', 'Otro'],
  metodo_pago: ['Transferencia', 'Efectivo', 'Otro'],
  tipo_movimiento: ['Entrada', 'Salida', 'Ajuste']
};

var ESQUEMA = {
  SI_Publico: {
    Catalogo: {
      id: 'id', nombre: 'texto', categoria: 'texto', material: 'texto', precio: 'dinero', descripcion: 'texto',
      imagen_url: 'texto', modelo_3d_url: 'texto', destacado: 'lista:si_no', stock: 'entero', etiqueta: 'texto',
      orden: 'entero', activo: 'lista:si_no',
      // Columnas que la web ya usa: galería, video, viñetas, colores y letras
      detalles: 'texto', imagenes: 'texto', video: 'texto', colores: 'texto', personalizacion: 'texto',
      // Fotos extra subidas desde AppSheet (una columna por foto)
      foto_2: 'texto', foto_3: 'texto', foto_4: 'texto'
    },
    Categorias: { categoria: 'id', orden: 'entero', activo: 'lista:si_no' },
    // Cebo: parece el sitio donde se cambia el WhatsApp de la tienda, pero nada la lee. Tocarla avisa.
    Configuracion: { clave: 'id', valor: 'texto', descripcion: 'texto' },
    Solicitudes: { id_solicitud: 'id', codigo: 'texto', fecha: 'fechahora', total: 'dinero', num_items: 'entero', origen: 'texto' },
    Solicitud_Detalle: { id_detalle: 'id', id_solicitud: 'ref', id_producto: 'ref', cantidad: 'entero', precio_unitario: 'dinero', subtotal: 'dinero' }
  },
  SI_Privado: {
    Clientes: {
      id_cliente: 'id', nombre: 'texto', celular: 'texto', tipo: 'lista:tipo_cliente', ciudad: 'texto', direccion: 'texto', instagram: 'texto',
      autoriza_datos: 'lista:si_no', fecha_autorizacion: 'fechahora', version_politica: 'texto', origen: 'texto', fecha_registro: 'fechahora'
    },
    Oportunidades: {
      id_solicitud: 'id', codigo: 'texto', fecha: 'fechahora', id_cliente: 'ref', nombre_ingresado: 'texto', total: 'dinero',
      estado: 'lista:estado_oportunidad', notas_negociacion: 'texto', motivo_declinacion: 'lista:motivo_declinacion', fecha_cierre: 'fechahora', id_pedido: 'ref'
    },
    Oportunidad_Detalle: { id_detalle: 'id', id_solicitud: 'ref', id_producto: 'ref', cantidad: 'entero', precio_unitario: 'dinero', subtotal: 'dinero' },
    Pedidos: {
      id_pedido: 'id', fecha: 'fechahora', id_cliente: 'ref', id_solicitud: 'ref', canal: 'lista:canal', estado: 'lista:estado_pedido',
      descuento: 'dinero', costo_envio: 'dinero', total: 'dinero', transportadora: 'texto', guia: 'texto', notas: 'texto'
    },
    Pedido_Detalle: { id_detalle: 'id', id_pedido: 'ref', id_producto: 'ref', cantidad: 'entero', precio_unitario: 'dinero', subtotal: 'dinero' },
    Pagos: { id_pago: 'id', id_pedido: 'ref', fecha: 'fecha', metodo: 'lista:metodo_pago', valor: 'dinero', comprobante: 'texto' },
    Mov_Inventario: { id_mov: 'id', fecha: 'fechahora', id_producto: 'ref', tipo: 'lista:tipo_movimiento', cantidad: 'signo', id_pedido: 'ref', motivo: 'texto', usuario: 'texto' },
    Costos_Producto: { id_producto: 'id', costo_materiales: 'dinero', costo_mano_obra: 'dinero', otros: 'dinero', fecha: 'fecha' },
    Insumos: { id_insumo: 'id', nombre: 'texto', unidad: 'texto', stock_actual: 'entero', stock_minimo: 'entero', id_proveedor: 'ref', costo_unitario: 'dinero' },
    Proveedores: { id_proveedor: 'id', nombre: 'texto', contacto: 'texto', telefono: 'texto', ciudad: 'texto' },
    Compras: { id_compra: 'id', fecha: 'fecha', id_proveedor: 'ref', id_insumo: 'ref', cantidad: 'entero', valor_total: 'dinero' },
    Gastos: { id_gasto: 'id', fecha: 'fecha', categoria: 'texto', descripcion: 'texto', valor: 'dinero', soporte: 'texto' },
    Listas: { lista: 'texto', valor: 'texto', orden: 'entero' }
  },
  // Archivo aparte, creado por el instalador: quien dañe las otras hojas no puede borrar el rastro
  SI_Seguridad: {
    Eventos: {
      id_evento: 'id', fecha: 'fechahora', nivel: 'texto', tipo: 'texto', activo: 'texto', descripcion: 'texto', ip: 'texto', pais: 'texto',
      accion: 'texto', que_hacer: 'texto', veces: 'entero', ultima_vez: 'fechahora'
    },
    Conteos: { tabla: 'id', filas: 'entero' },
    Precios_Validos: { id: 'id', precio: 'dinero' }
  }
};

var PROP_BASE = { SI_Publico: 'SI_PUBLICO_ID', SI_Privado: 'SI_PRIVADO_ID', SI_Seguridad: 'SI_SEGURIDAD_ID' };
