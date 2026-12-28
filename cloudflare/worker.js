import { recibir } from './solicitud.js'

export default {
  fetch(req, env) {
    return new URL(req.url).pathname === '/api/solicitud' ? recibir(req, env) : env.ASSETS.fetch(req)
  },
}
