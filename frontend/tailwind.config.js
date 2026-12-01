/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gray: {
          50: 'var(--tp-gray-50)',
          100: 'var(--tp-gray-100)',
          200: 'var(--tp-gray-200)',
          300: 'var(--tp-gray-300)',
          400: 'var(--tp-gray-400)',
          500: 'var(--tp-gray-500)',
          600: 'var(--tp-gray-600)',
          700: 'var(--tp-gray-700)',
          800: 'var(--tp-gray-800)',
          900: 'var(--tp-gray-900)',
        },
        blue: {
          50: 'var(--tp-blue-50)',
          100: 'var(--tp-blue-100)',
          200: 'var(--tp-blue-200)',
          300: 'var(--tp-blue-300)',
          400: 'var(--tp-blue-400)',
          500: 'var(--tp-blue-500)',
          600: 'var(--tp-blue-600)',
          700: 'var(--tp-blue-700)',
          800: 'var(--tp-blue-800)',
          900: 'var(--tp-blue-900)',
        },
      },
    },
  },
  plugins: [],
}