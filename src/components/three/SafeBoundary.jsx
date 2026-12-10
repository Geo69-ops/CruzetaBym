import { Component } from 'react'

// Si un .glb o una textura falla (404, CORS), muestra el fallback en vez de romper la escena.
export default class SafeBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(err) { console.warn('[Cruzeta 3D] recurso no disponible, usando fallback:', err?.message) }
  componentDidUpdate(prev) { if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false }) }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}
