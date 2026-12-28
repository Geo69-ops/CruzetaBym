# Poner en marcha el sistema (unos pasos, una sola vez)

Haz todo con la cuenta de Google dueña de las dos hojas.

## 1. Restringir las hojas
En `SI_Publico` y en `SI_Privado`: **Compartir → Acceso general → Restringido**. El 28 de diciembre de 2026 `SI_Privado` ya estaba restringida y `SI_Publico` seguía abierta con el enlace.

## 2. Crear el script
1. En [script.google.com](https://script.google.com) crea un **proyecto nuevo**. Debe ser independiente: AppSheet no acepta scripts creados desde dentro de una hoja.
2. Crea un archivo por cada `.gs` de `sistema/apps-script/` y pega su contenido: Esquema, Datos, Captura, Gestion, Seguridad, Suplantacion, Vigilancia, Instalar y Catalogo. También sirve un solo archivo con todo (`entrega/Codigo-completo.gs`).
   Activa **Configuración → Mostrar appsscript.json** y pega el de esa carpeta: limita los permisos a los necesarios.
3. **Configuración del proyecto → Propiedades de la secuencia de comandos**:

| Propiedad | Valor |
|---|---|
| `SI_PUBLICO_ID` | lo que va entre `/d/` y `/edit` en la dirección de la hoja |
| `SI_PRIVADO_ID` | lo mismo, de la hoja privada. Nunca lo pongas en la web ni en GitHub |
| `CORREO_CEO` | correo que recibe el aviso de cada solicitud |
| `CARPETA_FOTOS_ID` | opcional: otra carpeta de fotos. Las de AppSheet se encuentran solas |
| `CUENTAS_AUTORIZADAS` | correos con acceso permitido a las hojas, separados por coma, incluida la cuenta dueña |
| `CORREO_SENUELO` | un alias tuyo que no uses en ningún otro lado (cliente ficticio). Agrégalo antes de `instalar` |
| `TELEGRAM_TOKEN`, `TELEGRAM_CHAT` | opcional: aviso inmediato de lo crítico |
| `CELULAR_SENUELO` | opcional, solo un número tuyo. Nunca uno inventado: podría ser de alguien |
| `WEB_URL` | opcional: dirección de la tienda que se vigila. Cámbiala al mover el dominio |
| `AUTO_CERRAR` | opcional: `si` cierra solo `SI_Privado` si alguien la abre con enlace |
| `LIMITE_MINUTO`, `LIMITE_DIA` | opcional; 20 y 200 si se dejan vacíos |

El instalador crea lo demás: `SI_Seguridad` (bitácora, en archivo aparte), la clave señuelo y la carpeta de copias. No compartas ninguno.

## 3. Instalar
Elige la función `instalar` y pulsa **Ejecutar**. Google pedirá permisos sobre hojas, Drive, correo y disparadores. El registro debe decir `Productos en Catalogo: 27 de 27` y `Acceso correcto`. Se puede repetir: no toca datos existentes.

## 4. Publicar la captura
**Implementar → Nueva implementación → Aplicación web**. Ejecutar como: **Yo**. Acceso: **Cualquier persona**. Copia la dirección que termina en `/exec`. Para encender el registro en la web, créala en GitHub como variable `VITE_LEADS_URL` (Settings → Secrets and variables → Actions → Variables), solo después de probar con pedidos `DEMO`, completar la política de datos y ejecutar `activarModoReal`. Sin esa variable, los pedidos van solo por WhatsApp.

Al cambiar el código: **Gestionar implementaciones → Editar → Nueva versión**, para conservar la misma dirección.

## 5. Publicar solo el catálogo
En `SI_Publico`: **Archivo → Compartir → Publicar en la web**. Elige la pestaña **Catalogo** (no "Todo el documento") y **CSV**. Pega la dirección en `GOOGLE_SHEET_CSV_URL`. Cuando la tienda muestre los productos con esa dirección, deja `SI_Publico` en **Restringido**.

Para probar en local sin publicar, crea `.env.local` con `VITE_SHEET_CSV_URL=`. Ese archivo no se sube a GitHub.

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

## Función de Cloudflare (delante de Apps Script)
El código está en `cloudflare/` y la configuración en `wrangler.jsonc`. Se usa **Workers con archivos estáticos**, no Pages: el límite por IP propio no existe en Pages, y Cloudflare recomienda Workers para proyectos nuevos. Ambos tienen plan gratuito (100.000 llamadas a la función por día).

Hazlo en este orden. La tienda actual y el dominio no cambian hasta el último paso, que se aprueba aparte.
1. En Cloudflare → **Turnstile**, crea un widget en modo *Managed* con los dominios de la tienda. Da una clave pública y una secreta.
2. Crea un secreto de firma largo y al azar con tu gestor de contraseñas.
3. Desde la carpeta del proyecto, `npx wrangler login` y luego `npx wrangler secret put` para `FIRMA_SECRETO`, `TURNSTILE_SECRETO`, `APPS_SCRIPT_URL` (la dirección `/exec`) y `CLAVE_SENUELO` (cópiala de las propiedades de Apps Script, donde la creó el instalador). Los pide por teclado: no los pegues en archivos ni en el chat.
4. En `src/config/store.js`: `LEADS_URL = '/api/solicitud'` y `TURNSTILE_SITE_KEY` con la clave **pública**.
5. `npm run build` y `npx wrangler deploy`. Da una dirección `workers.dev`: agrégala a `ORIGENES` en `wrangler.jsonc` y al widget de Turnstile, y despliega otra vez.
6. Solo ahora crea `FIRMA_SECRETO`, con el mismo valor, en las propiedades de Apps Script. Desde ese momento se rechaza todo lo que llegue sin firma.
7. Haz un pedido `DEMO` y confirma que llegue a las dos hojas.

**Rotar el secreto:** pasa el valor viejo a `FIRMA_SECRETO_ANTERIOR`, cambia ambos lados y luego bórralo.

**Antes de activarla con clientes:** la IP de los eventos sospechosos se guarda 30 días y Cloudflare pasa a tratar datos. Decláralo en la política de datos.

**Cabeceras:** `public/_headers` solo funciona en Cloudflare. La CSP que bloquea scripts ajenos ya va dentro del HTML, así que protege también en GitHub Pages.

**Después de cada publicación tuya:** revisa la web en el celular y ejecuta `aprobarWeb` en Apps Script. Cómo leer las alertas: [GUIA-ALERTAS.md](GUIA-ALERTAS.md).

**Alertas de suplantación:** pon la dirección `/exec` completa en `ALERTAS_URL`. Detalles en [GUIA-SUPLANTACION.md](GUIA-SUPLANTACION.md).

## GitHub (cuenta dueña del repositorio)
- **Settings → Rules → Rulesets**: protege `main` (sin borrado ni *force push*, y con la compilación aprobada).
- **Settings → Advanced Security**: activa Dependabot alerts, Secret scanning y Push protection.
- **Settings → Secrets and variables → Actions → Variables**: crea `WHATSAPP_OFICIAL` con `573006949627`. La publicación se detiene si el código dice otro.
- En el mismo sitio, `VITE_SHEET_CSV_URL` reemplaza el enlace CSV de `deploy.yml` si algún día cambia, y `VITE_CANONICO` señala el dominio oficial después del cambio. Detalles en [GUIA-DOMINIO.md](GUIA-DOMINIO.md).
- **Settings → Actions → General → Workflow permissions**: solo lectura.

## Límites conocidos
- Apps Script no entrega la IP de quien llama: sin Cloudflare no hay bloqueo por IP ni país en las alertas.
- Los cebos `/admin`, `/.env`, `/wp-login.php` y `/backup.zip` necesitan Cloudflare; GitHub Pages no avisa de visitas. Hay un tope de 5 avisos por minuto y visitante, así que el conteo de un ataque es aproximado.
- Google no informa quién *leyó* una hoja. El cliente ficticio avisa si lo modifican, o si alguien escribe a su correo.
- La protección de columnas no aplica a la cuenta dueña. AppSheet trabaja con esa cuenta, así que ahí los permisos se controlan con roles.
- Google puede vaciar la memoria temporal antes de tiempo: los topes por minuto e IP son aproximados. El tope diario no depende de ella.

## Pruebas sin Google
`node --test sistema/pruebas/`
