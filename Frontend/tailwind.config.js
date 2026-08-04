/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: '#cc0000',
          hover: '#990000',
        },
        boxy: {
          lightBg: '#f9f9f9',
          lightSurface: '#ffffff',
          lightBorder: '#e5e5e5',
          darkBg: '#0f0f0f',
          darkSurface: '#181818',
          darkBorder: '#272727',
        }
      },
      borderRadius: {
        DEFAULT: '2px',
        sm: '1px',
        md: '2px',
        lg: '4px',
      }
    },
  },
  plugins: [],
}
