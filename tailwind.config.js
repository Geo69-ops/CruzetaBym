/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Cold Luxury-Tech: obsidiana / grafito, hueso frío y latón de marca
        obsidian: '#09090b',
        surface: '#121215',
        raised: '#18181c',
        bone: { DEFAULT: '#f4f4f6', 70: 'rgba(244,244,246,.72)', 40: 'rgba(244,244,246,.46)' },
        line: 'rgba(255,255,255,.08)',
        brass: { DEFAULT: '#C9A227', light: '#E4C766', dark: '#9C7A1A' },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      // Sistema único de radios: ui (miniaturas, campos) · panel (drawers, modales, HUD) · full (botones, chips)
      borderRadius: { ui: '10px', panel: '18px' },
      maxWidth: { site: '1240px' },
      transitionTimingFunction: {
        'out-quart': 'cubic-bezier(0.23, 1, 0.32, 1)',
        drawer: 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
    },
  },
  plugins: [],
}
