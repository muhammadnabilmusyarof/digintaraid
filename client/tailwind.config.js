/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        paper: '#F6F3EE',
        sand: '#ECE6DC',
        line: '#DFD8CC',
        ink: '#1C2522',
        muted: '#5E6661',
        pine: {
          50:  '#F0F5F3',
          100: '#DAE7E2',
          200: '#B6CFC6',
          300: '#89B0A2',
          400: '#5A8B7B',
          500: '#356E5E',
          600: '#1B4D45',
          700: '#163F39',
          800: '#12332E',
          900: '#0E2723',
        },
        copper: {
          50:  '#FCF3EF',
          100: '#F7E1D7',
          200: '#EEC0AD',
          300: '#E2987C',
          400: '#D4734F',
          500: '#C2593A',
          600: '#A8492D',
          700: '#8B3B25',
        },
        wa: {
          500: '#1E7A50',
          600: '#176240',
        },
      },
      aspectRatio: {
        '3/4': '3 / 4',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'shimmer': 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
