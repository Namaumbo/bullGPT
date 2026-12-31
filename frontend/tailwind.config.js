/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bull: {
          green: '#00c896',
          red: '#ff4757',
          dark: '#0a0e1a',
          card: '#111827',
          border: '#1f2937',
          muted: '#6b7280',
        }
      }
    }
  },
  plugins: [],
}
