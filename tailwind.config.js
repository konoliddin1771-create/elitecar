/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#08090D',
        graphite: '#11131A',
        gold: {
          DEFAULT: '#D6B36A',
          light: '#E8CC8F',
          dark: '#B59249',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 10px 35px -10px rgba(214, 179, 106, 0.42)',
        glass: '0 22px 60px -20px rgba(0, 0, 0, 0.78)',
      },
    },
  },
  plugins: [],
};
