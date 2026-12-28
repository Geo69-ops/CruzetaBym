# Incidente de seguridad: qué hacer

**Primeros 10 minutos: frena, guarda evidencia y después arregla. No borres nada ni contestes al atacante.**

## 1. Frenar
| Qué pasa | Qué haces | Qué sigue funcionando |
|---|---|---|
| Llegan solicitudes falsas o sospechas una fuga | Apps Script → ejecuta `pausar`. Para volver: `reanudar` | Catálogo y WhatsApp |
| La web tiene algo que no publicaste | Sección 4 | Hojas |
| Entraron a una cuenta | Sección 3 | — |
| El WhatsApp publicado no es el +57 300 694 9627 | Avisa ya por Instagram que nadie pague, y sección 4 | — |

## 2. Guardar evidencia
1. Capturas con fecha, hora y dirección completa.
2. En `SI_Seguridad`: Archivo → Crear una copia. La bitácora borra lo que pase de 30 días.
3. Anota cuándo lo detectaste: desde ahí cuentan los plazos de la sección 6.

## 3. Cerrar sesiones y cambiar claves
1. **Google:** Cuenta → Seguridad → Tus dispositivos: cierra los que no conozcas. Cambia la contraseña y revisa las aplicaciones con acceso.
2. **GitHub:** Settings → Sessions, cierra las ajenas. Revisa también las claves SSH y los tokens.
3. **WhatsApp:** Dispositivos vinculados → cerrar todos. Cambia el PIN.
4. **AppSheet:** revisa con quién está compartida la app.
5. **Claves del sistema:** `FIRMA_SECRETO` se cambia a la vez en Cloudflare y Apps Script. El token de Telegram se renueva en BotFather. Si alguien usó la clave falsa, borra `CLAVE_SENUELO` y ejecuta `instalar` para crear otra.

## 4. Volver a la web anterior
Ensayado el 28 de diciembre de 2026 en una copia aparte: 25 segundos para preparar y comprobar, y entre 40 y 70 segundos para que GitHub publique.

1. En GitHub Desktop: History → clic derecho en el cambio malo → **Revert changes in commit** → Push.
2. Espera la marca verde en la pestaña Actions y revisa la tienda en tu celular.
3. Ejecuta `aprobarWeb`.

No uses "Re-run" en una publicación antigua: la actualización de cada hora volvería a poner la versión mala.

## 5. Restaurar las hojas
1. Cambio reciente: abre la hoja → Archivo → Historial de versiones → elige la anterior al problema → Restaurar.
2. Hoja borrada: búscala en la papelera de Drive. Si no está, usa la última copia de la carpeta "Cruzeta - Copias de seguridad". Copia las filas a la hoja original para no perder el enlace con la tienda.
3. Ejecuta `probarRestauracion`: compara cuántas filas hay en la copia y en la hoja.

## 6. Si se vieron o perdieron datos de clientes
**Reporte a la SIC:** sin demora y **a más tardar 15 días hábiles** después de detectarlo y ponerlo en conocimiento de quien lo atiende. Aplica aunque la marca no esté obligada a registrar sus bases de datos. Se hace en la web de la SIC, sección de Protección de Datos Personales, módulo "Reporte de incidentes de seguridad".

Ten a mano: qué pasó y cuándo, qué datos y cuántas personas, la causa y qué hiciste. Una vez radicado no se puede modificar.

**Aviso a los clientes:** no encontramos un plazo fijo en la Ley 1581. La guía de la SIC pide evaluar cada caso y avisar para que puedan protegerse. Recomendación: si hay riesgo de estafa, avisa el mismo día por WhatsApp.
> Hola, soy Cruzeta by M. El [fecha] detectamos un acceso no autorizado a [datos]. Solo vendemos por el +57 300 694 9627: si te escriben de otro número, no pagues. Ya hicimos [medida]. Para dudas, escríbenos aquí.

Guarda prueba del reporte y de los avisos.

Esto orienta, no reemplaza a un abogado. Fuentes: [Ley 1581 de 2012, art. 17 literal n](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981), [concepto de la SIC](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/cumplimiento-de-la-obligacion-del-reporte-de-incidentes-de-seguridad), [guía de incidentes de la SIC](https://www.sic.gov.co/sites/default/files/files/Publicaciones/Guia_gestion_incidentes_dic21_2020.pdf). Consultadas el 28 de diciembre de 2026.
