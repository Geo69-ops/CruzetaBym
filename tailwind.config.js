/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Ivory Luxury: marfil, tinta cálida y oro con biseles
        ivory: '#FAF7F0',
        surface: '#FFFDF8',
        raised: '#F2ECDF',
        sand: '#EADDBF',
        ink: {
          DEFAULT: '#1E1B16',
          70: 'rgba(30,27,22,.74)',
          60: '#5F574B',
          50: '#776E61',
          40: 'rgba(30,27,22,.42)',
        },
        line: 'rgba(30,27,22,.10)',
        gold: { DEFAULT: '#B8912F', light: '#D9BC6E', dark: '#866619', pale: '#F3E7C6' },
        brass: { DEFAULT: '#B8912F', light: '#D9BC6E', dark: '#866619' },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        script: ['"Pinyon Script"', 'cursive'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      // Sistema único de radios: ui (miniaturas, campos) · panel (drawers, modales, HUD) · full (botones, chips)
      borderRadius: { ui: '10px', panel: '18px' },
      // Desde aquí la sala de proyección pone la ficha al lado (ver utils/stageLayout.js)
      screens: { wide: '900px' },
      maxWidth: { site: '1240px' },
      transitionTimingFunction: {
        'out-quart': 'cubic-bezier(0.23, 1, 0.32, 1)',
        drawer: 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
    },
  },
  plugins: [],
}
