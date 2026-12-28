# Aparecer en Google: qué quedó hecho y qué sigue

Nadie puede garantizar un puesto en Google. La web ya cumple la parte técnica; el resto depende de publicar en el dominio, conseguir menciones reales y revisar los datos cada semana.

## Qué busca la gente y qué página responde
Los términos de prioridad 2 y 3 son hipótesis: no hay volúmenes de búsqueda medidos. Se confirman con Search Console a partir del día 30.

| Búsqueda | Intención | Página | Prioridad |
|---|---|---|---|
| Cruzeta by M, cruzetabym, Cruzeta bolsos | Encontrar la marca | `/` | 1 |
| bolsos hechos a mano (Colombia) | Comparar y comprar | `/bolsos/` | 2 |
| bolsos de murano | Comparar y comprar | `/bolsos-de-murano/` | 2 |
| bolsos de perlas | Comparar y comprar | `/bolsos-de-perlas/` | 2 |
| mochilas de murano | Comparar y comprar | `/mochilas/` | 2 |
| casquette | Comparar y comprar | `/casquettes/` | 3 |
| strap para celular | Comprar una pieza | `/straps/strap-para-celular` | 3 |
| rosarios hechos a mano | Comprar una pieza | `/accesorios/rosarios` | 3 |
| bolsos hechos a mano Valledupar | Comprar cerca | Perfil de Empresa y `/contacto` | 3 |
| nombre de una pieza (Clermont, Artemila…) | Ver esa pieza | `/bolsos/clermont` y similares | 2 |

Cada búsqueda tiene una sola página. No crees otra para la misma: competirían entre sí.

Straps, collares y pulseras tienen una sola pieza. Su página de categoría existe, pero no se ofrece a Google hasta que haya dos o más.

## Cómo está conectado hoy (28 de diciembre de 2026)
- `www.cruzetabym.com` abre Google Sites, que muestra dentro de un marco la tienda de GitHub Pages.
- El DNS está en Cloudflare. El correo del dominio pasa por Cloudflare Email Routing (tres registros MX).
- **`cruzetabym.com` sin www no abre:** no tiene registro de dirección.
- Mientras la tienda viva dentro de un marco, Google atribuye las páginas de cada pieza a `geo69-ops.github.io`, no a tu dominio.

## Pasar el dominio a la web nueva
No se ha tocado el dominio. Este es el orden cuando des la aprobación:

1. Publica el Worker en tu cuenta de Cloudflare y revisa todo en la dirección `workers.dev`. El dominio sigue igual.
2. La única versión será **`https://www.cruzetabym.com`**, la que ya usan tus clientes. `cruzetabym.com` redirige a ella con 301.
3. Compila con `VITE_SITE_URL=https://www.cruzetabym.com/`. Con eso cambian los enlaces canónicos y el sitemap.
4. En Cloudflare → DNS anota todos los registros. Cambia solo `www` (hoy apunta a `ghs.googlehosted.com`) y crea el de la raíz. **No toques los MX ni los TXT:** son el correo.
5. Comprueba las redirecciones, que ya están en `_redirects`: `/home` y `/tienda` van a `/`, y `/conocenos` va a `/nosotros`.
6. En GitHub crea la variable `VITE_SITE_URL` con el mismo valor. La copia de GitHub Pages dirá a Google que la buena es la del dominio.
7. En Apps Script pon `WEB_URL` = `https://www.cruzetabym.com/` y ejecuta `aprobarWeb`.
8. Deja las redirecciones activas al menos un año.

Para volver atrás, devuelve `www` a `ghs.googlehosted.com`. No borres el Google Sites hasta que la web nueva lleve un mes estable.

## Precios al día
GitHub revisa la hoja cada hora y solo rehace las páginas si algo cambió. El enlace CSV está en `.github/workflows/deploy.yml`; la variable `VITE_SHEET_CSV_URL` de GitHub, si la creas, lo reemplaza. GitHub puede retrasar esa tarea, y la apaga tras 60 días sin actividad en un repositorio público: se reactiva en la pestaña Actions.

La tienda lee la hoja al abrirse. Entre un cambio y la siguiente revisión, la página de una pieza puede mostrar el precio anterior.

## Cuentas que debes crear tú
- **Search Console**: agrega `cruzetabym.com` como *dominio*, verifica con el registro TXT y envía `https://www.cruzetabym.com/sitemap.xml`.
- **Bing Webmaster Tools**: importa la propiedad desde Search Console.
- **Perfil de Empresa en Google**: solo si atiendes clientes en persona o haces entregas en una zona. Si no hay local abierto al público, oculta la dirección. Usa el nombre exacto "Cruzeta by M".
- **Merchant Center: no lo crees todavía.** Pide que la compra se complete en la web con un medio de pago convencional, y hoy el pedido se cierra por WhatsApp. Registrarlo así puede terminar en rechazo o suspensión.

## Plan de 90 días
El día 1 es el día en que el dominio apunte a la web nueva.

| Semana | Qué hacer |
|---|---|
| 1 | Search Console y Bing. Enviar el sitemap. Pedir la indexación de `/`, `/bolsos/`, `/bolsos-de-murano/` y `/bolsos-de-perlas/`. |
| 2 | Revisar en Search Console que `/conocenos` y `/tienda` aparezcan como redirigidas. Poner el dominio en Instagram y WhatsApp Business. |
| 3 | Completar medidas, cuidados y tiempo de elaboración de las 5 piezas más vendidas. |
| 4 | Perfil de Empresa, si aplica. Buscar "Cruzeta by M" en una ventana privada y anotar el puesto. |
| 5 | Primera lectura de datos: qué búsquedas muestran la web. Corregir la tabla de arriba con ellas. |
| 6 | Medidas y cuidados de las demás piezas. |
| 7 | Pedir reseñas a clientas reales en el Perfil de Empresa. Sin incentivos ni textos escritos por ti. |
| 8 | Fotos nuevas de las piezas con más vistas y pocos clics. |
| 9 | Pedir a ferias, aliadas y medios locales que enlacen el dominio. No comprar enlaces. |
| 10 | Mejorar título y descripción de las páginas con muchas vistas y pocos clics. |
| 11 | Si los datos muestran una búsqueda sin página propia, crear una. |
| 12 | Comparar con la semana 5: vistas, clics y pedidos. Decidir los siguientes 90 días. |

Cada semana, 10 minutos: páginas con error en Search Console y vistas por búsqueda.

## Datos que faltan
- Precio de Bolso de Perlas, Cardie, Talia y Gratia. Sin precio, Google no recibe oferta de esas piezas.
- Material de 5 piezas, medidas, cuidados, tiempo de elaboración e inventario.
- Confirmar que las etiquetas como "Bestseller" son ciertas. Si no, bórralas de la hoja.
