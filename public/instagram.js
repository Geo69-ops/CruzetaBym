// Avisa a la tienda qué alto necesita el marco. Es lo único que le comunica.
(function () {
  var ultimo = 0
  function avisar() {
    var alto = Math.ceil(document.body.getBoundingClientRect().height)
    if (alto && alto !== ultimo) { ultimo = alto; parent.postMessage({ cbmAlto: alto }, '*') }
  }
  new ResizeObserver(avisar).observe(document.body)
  // El widget tarda en cargar y una pestaña en segundo plano no dispara el observador
  var veces = 0, reloj = setInterval(function () { avisar(); if (++veces > 40) clearInterval(reloj) }, 500)
})()
