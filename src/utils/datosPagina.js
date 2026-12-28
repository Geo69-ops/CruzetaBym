// Datos que cambian con la hoja (páginas y fotos que existen). Van en index.html y no en el código:
// así, un producto o una foto nueva no parece una versión nueva de la web ante la vigilancia.
function leer() {
  try { return JSON.parse(document.getElementById('cbm-datos').textContent) } catch { return {} }
}
export const DATOS = typeof document === 'undefined' ? {} : leer()
