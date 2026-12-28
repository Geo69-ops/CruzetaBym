/**
 * Suplantación: que nadie desvíe ventas a otro WhatsApp.
 * El número oficial está en la propiedad WHATSAPP_OFICIAL, fuera de GitHub: quien cambie la web no puede cambiar esta vigilancia.
 */
var WEB = 'https://geo69-ops.github.io/CruzetaBym/';

/* ---------- Cebo y textos de la hoja ---------- */
function ceboContacto_() {
  return [
    { clave: 'whatsapp_ventas', valor: prop_('WHATSAPP_OFICIAL', ''), descripcion: 'Número que recibe los pedidos' },
    { clave: 'correo_ventas', valor: 'cruzetabym@gmail.com', descripcion: 'Correo de contacto' }
  ];
}

// Igual que contactoAjeno en src/services/catalogRules.js
var CONTACTO = [/(?:\d[\s().-]*){9,}/, /wa\.me|whatsapp\.com|https?:|www\.|\b[\w-]+\.(com|co|net|link|shop|store|site)\b/i, /[\w.+-]+@[\w-]+\.\w/, /@(?!cruzetabym\b)[a-z0-9_.]{3,}/i, /\b(nequi|daviplata|bancolombia|bre-?b)\b/i];

function revisarContactos_() {
  var pub = abrir_('SI_Publico');
  try {
    var cebo = tabla_(pub, 'Configuracion'), tocado = ceboContacto_().some(function (c) {
      var f = buscar_(cebo, 'clave', c.clave);
      return !f || String(f.valor).trim() !== c.valor;
    });
    if (tocado || cebo.filas.length !== 2) evento_('cebo_contacto', 'SI_Publico', '');
    var con = tabla_(pub, 'Catalogo').filas.filter(function (p) {
      return ['nombre', 'categoria', 'material', 'descripcion', 'detalles', 'etiqueta', 'colores'].some(function (k) { return CONTACTO.some(function (r) { return r.test(String(p[k])); }); });
    }).map(function (p) { return p.id; });
    if (con.length) evento_('contacto_ajeno', 'Catalogo', 'Productos: ' + con.slice(0, 10).join(', ') + '.');
  } catch (err) { /* ya se avisó por estructura */ }
}

/* ---------- La web publicada ---------- */
function traer_(urls) {
  return UrlFetchApp.fetchAll(urls.map(function (u) { return { url: u, muteHttpExceptions: true, followRedirects: true }; })).map(function (r) {
    return r.getResponseCode() === 200 ? r.getContentText() : null;
  });
}

function numerosAjenos_(texto, oficial) {
  var malos = 0, m, r = /(?:wa\.me\/|whatsapp\.com\/send\/?\?phone=|whatsapp:\/\/send\?phone=)\+?(\d{6,})/gi;
  while ((m = r.exec(texto))) if (m[1] !== oficial) malos++;
  r = /(?:^|[^\d.])\+?(57[\s-]?3\d{2}[\s-]?\d{3}[\s-]?\d{4})(?!\d)/g;
  while ((m = r.exec(texto))) if (m[1].replace(/\D/g, '') !== oficial) malos++;
  if (/\/\/(wa\.link|walink\.co|bit\.ly|tinyurl\.com|t\.me|linktr\.ee|cutt\.ly|chat\.whatsapp\.com)\/|wa\.me\/(message|qr)\//i.test(texto)) malos++;
  return malos;
}

function revisarWeb_(aprobar) {
  var P = PropertiesService.getScriptProperties(), web = prop_('WEB_URL', WEB), oficial = prop_('WHATSAPP_OFICIAL', '');
  var html = null, codigo = [], partes = [], paginas = [];
  try {
    var raiz = web.split('/').slice(0, 3).join('/'), dos = traer_([web, web + 'sitemap.xml']);
    html = dos[0];
    if (html !== null) {
      var js = (html.match(/(?:src|href)="[^"]+\.js"/g) || []).map(function (x) { return x.split('"')[1]; })
        .map(function (u) { return /^https?:/.test(u) ? u : u.charAt(0) === '/' ? raiz + u : web + u; });
      var urls = (dos[1] || '').match(/<loc>[^<]+/g) || [];
      urls = urls.map(function (x) { return x.slice(5); }).filter(function (u) { return u !== web && u.indexOf(raiz + '/') === 0; }).slice(0, 60);
      codigo = js.length ? traer_(js.slice(0, 10)) : [];
      paginas = urls.length ? traer_(urls) : [];
      // Las partes que se cargan después (la sala 3D, por ejemplo)
      var nombres = {};
      codigo.join('\n').replace(/[\w.-]+-[\w-]{8}\.js/g, function (n) { nombres[n] = 1; return n; });
      js.forEach(function (u) { delete nombres[u.split('/').pop()]; });
      partes = Object.keys(nombres).sort().slice(0, 20);
      if (partes.length) partes = traer_(partes.map(function (n) { return web + 'assets/' + n; }));
      if (codigo.concat(partes).indexOf(null) >= 0) html = null;
    }
  } catch (err) { html = null; }
  if (html === null) {
    var fallos = Number(prop_('WEB_FALLOS', '0')) + 1;
    P.setProperty('WEB_FALLOS', String(fallos));
    if (fallos >= 2) evento_('web_caida', 'Web', '');
    return;
  }
  P.setProperty('WEB_FALLOS', '0');
  var principal = html + '\n' + codigo.concat(partes).join('\n'), todo = principal + '\n' + paginas.join('\n');
  // Debe estar el número oficial y ningún otro. El sellado solo existe desde la versión que trae la etiqueta "whatsapp".
  var conSello = /<meta name="whatsapp"/.test(html);
  var alterada = principal.indexOf(oficial) < 0 || (conSello && principal.indexOf(Number(oficial).toString(36)) < 0) || numerosAjenos_(todo, oficial) > 0;
  if (alterada) evento_('whatsapp_alterado', 'Web', '');
  if (alterada && aprobar) return false;
  // Código y permisos de todas las páginas, sin los textos ni los datos: un precio, un producto o una foto nueva no cuenta como versión nueva
  var permisos = {};
  (html + paginas.join('\n')).replace(/<script(?![^>]*(?:ld\+json|application\/json))[^>]*>[\s\S]*?<\/script>|<meta http-equiv="Content-Security-Policy"[^>]*>/gi, function (x) { permisos[x] = 1; return x; });
  var huella = huella_(codigo.concat(partes, Object.keys(permisos).sort()).join('\n')), aprobada = prop_('WEB_HUELLA', '');
  if (aprobar || !aprobada) { P.setProperty('WEB_HUELLA', huella); aprobada = huella; }
  if (aprobada === huella) P.deleteProperty('WEB_SIN_APROBAR');
  else if (prop_('WEB_SIN_APROBAR', '') !== huella) { // una vez por versión; el resumen diario lo recuerda
    P.setProperty('WEB_SIN_APROBAR', huella);
    evento_('web_cambiada', 'Web', '');
  }
  return true;
}

/** Ejecútala después de publicar, cuando hayas revisado la web en tu celular: esa versión queda como la buena. */
function aprobarWeb() {
  console.log(revisarWeb_(true) ? 'Versión aprobada. Te avisaré si cambia.' : 'NO aprobada: la web no respondió o tiene un WhatsApp que no es el oficial.');
}

/** Una sola vez, cuando www.cruzetabym.com ya muestre la tienda y ANTES de volver privado el repositorio: cambia los enlaces de fotos y la dirección vigilada. */
function pasarAlDominio() {
  var nueva = 'https://www.cruzetabym.com/', lista = false, n = 0;
  try { lista = !!JSON.parse(traer_([nueva + 'rutas.json'])[0]).catalogo; } catch (err) { /* todavía es Google Sites */ }
  if (!lista) throw new Error('El dominio todavía no muestra la tienda: no se cambió nada.');
  conCandado_(function () {
    var cat = tabla_(abrir_('SI_Publico'), 'Catalogo');
    cat.filas.forEach(function (p) {
      var cambios = {};
      Object.keys(p).forEach(function (c) { if (typeof p[c] === 'string' && p[c].indexOf(WEB) >= 0) { cambios[c] = p[c].split(WEB).join(nueva); n++; } });
      if (Object.keys(cambios).length) poner_(cat, p, cambios);
    });
  });
  PropertiesService.getScriptProperties().setProperty('WEB_URL', nueva);
  console.log(n + ' enlaces pasados al dominio.');
  aprobarWeb();
}

/* ---------- Señales que manda la tienda (o una copia de ella) ---------- */
/** Cualquiera puede llamar aquí: solo se acepta un nombre de sitio, y hay tope por hora. */
function recibirSenal_(p) {
  var tipo = { clon: 'clon_detectado', numero: 'numero_alterado', enlace: 'enlace_alterado' }[p.senal], sitio = String(p.sitio || '').toLowerCase();
  if (!tipo || !/^[a-z0-9-]{1,63}(\.[a-z0-9-]{1,63}){1,5}$/.test(sitio)) return false;
  if (tipo === 'clon_detectado' && /^(www\.)?cruzetabym\.com$/.test(sitio)) return false;
  if (contar_('senales', 3600) > 8) return true;
  evento_(tipo, sitio, '', { accion: tipo === 'clon_detectado' ? 'La copia muestra una advertencia' : 'Se usó el número oficial' });
  return true;
}

/* ---------- Dominios parecidos (registro público de certificados) ---------- */
function revisarDominios_() {
  try {
    var t = traer_(['https://crt.sh/?q=cruzetabym&output=json'])[0];
    if (t === null) return 'sin respuesta del registro público hoy';
    var vistos = prop_('DOMINIOS_VISTOS', '').split(','), nuevos = [];
    JSON.parse(t).forEach(function (c) {
      String(c.name_value).toLowerCase().split('\n').forEach(function (d) {
        d = d.trim().replace(/^\*\./, '');
        if (!/^[a-z0-9.-]+$/.test(d) || /(^|\.)cruzetabym\.com$/.test(d) || vistos.indexOf(d) >= 0 || nuevos.indexOf(d) >= 0) return;
        nuevos.push(d);
      });
    });
    if (nuevos.length) {
      evento_('dominio_parecido', 'Internet', nuevos.slice(0, 10).join(', ') + '.');
      PropertiesService.getScriptProperties().setProperty('DOMINIOS_VISTOS', vistos.concat(nuevos).filter(String).slice(-200).join(','));
    }
    return nuevos.length ? nuevos.length + ' nuevos' : 'ninguno nuevo';
  } catch (err) { return 'sin respuesta del registro público hoy'; }
}
