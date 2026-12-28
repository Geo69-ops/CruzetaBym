# App del CEO en AppSheet

## Qué exige plan pago
Consultado el 28 de diciembre de 2026 en la [página de precios](https://about.appsheet.com/pricing/) y la ayuda de AppSheet. Confírmalo antes de pagar.

| Función | Plan |
|---|---|
| Probar la app con hasta 10 usuarios | Gratis |
| Usar la app de forma definitiva, con inicio de sesión y usuarios autorizados | Starter (USD 5 por usuario al mes) o superior |
| Correos y notificaciones desde AppSheet | Starter o superior |
| Bot que llama a Apps Script (["Call a script"](https://support.google.com/appsheet/answer/11997142)) | Core (USD 10) o superior |
| [Filtros de seguridad](https://support.google.com/appsheet/answer/10104488) y bots programados | Core o superior |

**Sin Core también funciona:** el script revisa los estados cada 10 minutos. Con Core, el pedido se crea al instante.

**Aviso de solicitud nueva:** lo envía Apps Script por correo. AppSheet [no reacciona](https://support.google.com/appsheet/answer/11520310) a filas escritas por un script.

## 1. Crear la app
1. **Create → App → Start with existing data** y elige `SI_Privado`, tabla `Oportunidades`.
2. En **Data**, agrega las demás tablas de `SI_Privado` y, de `SI_Publico`, `Catalogo` y `Categorias`.
3. **Security → Require sign-in**: activado. En **Share**, agrega solo los correos autorizados. No actives "Allow all signed-in users".

## 2. Columnas
- **Clave (Key):** la primera columna de cada tabla. Valor inicial `UNIQUEID()`, salvo `Catalogo[id]` y `Oportunidades[id_solicitud]`. En `Listas` usa la clave que propone AppSheet.
- **Ref:** `id_cliente` → Clientes · `id_producto` → Catalogo · `id_solicitud` → Oportunidades · `id_pedido` → Pedidos · `id_proveedor` → Proveedores · `id_insumo` → Insumos. En los detalles marca **Is a part of**.
- **Enum:** estados, tipos, canal y método, con los valores de la tabla `Listas`.
- **Price, 0 decimales:** precios y totales. **Phone:** `celular`. **Image:** `imagen_url`, `foto_2`, `foto_3` y `foto_4`.
- **Solo lectura:** `Catalogo[stock]`, `Pedidos[total]`, `Oportunidades[total]`, `[id_pedido]` y `[fecha_cierre]`.
- `subtotal`, App formula: `[cantidad] * [precio_unitario]`
- `motivo_declinacion`, Show_If y Required_If: `[estado] = "Declinado"`
- `Oportunidades[estado]`, Editable_If: `ISBLANK([id_pedido])`

Columna virtual `falta_stock` en Oportunidades:
```
SELECT(Oportunidad_Detalle[id_producto], AND(
  [id_solicitud] = [_THISROW].[id_solicitud],
  ISNOTBLANK([id_producto].[stock]),
  [cantidad] > [id_producto].[stock]))
```

## 3. Botones de Potenciales clientes
| Botón | Tipo | Valor | Se muestra si |
|---|---|---|---|
| Escribir por WhatsApp | External: open a URL | `CONCATENATE("https://wa.me/", [id_cliente].[celular], "?text=", ENCODEURL("Hola " & [nombre_ingresado] & ", te escribo de Cruzeta by M por tu solicitud " & [codigo] & "."))` | siempre |
| Aceptar | Data: set values | `estado` = `"Aceptado"` | `AND(ISBLANK([id_pedido]), IN([estado], {"Potencial cliente", "En negociación"}), COUNT([falta_stock]) = 0)` |
| Declinar | App: go to another view | `LINKTOROW([id_solicitud], "Oportunidades_Form")`: elige Declinado y el motivo | `ISBLANK([id_pedido])` |

Activa **Needs confirmation** en Aceptar. Si el stock no alcanza, el botón no aparece y se ve `falta_stock`; además el script lo revisa otra vez, devuelve la solicitud a "En negociación" y avisa por correo.

## 4. Vistas
| Vista | Datos |
|---|---|
| Potenciales clientes | Slice de Oportunidades con estado Potencial cliente o En negociación: nombre, celular, código, productos, total y botones |
| Pedidos | Pedidos, agrupados por estado |
| Catálogo | Catalogo, ordenado por `orden` |
| Inventario | Mov_Inventario, más un slice de Catalogo con stock |
| Clientes | Clientes, agrupados por tipo |
| Finanzas | Pagos, Gastos, Compras y Costos_Producto |

## 5. Bots (solo con plan Core)
| Evento | Condición | Tarea |
|---|---|---|
| Oportunidades, Updates | `AND([estado] = "Aceptado", ISBLANK([id_pedido]))` | Call a script → `procesarOportunidad([id_solicitud])` |
| Pedidos, Updates | `[estado] = "Cancelado"` | Call a script → `sincronizarStock()` |
| Mov_Inventario, Adds | — | Call a script → `sincronizarStock()` |
| Catalogo, Adds and updates | — | Call a script → `publicarFotos()` |

## 6. Uso diario
- **Inventario:** registra una *Entrada* por producto. Un producto sin movimientos no lleva stock: se vende por encargo y nunca sale agotado.
- **Venta por fuera de la web:** crea el pedido y registra tú la *Salida*, con su `id_pedido`. Si luego lo cancelas, el stock vuelve solo.
- **Cancelar es definitivo:** para retomar la venta crea un pedido nuevo.
- **Fotos:** súbelas o cámbialas en el formulario de Catálogo: `imagen_url` es la principal y `foto_2` a `foto_4` van a la galería. El script las publica solo, cada 5 minutos, esté o no en modo real (al instante con el bot) y la tienda las muestra unos 10 minutos después.
- **Dónde quedan:** AppSheet las guarda en `Catalogo_Images`, junto a `SI_Publico`. No muevas ni renombres esa carpeta. El script deja visible con el enlace **cada foto del catálogo**, nada más.
- **Al quitar o cambiar una foto,** el script cierra el archivo anterior en unos 5 minutos. No lo borra. Google y la tienda pueden tardar unos minutos más en dejar de mostrarla, y la copia guardada en la web se va en la siguiente publicación (cada hora).
- **Mira la foto antes de guardar:** todo lo que subas a esas columnas se publica solo.
- Toma las fotos verticales y sin datos personales a la vista. Apaga la ubicación de la cámara: podría quedar guardada en el archivo.
