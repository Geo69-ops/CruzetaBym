import { recibir } from './solicitud.js'
import { cebo, esCebo } from './cebos.js'

export default {
  fetch(req, env, ctx) {
    const ruta = new URL(req.url).pathname
    if (ruta === '/api/solicitud') return recibir(req, env)
    return esCebo(ruta) ? cebo(req, env, ctx) : env.ASSETS.fetch(req)
  },
}
