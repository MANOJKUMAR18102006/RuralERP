/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f2f7f4',
          100: '#e0ede5',
          200: '#c3dbcd',
          300: '#98c1aa',
          400: '#67a082',
          500: '#458363',
          600: '#32684d',
          700: '#27533e',
          800: '#1f4232',
          900: '#193629',
          950: '#0d1f17',
        },
        beige: {
          50: '#fcfaf7',
          100: '#f6f1e9',
          200: '#ede3d2',
          300: '#e0cfb4',
          400: '#cfb48e',
        },
        charcoal: {
          DEFAULT: '#1f2937',
          light: '#4b5563',
          muted: '#6b7280',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(16, 24, 40, 0.06), 0 1px 2px -1px rgba(16, 24, 40, 0.04)',
        'card-hover': '0 4px 12px -2px rgba(16, 24, 40, 0.08), 0 2px 4px -2px rgba(16, 24, 40, 0.04)',
      },
    },
  },
  plugins: [],
};
