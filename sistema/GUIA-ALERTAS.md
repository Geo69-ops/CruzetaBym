# Qué hacer cuando llega una alerta

| Nivel | Cómo llega | Qué significa |
|---|---|---|
| **Crítico** | Correo y Telegram, al momento | Actúa ya |
| **Alto** | Correo, al momento | Revísalo hoy |
| **Bajo** | Solo en el resumen de la mañana | Ruido normal de internet |

Cada alerta dice la fecha en hora de Bogotá, qué pasó, la IP y el país si se conocen, qué hizo el sistema y qué debes hacer. Si algo se repite en la misma hora llega un solo aviso, y el conteo queda en `SI_Seguridad`.

**El resumen llega todos los días entre 6 y 7 de la mañana, aunque no haya novedades. Si un día no llega, la vigilancia se detuvo:** ejecuta `instalar` en Apps Script.

## Cebos
| Cebo | Qué delata | Nivel | Necesita Cloudflare |
|---|---|---|---|
| `/admin`, `/.env`, `/.git`, `/wp-login.php`, `/backup.zip` | Un robot explorando | Bajo | Sí |
| `/api/admin/export` | Alguien busca datos de clientes | Alto | Sí |
| Clave falsa dentro de `/.env` | Alguien la encontró y la usó | Crítico | Sí |
| Campo oculto del formulario | Un robot llenándolo | Bajo | No |
| Pedido con producto inexistente o precio cambiado | Manipulación | Alto | No |
| Cliente ficticio de `SI_Privado` | Lo cambiaron, borraron o usaron | Crítico | No |
| Pestaña `Configuracion` de `SI_Publico` | Alguien quiso cambiar el WhatsApp | Crítico | No |

La clave falsa no abre nada. Quien dispara un cebo Alto o Crítico no puede enviar solicitudes durante una hora, pero sigue viendo la tienda. Google nunca se bloquea.

Los avisos sobre pedidos y formulario llegan cuando la tienda ya envía las solicitudes al script.

## Después de publicar
1. Abre la web en tu celular y revisa el botón de WhatsApp.
2. En Apps Script ejecuta `aprobarWeb`. Esa versión queda como la buena.

Si llega "web cambiada" y no publicaste nada, trátalo como un ataque: alguien entró a GitHub. Cambiar un precio en la hoja no dispara este aviso.

## Avisos que debes activar en cada cuenta
Los nombres de los menús pueden variar.

- **Google:** Cuenta de Google → Seguridad → revisa correo y teléfono de recuperación, para que lleguen los avisos de inicio de sesión. En `SI_Privado`: Herramientas → Notificaciones, y elige avisar de cualquier cambio.
- **GitHub:** Settings → Notifications: activa Actions y Dependabot alerts por correo. En el repositorio, Watch → Custom → Security alerts.
- **Cloudflare:** Notifications: activa las que ofrezca tu plan para uso de Workers y seguridad. Revisa el Audit Log si dudas de un cambio.
- **AppSheet:** en Manage → Monitor revisa el historial de cambios una vez por semana.

## Comprobar que todo avisa
Ejecuta `probarAlertas`: deben llegar un correo crítico y uno alto. Revisa la carpeta de spam y marca el remitente como seguro.
