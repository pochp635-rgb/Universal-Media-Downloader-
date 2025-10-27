/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#0ea5e9',
          dark: '#0284c7',
        },
      },
      boxShadow: {
        soft: '0 8px 30px rgba(0,0,0,0.06)',
      },
      backgroundImage: {
        'soft-gradient': 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)',
        'soft-gradient-dark': 'linear-gradient(135deg, #0f172a 0%, #0b1220 100%)',
      },
    },
  },
  plugins: [],
}