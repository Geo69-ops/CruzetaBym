/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFFFFF',
        cream2: '#F3F1EC',
        ink: { DEFAULT: '#0A0A0A', 70: 'rgba(10,10,10,.72)', 40: 'rgba(10,10,10,.42)' },
        line: '#E2DFD6',
        brass: { DEFAULT: '#C9A227', dark: '#9C7A1A' },
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      borderRadius: { sub: '2px' },
      maxWidth: { site: '1180px' },
    },
  },
  plugins: [],
}
