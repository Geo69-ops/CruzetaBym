# Poner en marcha el sistema (unos pasos, una sola vez)

Haz todo con la cuenta de Google dueña de las dos hojas.

## 1. Restringir las hojas
En `SI_Publico` y en `SI_Privado`: **Compartir → Acceso general → Restringido**. El 28 de diciembre de 2026 `SI_Privado` ya estaba restringida y `SI_Publico` seguía abierta con el enlace.

## 2. Crear el script
1. En [script.google.com](https://script.google.com) crea un **proyecto nuevo**. Debe ser independiente: AppSheet no acepta scripts creados desde dentro de una hoja.
2. Crea un archivo por cada `.gs` de `sistema/apps-script/` y pega su contenido: Esquema, Datos, Captura, Gestion, Seguridad, Vigilancia, Instalar y Catalogo. También sirve un solo archivo con todo (`entrega/Codigo-completo.gs`).
   Activa **Configuración → Mostrar appsscript.json** y pega el de esa carpeta: limita los permisos a los necesarios.
3. **Configuración del proyecto → Propiedades de la secuencia de comandos**:

| Propiedad | Valor |
|---|---|
| `SI_PUBLICO_ID` | lo que va entre `/d/` y `/edit` en la dirección de la hoja |
| `SI_PRIVADO_ID` | lo mismo, de la hoja privada. Nunca lo pongas en la web ni en GitHub |
| `CORREO_CEO` | correo que recibe el aviso de cada solicitud |
| `CARPETA_FOTOS_ID` | carpeta de fotos del catálogo (paso 6) |
| `CUENTAS_AUTORIZADAS` | correos con acceso permitido a las hojas, separados por coma, incluida la cuenta dueña |
| `CORREO_SENUELO` | un alias tuyo que no uses en ningún otro lado (cliente ficticio). Agrégalo antes de `instalar` |
| `TELEGRAM_TOKEN`, `TELEGRAM_CHAT` | opcional: aviso inmediato de lo crítico |
| `CELULAR_SENUELO` | opcional, solo un número tuyo. Nunca uno inventado: podría ser de alguien |
| `AUTO_CERRAR` | opcional: `si` cierra solo `SI_Privado` si alguien la abre con enlace |
| `LIMITE_MINUTO`, `LIMITE_DIA` | opcional; 20 y 200 si se dejan vacíos |

El instalador crea lo demás: `SI_Seguridad` (bitácora, en archivo aparte), la clave señuelo y la carpeta de copias. No compartas ninguno.

## 3. Instalar
Elige la función `instalar` y pulsa **Ejecutar**. Google pedirá permisos sobre hojas, Drive, correo y disparadores. El registro debe decir `Productos en Catalogo: 27 de 27` y `Acceso correcto`. Se puede repetir: no toca datos existentes.

## 4. Publicar la captura
**Implementar → Nueva implementación → Aplicación web**. Ejecutar como: **Yo**. Acceso: **Cualquier persona**. Copia la dirección que termina en `/exec` en `LEADS_URL` de `src/config/store.js`.

Al cambiar el código: **Gestionar implementaciones → Editar → Nueva versión**, para conservar la misma dirección.

## 5. Publicar solo el catálogo
En `SI_Publico`: **Archivo → Compartir → Publicar en la web**. Elige la pestaña **Catalogo** (no "Todo el documento") y **CSV**. Pega la dirección en `GOOGLE_SHEET_CSV_URL`.

## 6. Fotos
Comparte **solo** la carpeta de fotos del catálogo como "Cualquiera con el enlace: lector". El script convierte la ruta que guarda AppSheet en una dirección pública cada 10 minutos.

## 7. Pasar de DEMO a real
Mientras `MODO` no sea `REAL`, solo entran solicitudes cuyo nombre empiece por `DEMO`. Prueba así, borra las filas DEMO y ejecuta `activarModoReal`. Se niega si alguna hoja sigue abierta.

## 8. Comprobar las alertas
Ejecuta `probarAlertas` (llega un correo de cada nivel), `copiaDiaria` y `probarRestauracion`. Cada mañana entre 6 y 7 llega un resumen: **si un día no llega, el monitoreo se detuvo**.

| Qué vigila | Frecuencia |
|---|---|
| Accesos, estructura, fórmulas, borrados, precios (> 30 %) y cliente ficticio | cada hora |
| Copia de las dos hojas, 30 días de retención | diaria |
| Que la vigilancia siga viva | cada 10 minutos |

`/exec?estado=1` responde `ok: true` solo si la vigilancia corrió en las últimas 3 horas: sirve para un monitor externo.

## Emergencia
- **Frenar solicitudes:** ejecuta `pausar`. El catálogo y WhatsApp siguen funcionando. `reanudar` la quita.
- **Restaurar una hoja:** abre la última copia en la carpeta "Copias de seguridad" y copia de vuelta la pestaña dañada. Para retroceder un cambio reciente es más rápido **Archivo → Historial de versiones**.
- **Conservar evidencia:** no borres `SI_Seguridad`.

## Cuando exista la función de Cloudflare
Crea `FIRMA_SECRETO` con el mismo valor en Cloudflare y en las propiedades. **No la crees antes**: desde ese momento se rechaza todo lo que llegue sin firma. Turnstile y el límite por IP van en esa función.

La función envía `{ ts, nonce, ip, pais, cuerpo, firma }`: `ts` en milisegundos, `nonce` de 32 hexadecimales, `cuerpo` el JSON original como texto y `firma` el HMAC-SHA256 en hexadecimal de `ts.nonce.ip.pais.cuerpo`. Vale 5 minutos y una sola vez. Para rotarla, pasa el valor viejo a `FIRMA_SECRETO_ANTERIOR`, cambia ambos lados y bórralo.

Al activarla se guarda la IP de los eventos sospechosos 30 días: decláralo antes en la política de datos.

## Límites conocidos
- Apps Script no entrega la IP de quien llama: sin Cloudflare no hay bloqueo por IP ni país en las alertas.
- Los cebos `/admin`, `/.env`, `/wp-login.php` y `/backup.zip` necesitan Cloudflare; GitHub Pages no avisa de visitas.
- Google no informa quién *leyó* una hoja. El cliente ficticio avisa si lo modifican, o si alguien escribe a su correo.
- La protección de columnas no aplica a la cuenta dueña. AppSheet trabaja con esa cuenta, así que ahí los permisos se controlan con roles.
- Google puede vaciar la memoria temporal antes de tiempo: los topes por minuto e IP son aproximados. El tope diario no depende de ella.

## Pruebas sin Google
`node --test sistema/pruebas/`
