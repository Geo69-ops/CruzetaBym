# Poner en marcha el sistema (unos pasos, una sola vez)

Haz todo con la cuenta de Google dueña de las dos hojas.

## 1. Restringir las hojas
En `SI_Publico` y en `SI_Privado`: **Compartir → Acceso general → Restringido**. Hoy están abiertas a cualquiera con el enlace.

## 2. Crear el script
1. En [script.google.com](https://script.google.com) crea un **proyecto nuevo**. Debe ser independiente: AppSheet no acepta scripts creados desde dentro de una hoja.
2. Crea un archivo por cada `.gs` de `sistema/apps-script/` y pega su contenido: Esquema, Datos, Captura, Gestion, Instalar y Catalogo.
3. **Configuración del proyecto → Propiedades de la secuencia de comandos**:

| Propiedad | Valor |
|---|---|
| `SI_PUBLICO_ID` | lo que va entre `/d/` y `/edit` en la dirección de la hoja |
| `SI_PRIVADO_ID` | lo mismo, de la hoja privada. Nunca lo pongas en la web ni en GitHub |
| `CORREO_CEO` | correo que recibe el aviso de cada solicitud |
| `CARPETA_FOTOS_ID` | carpeta de fotos del catálogo (paso 6) |
| `LIMITE_MINUTO` | opcional; 20 solicitudes por minuto si se deja vacío |

## 3. Instalar
Elige la función `instalar` y pulsa **Ejecutar**. Google pedirá permisos sobre hojas, Drive, correo y disparadores. El registro debe decir `Productos en Catalogo: 27 de 27` y `Acceso correcto`. Se puede repetir: no toca datos existentes.

## 4. Publicar la captura
**Implementar → Nueva implementación → Aplicación web**. Ejecutar como: **Yo**. Acceso: **Cualquier persona**. Copia la dirección que termina en `/exec` en `LEADS_URL` de `src/config/store.js`.

Al cambiar el código: **Gestionar implementaciones → Editar → Nueva versión**, para conservar la misma dirección.

## 5. Publicar solo el catálogo
En `SI_Publico`: **Archivo → Compartir → Publicar en la web**. Elige la pestaña **Catalogo** (no "Todo el documento") y **CSV**. Pega la dirección en `GOOGLE_SHEET_CSV_URL`.

## 6. Fotos
Comparte **solo** la carpeta de fotos del catálogo como "Cualquiera con el enlace: lector". El script convierte la ruta que guarda AppSheet en una dirección pública cada 5 minutos.

## 7. Pasar de DEMO a real
Mientras `MODO` no sea `REAL`, solo entran solicitudes cuyo nombre empiece por `DEMO`. Prueba así, borra las filas DEMO y ejecuta `activarModoReal`. Se niega si alguna hoja sigue abierta.

## Si aparece abuso: Cloudflare Turnstile
1. Crea un widget en Cloudflare para el dominio de la tienda y guarda la clave secreta en la propiedad `TURNSTILE_SECRETO`.
2. En la web, carga el widget en `OrderForm.jsx` y envía su resultado en un campo `turnstile`.
3. En `Captura.gs`, agrega `'turnstile'` a `CAMPOS` y, en `validar_`, consulta `https://challenges.cloudflare.com/turnstile/v0/siteverify` con `UrlFetchApp.fetch` (POST, `secret` y `response`). Rechaza si `success` no es `true`.
4. El resultado vence en pocos minutos y sirve una vez: un reintento de otra visita necesita uno nuevo.

## Pruebas sin Google
`node --test sistema/pruebas/`
