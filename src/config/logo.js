// Logo de Cruzeta by M (cruz + aguja enhebrada), trazado en vectores sobre el original.
// Coordenadas en el lienzo 1024×1024 de la imagen de la marca; una sola fuente para el
// SVG del sitio y para el modelo 3D.
export const LOGO_VIEWBOX = '398 160 224 700'
export const LOGO_CENTER = { x: 512, y: 510 }

export const LOGO = {
  // Cruz superior
  cross: { v: [[512, 173], [512, 273]], h: [[466, 218], [561, 218]] },
  // Ojo de la aguja (bucle) y cuerpo hasta la punta
  eye: 'M512 386C503 356 503 300 512 300C521 300 521 356 512 386',
  needle: { top: [512, 300], eyeBottom: [512, 386], tip: [512, 848] },
  // Hilo: nace en el remate derecho, rodea la aguja y termina en la punta
  thread: 'M598 436C606 393 588 334 543 333C493 331 440 370 423 432C406 502 446 582 496 626C541 666 547 745 525 794C517 813 514 831 512 846',
}
