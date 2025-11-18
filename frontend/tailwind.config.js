// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9f4',
          100: '#dcf2e4',
          200: '#bce4cd',
          300: '#8dd0ad',
          400: '#5ab688',
          500: '#2D5016', // Jersey Pickles green
          600: '#234012',
          700: '#1e3610',
          800: '#192b0d',
          900: '#14220b',
        },
      },
    },
  },
  plugins: [],
}