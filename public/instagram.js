// Avisa a la tienda qué alto necesita el marco. Es lo único que le comunica.
new ResizeObserver(function () { parent.postMessage({ cbmAlto: Math.ceil(document.body.getBoundingClientRect().height) }, '*') }).observe(document.body)
