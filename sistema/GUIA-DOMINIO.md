# Pasar cruzetabym.com a la tienda, sin Google Sites

Hoy `www.cruzetabym.com` muestra Google Sites con la tienda dentro de un marco. Al terminar, el dominio mostrará la tienda directamente y cada pieza tendrá su página en tu dominio.

Los menús de Cloudflare y GitHub pueden estar en inglés o cambiar de nombre.

## Etapa 1. Publicar en Cloudflare (el dominio no cambia)
1. En [Cloudflare](https://dash.cloudflare.com), abre **Workers & Pages** (o Compute → Workers). Si pide elegir un subdominio `workers.dev`, acéptalo. Copia el **Account ID**.
2. **My Profile → API Tokens → Create Token → plantilla "Edit Cloudflare Workers"**. En *Account Resources* elige solo tu cuenta y en *Zone Resources* solo `cruzetabym.com`. Copia la clave: se muestra una vez. No la pegues en el chat ni en archivos.
3. En GitHub, repositorio CruzetaBym → **Settings → Secrets and variables → Actions**:
   - pestaña **Secrets** → *New repository secret*: `CLOUDFLARE_API_TOKEN` = la clave;
   - pestaña **Variables** → *New repository variable*: `CLOUDFLARE_ACCOUNT_ID` = el Account ID.
4. **Actions → Publicar en Cloudflare → Run workflow**. Al terminar en verde, la tienda queda en `cruzetabym.<tu-subdominio>.workers.dev`.
5. Revisa esa dirección completa antes de seguir.

Desde aquí, cada publicación y cada cambio de la hoja (revisión cada hora) llega también a Cloudflare.

## Etapa 2. Cambiar el dominio
1. **DNS → Records**: toma una captura de todos los registros. **No toques los MX:** son el correo.
2. **SSL/TLS → Edge Certificates**: el certificado de `cruzetabym.com` y `*.cruzetabym.com` debe decir **Active**. Si no, espera.
3. **Workers & Pages → cruzetabym → Settings → Domains & Routes → Add → Route**: zona `cruzetabym.com`, ruta `www.cruzetabym.com/*`. Todavía no cambia nada.
4. **DNS → Records → `www` → Edit**: cambia la nube gris (*DNS only*) a **naranja (*Proxied*)**. No cambies el destino. Este es el momento del cambio; puede tardar unos minutos.
5. Para que abra sin www: **DNS → Add record**, tipo `AAAA`, nombre `@`, dirección `100::`, nube naranja. Luego **Rules → Redirect Rules**, plantilla *Redirect from root to WWW*: `https://cruzetabym.com/*` → `https://www.cruzetabym.com/${1}`, código **301**, conservando la consulta.

**Volver atrás:** pon otra vez la nube de `www` en gris. El dominio vuelve a Google Sites. Por eso no se borra el sitio de Google hasta que pase un mes estable.

## Etapa 3. Justo después
1. En Apps Script ejecuta **`pasarAlDominio`**. Cambia los enlaces de fotos de la hoja y vigila la web del dominio. Si el dominio aún no muestra la tienda, se niega y no cambia nada.
2. En GitHub, variable `VITE_CANONICO` = `https://www.cruzetabym.com`. La copia de GitHub Pages dirá a Google que la original es la del dominio. No la crees antes del cambio.
3. En [Search Console](https://search.google.com/search-console), agrega `cruzetabym.com` como *dominio*, verifica con el registro TXT y envía `https://www.cruzetabym.com/sitemap.xml`.
4. Haz un pedido de prueba desde el celular.

No actives *Bot Fight Mode* sin probar: puede impedir que Apps Script vigile la web.

## Etapa 4. Volver privado el repositorio
**Nunca antes de la etapa 3.** Con GitHub gratis, al volverlo privado se apaga GitHub Pages: la tienda dentro de Google Sites y los enlaces `geo69-ops.github.io` dejan de funcionar. Por eso, desde aquí ya no se puede volver a Google Sites solo con la nube gris.

1. Espera unos días con el dominio estable y con pedidos llegando.
2. Los enlaces antiguos que hayas compartido (Instagram, chats) deben apuntar a `www.cruzetabym.com`.
3. GitHub → **Actions → Deploy a GitHub Pages → ⋯ → Disable workflow**.
4. GitHub → **Settings → General → Danger Zone → Change visibility → Make private**.
5. Lanza **Actions → Publicar en Cloudflare → Run workflow** y comprueba que termina en verde.

En privado, GitHub gratis incluye un cupo mensual de Actions; sin tarjeta registrada, al agotarse se detiene y no cobra. La revisión de cada hora gasta parte: míralo en **Settings → Billing** la primera semana.

El código que ya fue público pudo haber sido copiado, y el de la web siempre se puede ver desde el navegador. Lo que se protege son el historial, las pruebas y los scripts del sistema.
