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

function revisarWeb_() {
  var P = PropertiesService.getScriptProperties(), web = prop_('WEB_URL', WEB), oficial = prop_('WHATSAPP_OFICIAL', '');
  var html = null, codigo = [], paginas = [];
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
      if (codigo.indexOf(null) >= 0) html = null;
    }
  } catch (err) { html = null; }
  if (html === null) {
    var fallos = Number(prop_('WEB_FALLOS', '0')) + 1;
    P.setProperty('WEB_FALLOS', String(fallos));
    if (fallos >= 2) evento_('web_caida', 'Web', '');
    return;
  }
  P.setProperty('WEB_FALLOS', '0');
  var principal = html + '\n' + codigo.join('\n'), todo = principal + '\n' + paginas.join('\n');
  // Debe estar el número en claro y el sellado; y ningún otro en ninguna página
  if (principal.indexOf(oficial) < 0 || principal.indexOf(Number(oficial).toString(36)) < 0 || numerosAjenos_(todo, oficial)) evento_('whatsapp_alterado', 'Web', '');
  var huella = huella_(codigo.join('\n')), antes = prop_('WEB_HUELLA', '');
  if (antes && antes !== huella) evento_('web_cambiada', 'Web', '');
  P.setProperty('WEB_HUELLA', huella);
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
