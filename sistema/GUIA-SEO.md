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
| bisutería en murano, joyería artesanal en murano | Comparar y comprar | `/bisuteria-en-murano/` | 2 |
| regalos para mujer (hechos a mano) | Elegir un regalo | `/regalos-para-mujer/` | 3 |
| casquette | Comparar y comprar | `/casquettes/` | 3 |
| strap para celular | Comprar una pieza | `/straps/strap-para-celular` | 3 |
| rosarios hechos a mano | Comprar una pieza | `/accesorios/rosarios` | 3 |
| bolsos hechos a mano Valledupar | Comprar cerca | Perfil de Empresa y `/contacto` | 3 |
| nombre de una pieza (Clermont, Artemila…) | Ver esa pieza | `/bolsos/clermont` y similares | 2 |

Cada búsqueda tiene una sola página. No crees otra para la misma: competirían entre sí.

Straps, collares y pulseras tienen una sola pieza. Su página de categoría existe, pero no se ofrece a Google hasta que haya dos o más.

## Cómo está conectado hoy (28 de diciembre de 2026)
- `www.cruzetabym.com` abre la tienda directamente desde Cloudflare, y `cruzetabym.com` redirige a ella.
- El DNS está en Cloudflare. El correo del dominio pasa por Cloudflare Email Routing (tres registros MX).
- Search Console está verificado y leyó el mapa del sitio con 40 páginas.

## Punto de partida (Search Console, 27 de septiembre a 28 de diciembre de 2026)
2 clics, 100 impresiones, posición media 17,1. De las 100 impresiones, 50 fueron por "cruzeta", una palabra con otros significados. Ninguna de las 10 búsquedas registradas nombraba un producto.

## Murano
No hay certificado de origen (confirmado el 28 de diciembre de 2026). La tienda dice "murano" como nombre del material y aclara "cristal tipo murano". No escribas "cristal de Murano", "auténtico", "original" ni "italiano" en AppSheet, Instagram o el catálogo.

## Palabras que no se usan hasta tener respaldo
Oro, plata, acero inoxidable, set de collar y aretes, empaque de lujo y "murano auténtico" u "original": el catálogo no los respalda hoy. Publicarlos sin poder demostrarlo sería publicidad engañosa.

## Pasar el dominio a la web nueva
Los pasos y cómo volver atrás están en [GUIA-DOMINIO.md](GUIA-DOMINIO.md). La única versión será `https://www.cruzetabym.com`; `cruzetabym.com`, `/home`, `/tienda`, `/cruzeta-by-m` y `/conocenos` redirigen con 301. Deja las redirecciones activas al menos un año.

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
