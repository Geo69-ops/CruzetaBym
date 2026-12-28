# Que nadie venda en nombre de Cruzeta by M

WhatsApp oficial: **+57 300 694 9627**. Está en tres lugares separados que se vigilan entre sí: la web, un sello dentro del código y la propiedad `WHATSAPP_OFICIAL` de Apps Script, que no depende de GitHub.

## Qué pasa si alguien lo intenta

| Intento | Qué hace el sistema | Alerta |
|---|---|---|
| Cambiar el número en GitHub | La publicación se detiene | Correo de GitHub |
| Lograr publicarlo de todos modos | Apps Script lo detecta en la revisión de cada hora | Crítica |
| Copiar la tienda en otro sitio | La copia muestra "no es la tienda oficial" y sus botones siguen yendo al número oficial | Crítica |
| Cambiar un enlace con un script o una extensión | Se bloquea y abre el número oficial | Crítica |
| Usar el widget de Instagram para entrar | Está en un marco aislado: no puede tocar la tienda | — |
| Escribir un teléfono, enlace o Nequi en un producto de la hoja | La tienda lo oculta | Crítica |
| Cambiar el WhatsApp en la pestaña `Configuracion` | Es un cebo: la tienda no la lee | Crítica |
| Registrar un dominio parecido | Se revisa a diario en el registro público de certificados | Alta |

Las señales que manda la tienda solo funcionan cuando `ALERTAS_URL` (`src/config/store.js`) tiene la dirección `/exec` de Apps Script.

## Lo que ningún código puede evitar
- Quien copie la tienda y **borre** las protecciones, o haga una página nueva con tus fotos, no activa la advertencia.
- Un perfil falso de Instagram o WhatsApp que escriba directamente a tus clientes.
- Que roben tu cuenta de WhatsApp: el número sería el correcto, pero contestaría otra persona. **Por eso lo primero son las cuentas.**

## Protege las cuentas (CEO, hoy mismo)
1. **WhatsApp:** Ajustes → Cuenta → Verificación en dos pasos, con PIN y correo. Revisa también Dispositivos vinculados y cierra los que no reconozcas.
2. **SIM:** pide a tu operador un PIN o clave para evitar que dupliquen la línea.
3. **Instagram, Google, GitHub, Cloudflare y Elfsight:** verificación en dos pasos con app o llave de acceso, no por SMS. Contraseñas distintas.
4. **Dominio:** bloqueo de transferencia y renovación automática.
5. Nunca compartas un código de verificación, aunque lo pida "soporte".

## Avisa a tus clientes
Fija en Instagram y en el perfil de WhatsApp Business el mismo texto:
> Vendemos únicamente por el +57 300 694 9627 y www.cruzetabym.com. Si te escriben de otro número, no pagues y avísanos.

Pendiente del CEO: definir los medios de pago oficiales y a nombre de quién están, para publicarlos en la página de Contacto.

## Si aparece una copia o un perfil falso
1. No escribas datos ni pagues. Guarda capturas con la dirección completa, fecha y hora.
2. Denuncia la página en Google Safe Browsing (safebrowsing.google.com/safebrowsing/report_phish/) y ante el proveedor donde está alojada.
3. Denuncia el perfil dentro de Instagram o WhatsApp como suplantación.
4. Avisa a tus clientes por los canales oficiales.
5. Si hubo dinero de por medio, denuncia ante la Policía o la Fiscalía con las capturas.

## Cambiar el número de verdad
Hay que cambiarlo en todos los sitios a la vez, o saltarán las alarmas: `WHATSAPP_NUMBER`, `PHONE_DISPLAY`, `SELLO` en `src/config/oficial.js`, `public/politica-de-datos.html`, la variable `WHATSAPP_OFICIAL` de GitHub, la propiedad `WHATSAPP_OFICIAL` y la pestaña `Configuracion`.
